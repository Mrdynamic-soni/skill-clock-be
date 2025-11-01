import { Request, Response } from 'express';
import { query } from '../config/database';
import { GoalModel } from '../models/Goal';
import { ApiResponse, AnalyticsQuery } from '../types';

export const getSummary = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  
  const result = await query(
    `SELECT 
       (SELECT COUNT(*) FROM skills WHERE user_id = $1) as total_skills,
       (SELECT COUNT(*) FROM entries WHERE user_id = $1) as total_entries,
       (SELECT COALESCE(SUM(hours), 0) FROM entries WHERE user_id = $1) + 
       (SELECT COALESCE(SUM(total_hours), 0) FROM sessions WHERE user_id = $1) as total_hours`,
    [userId]
  );
  
  const summary = result.rows[0];
  
  res.json({
    success: true,
    data: {
      total_skills: parseInt(summary.total_skills),
      total_entries: parseInt(summary.total_entries),
      total_hours: parseFloat(summary.total_hours) || 0,
    },
  });
};

export const getSkillsHours = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { start_date, end_date } = req.query as AnalyticsQuery;
  
  let whereClause = '';
  const params = [userId];
  let paramIndex = 2;
  
  if (start_date || end_date) {
    const conditions = [];
    
    if (start_date) {
      conditions.push(`e.date >= $${paramIndex}`);
      params.push(start_date);
      paramIndex++;
    }
    
    if (end_date) {
      conditions.push(`e.date <= $${paramIndex}`);
      params.push(end_date);
      paramIndex++;
    }
    
    whereClause = `AND (${conditions.join(' AND ')})`;
  }
  
  const result = await query(
    `SELECT 
       s.id,
       s.name,
       s.priority,
       COALESCE(
         (SELECT SUM(e.hours) FROM entries e WHERE e.skill_id = s.id AND e.user_id = s.user_id ${whereClause}) +
         (SELECT SUM(se.total_hours) FROM sessions se WHERE se.skill_id = s.id AND se.user_id = s.user_id ${whereClause.replace('e.date', 'se.date')}),
         0
       ) as total_hours
     FROM skills s
     WHERE s.user_id = $1
     ORDER BY total_hours DESC`,
    params
  );
  
  const skillsHours = result.rows.map(row => ({
    skill_id: row.id,
    skill_name: row.name,
    priority: row.priority,
    total_hours: parseFloat(row.total_hours) || 0,
  }));
  
  res.json({
    success: true,
    data: { skills_hours: skillsHours },
  });
};

export const getDailyHours = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { start_date, end_date } = req.query as AnalyticsQuery;
  
  // Default to last 30 days if no dates provided
  const endDate = end_date || new Date().toISOString().split('T')[0];
  const startDate = start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  const result = await query(
    `WITH date_series AS (
       SELECT generate_series($2::date, $3::date, '1 day'::interval)::date as date
     ),
     daily_entries AS (
       SELECT 
         e.date,
         SUM(e.hours) as entry_hours
       FROM entries e
       WHERE e.user_id = $1 AND e.date BETWEEN $2 AND $3
       GROUP BY e.date
     ),
     daily_sessions AS (
       SELECT 
         s.date,
         SUM(s.total_hours) as session_hours
       FROM sessions s
       WHERE s.user_id = $1 AND s.date BETWEEN $2 AND $3
       GROUP BY s.date
     )
     SELECT 
       ds.date,
       COALESCE(de.entry_hours, 0) + COALESCE(dse.session_hours, 0) as total_hours
     FROM date_series ds
     LEFT JOIN daily_entries de ON ds.date = de.date
     LEFT JOIN daily_sessions dse ON ds.date = dse.date
     ORDER BY ds.date`,
    [userId, startDate, endDate]
  );
  
  const dailyHours = result.rows.map(row => ({
    date: row.date,
    total_hours: parseFloat(row.total_hours) || 0,
  }));
  
  res.json({
    success: true,
    data: { daily_hours: dailyHours },
  });
};

export const getGoalsProgress = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  
  const goals = await GoalModel.findByUserId(userId);
  
  const goalsProgress = await Promise.all(
    goals.map(async (goal) => {
      const progress = await GoalModel.getProgress(goal.id, userId);
      return progress ? {
        goal_id: goal.id,
        title: goal.title,
        skill_name: (goal as any).skill_name,
        target_hours: goal.target_hours,
        current_hours: progress.current_hours,
        progress_percentage: progress.progress_percentage,
        completed: goal.completed,
        deadline: goal.deadline,
      } : null;
    })
  );
  
  res.json({
    success: true,
    data: { goals_progress: goalsProgress.filter(Boolean) },
  });
};
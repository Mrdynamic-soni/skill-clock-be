import { query } from '../config/database';
import { Goal } from '../types';

export class GoalModel {
  static async create(goalData: {
    user_id: string;
    skill_id: string;
    title: string;
    description?: string;
    target_hours: number;
    daily_target: number;
    deadline: string;
  }): Promise<Goal> {
    const result = await query(
      `INSERT INTO goals (id, user_id, skill_id, title, description, target_hours, daily_target, deadline, completed, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, false, NOW(), NOW())
       RETURNING *`,
      [
        goalData.user_id,
        goalData.skill_id,
        goalData.title,
        goalData.description || null,
        goalData.target_hours,
        goalData.daily_target,
        goalData.deadline
      ]
    );
    
    return result.rows[0];
  }

  static async findByUserId(userId: string): Promise<Goal[]> {
    const result = await query(
      `SELECT g.*, s.name as skill_name 
       FROM goals g 
       JOIN skills s ON g.skill_id = s.id 
       WHERE g.user_id = $1 
       ORDER BY g.completed ASC, g.deadline ASC`,
      [userId]
    );
    
    return result.rows;
  }

  static async findById(id: string, userId: string): Promise<Goal | null> {
    const result = await query(
      'SELECT * FROM goals WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    
    return result.rows[0] || null;
  }

  static async update(id: string, userId: string, updates: Partial<Goal>): Promise<Goal> {
    const fields = Object.keys(updates).filter(key => !['id', 'user_id', 'created_at'].includes(key));
    const values = fields.map(field => updates[field as keyof Goal]);
    const setClause = fields.map((field, index) => `${field} = $${index + 3}`).join(', ');
    
    const result = await query(
      `UPDATE goals SET ${setClause}, updated_at = NOW() 
       WHERE id = $1 AND user_id = $2 
       RETURNING *`,
      [id, userId, ...values]
    );
    
    return result.rows[0];
  }

  static async delete(id: string, userId: string): Promise<void> {
    await query(
      'DELETE FROM goals WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  }

  static async getProgress(goalId: string, userId: string): Promise<{
    goal: Goal;
    current_hours: number;
    progress_percentage: number;
  } | null> {
    const result = await query(
      `SELECT 
         g.*,
         COALESCE(
           (SELECT SUM(e.hours) FROM entries e WHERE e.skill_id = g.skill_id AND e.user_id = g.user_id) +
           (SELECT SUM(s.total_hours) FROM sessions s WHERE s.skill_id = g.skill_id AND s.user_id = g.user_id),
           0
         ) as current_hours
       FROM goals g
       WHERE g.id = $1 AND g.user_id = $2`,
      [goalId, userId]
    );
    
    if (!result.rows[0]) return null;
    
    const goal = result.rows[0];
    const currentHours = parseFloat(goal.current_hours) || 0;
    const progressPercentage = Math.min((currentHours / goal.target_hours) * 100, 100);
    
    return {
      goal,
      current_hours: currentHours,
      progress_percentage: Math.round(progressPercentage * 100) / 100
    };
  }
}
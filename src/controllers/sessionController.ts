import { Request, Response } from 'express';
import { SessionModel } from '../models/Session';
import { SkillModel } from '../models/Skill';
import { NotFoundError } from '../utils/errors';
import { ApiResponse, SessionsQuery } from '../types';

export const getSessions = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { page = 1, limit = 20, skill_id, start_date, end_date } = req.query as SessionsQuery;
  
  const { sessions, total } = await SessionModel.findByUserId(userId, {
    skill_id,
    start_date,
    end_date,
    page,
    limit,
  });
  
  res.json({
    success: true,
    data: { sessions },
    pagination: {
      page,
      limit,
      total,
    },
  });
};

export const createSession = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { skill_id, start_time, end_time, intervals, notes } = req.body;
  
  // Verify skill exists and belongs to user
  const skill = await SkillModel.findById(skill_id, userId);
  if (!skill) {
    throw new NotFoundError('Skill not found');
  }
  
  const session = await SessionModel.create({
    user_id: userId,
    skill_id,
    start_time: new Date(start_time),
    end_time: new Date(end_time),
    intervals,
    notes,
  });
  
  res.status(201).json({
    success: true,
    data: { session },
  });
};

export const updateSessionNotes = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const { notes } = req.body;
  
  // Check if session exists
  const existingSession = await SessionModel.findById(id, userId);
  if (!existingSession) {
    throw new NotFoundError('Session not found');
  }
  
  const session = await SessionModel.updateNotes(id, userId, notes);
  
  res.json({
    success: true,
    data: { session },
  });
};
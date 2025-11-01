import { Request, Response } from 'express';
import { EntryModel } from '../models/Entry';
import { SkillModel } from '../models/Skill';
import { NotFoundError } from '../utils/errors';
import { ApiResponse, EntriesQuery } from '../types';

export const getEntries = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { page = 1, limit = 20, skill_id, start_date, end_date } = req.query as EntriesQuery;
  
  const { entries, total } = await EntryModel.findByUserId(userId, {
    skill_id,
    start_date,
    end_date,
    page,
    limit,
  });
  
  res.json({
    success: true,
    data: { entries },
    pagination: {
      page,
      limit,
      total,
    },
  });
};

export const createEntry = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { skill_id, date, hours, notes } = req.body;
  
  // Verify skill exists and belongs to user
  const skill = await SkillModel.findById(skill_id, userId);
  if (!skill) {
    throw new NotFoundError('Skill not found');
  }
  
  const entry = await EntryModel.create({
    user_id: userId,
    skill_id,
    date: new Date(date).toISOString().split('T')[0], // Ensure date format
    hours,
    notes,
  });
  
  res.status(201).json({
    success: true,
    data: { entry },
  });
};

export const deleteEntry = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  
  // Check if entry exists
  const existingEntry = await EntryModel.findById(id, userId);
  if (!existingEntry) {
    throw new NotFoundError('Entry not found');
  }
  
  await EntryModel.delete(id, userId);
  
  res.json({
    success: true,
    data: { message: 'Entry deleted successfully' },
  });
};
import { Request, Response } from 'express';
import { GoalModel } from '../models/Goal';
import { SkillModel } from '../models/Skill';
import { NotFoundError } from '../utils/errors';
import { ApiResponse } from '../types';

export const getGoals = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  
  const goals = await GoalModel.findByUserId(userId);
  
  res.json({
    success: true,
    data: { goals },
  });
};

export const createGoal = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { skill_id, title, description, target_hours, daily_target, deadline } = req.body;
  
  // Verify skill exists and belongs to user
  const skill = await SkillModel.findById(skill_id, userId);
  if (!skill) {
    throw new NotFoundError('Skill not found');
  }
  
  const goal = await GoalModel.create({
    user_id: userId,
    skill_id,
    title,
    description,
    target_hours,
    daily_target,
    deadline: new Date(deadline).toISOString().split('T')[0], // Ensure date format
  });
  
  res.status(201).json({
    success: true,
    data: { goal },
  });
};

export const updateGoal = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const updates = req.body;
  
  // Check if goal exists
  const existingGoal = await GoalModel.findById(id, userId);
  if (!existingGoal) {
    throw new NotFoundError('Goal not found');
  }
  
  // If updating skill_id, verify it exists
  if (updates.skill_id && updates.skill_id !== existingGoal.skill_id) {
    const skill = await SkillModel.findById(updates.skill_id, userId);
    if (!skill) {
      throw new NotFoundError('Skill not found');
    }
  }
  
  // Format deadline if provided
  if (updates.deadline) {
    updates.deadline = new Date(updates.deadline).toISOString().split('T')[0];
  }
  
  const goal = await GoalModel.update(id, userId, updates);
  
  res.json({
    success: true,
    data: { goal },
  });
};

export const deleteGoal = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  
  // Check if goal exists
  const existingGoal = await GoalModel.findById(id, userId);
  if (!existingGoal) {
    throw new NotFoundError('Goal not found');
  }
  
  await GoalModel.delete(id, userId);
  
  res.json({
    success: true,
    data: { message: 'Goal deleted successfully' },
  });
};
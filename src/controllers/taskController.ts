import { Request, Response } from 'express';
import { DailyTaskModel } from '../models/DailyTask';
import { NotFoundError } from '../utils/errors';
import { ApiResponse, TasksQuery } from '../types';

export const getTasks = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { date = new Date().toISOString().split('T')[0] } = req.query as TasksQuery;
  
  const tasks = await DailyTaskModel.findByUserAndDate(userId, date);
  
  res.json({
    success: true,
    data: { tasks },
  });
};

export const createTask = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { title, description, date } = req.body;
  
  const task = await DailyTaskModel.create({
    user_id: userId,
    title,
    description,
    date: new Date(date).toISOString().split('T')[0], // Ensure date format
  });
  
  res.status(201).json({
    success: true,
    data: { task },
  });
};

export const updateTask = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const updates = req.body;
  
  // Check if task exists
  const existingTask = await DailyTaskModel.findById(id, userId);
  if (!existingTask) {
    throw new NotFoundError('Task not found');
  }
  
  const task = await DailyTaskModel.update(id, userId, updates);
  
  res.json({
    success: true,
    data: { task },
  });
};

export const deleteTask = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  
  // Check if task exists
  const existingTask = await DailyTaskModel.findById(id, userId);
  if (!existingTask) {
    throw new NotFoundError('Task not found');
  }
  
  await DailyTaskModel.delete(id, userId);
  
  res.json({
    success: true,
    data: { message: 'Task deleted successfully' },
  });
};
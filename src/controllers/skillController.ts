import { Request, Response } from 'express';
import { SkillModel } from '../models/Skill';
import { ConflictError, NotFoundError } from '../utils/errors';
import { ApiResponse, SkillsQuery } from '../types';

export const getSkills = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { page = 1, limit = 20 } = req.query as SkillsQuery;
  
  const { skills, total } = await SkillModel.findByUserId(userId, page, limit);
  
  res.json({
    success: true,
    data: { skills },
    pagination: {
      page,
      limit,
      total,
    },
  });
};

export const createSkill = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { name, priority } = req.body;
  
  // Check if skill name already exists for this user
  const nameExists = await SkillModel.checkNameExists(name, userId);
  if (nameExists) {
    throw new ConflictError('Skill with this name already exists');
  }
  
  const skill = await SkillModel.create({
    user_id: userId,
    name,
    priority,
  });
  
  res.status(201).json({
    success: true,
    data: { skill },
  });
};

export const updateSkill = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const updates = req.body;
  
  // Check if skill exists
  const existingSkill = await SkillModel.findById(id, userId);
  if (!existingSkill) {
    throw new NotFoundError('Skill not found');
  }
  
  // Check name uniqueness if name is being updated
  if (updates.name && updates.name !== existingSkill.name) {
    const nameExists = await SkillModel.checkNameExists(updates.name, userId, id);
    if (nameExists) {
      throw new ConflictError('Skill with this name already exists');
    }
  }
  
  const skill = await SkillModel.update(id, userId, updates);
  
  res.json({
    success: true,
    data: { skill },
  });
};

export const deleteSkill = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  
  // Check if skill exists
  const existingSkill = await SkillModel.findById(id, userId);
  if (!existingSkill) {
    throw new NotFoundError('Skill not found');
  }
  
  await SkillModel.delete(id, userId);
  
  res.json({
    success: true,
    data: { message: 'Skill deleted successfully' },
  });
};
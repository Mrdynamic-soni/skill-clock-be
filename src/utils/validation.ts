import Joi from 'joi';

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  name: Joi.string().min(1).max(255).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const updateProfileSchema = Joi.object({
  name: Joi.string().min(1).max(255),
  profession: Joi.string().max(255).allow(''),
  company: Joi.string().max(255).allow(''),
  location: Joi.string().max(255).allow(''),
  bio: Joi.string().allow(''),
});

export const skillSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  priority: Joi.string().valid('low', 'medium', 'high').required(),
});

export const entrySchema = Joi.object({
  skill_id: Joi.string().uuid().required(),
  date: Joi.date().iso().required(),
  hours: Joi.number().min(0).max(24).precision(2).required(),
  notes: Joi.string().allow(''),
});

export const sessionSchema = Joi.object({
  skill_id: Joi.string().uuid().required(),
  start_time: Joi.date().iso().required(),
  end_time: Joi.date().iso().required(),
  intervals: Joi.array().items(
    Joi.object({
      start: Joi.number().required(),
      end: Joi.number().required(),
    })
  ).required(),
  notes: Joi.string().allow(''),
});

export const goalSchema = Joi.object({
  skill_id: Joi.string().uuid().required(),
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().allow(''),
  target_hours: Joi.number().min(0).precision(2).required(),
  daily_target: Joi.number().min(0).precision(2).required(),
  deadline: Joi.date().iso().min('now').required(),
});

export const taskSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().allow(''),
  date: Joi.date().iso().required(),
});

export const uuidSchema = Joi.string().uuid();

export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

export const dateRangeSchema = Joi.object({
  start_date: Joi.date().iso(),
  end_date: Joi.date().iso(),
});
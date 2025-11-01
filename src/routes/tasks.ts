import { Router } from 'express';
import Joi from 'joi';
import { getTasks, createTask, updateTask, deleteTask } from '../controllers/taskController';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery, validateParams } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { taskSchema, uuidSchema } from '../utils/validation';

const router = Router();

// All routes are protected
router.use(authenticate);

const tasksQuerySchema = Joi.object({
  date: Joi.date().iso(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(255),
  description: Joi.string().allow(''),
  completed: Joi.boolean(),
});

// GET /api/tasks - Get tasks by date (default today)
router.get('/', validateQuery(tasksQuerySchema), asyncHandler(getTasks));

// POST /api/tasks - Create task
router.post('/', validateBody(taskSchema), asyncHandler(createTask));

// PUT /api/tasks/:id - Update task
router.put('/:id', validateParams(uuidSchema), validateBody(updateTaskSchema), asyncHandler(updateTask));

// DELETE /api/tasks/:id - Delete task
router.delete('/:id', validateParams(uuidSchema), asyncHandler(deleteTask));

export default router;
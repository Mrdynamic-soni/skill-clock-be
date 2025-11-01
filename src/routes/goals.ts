import { Router } from 'express';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../controllers/goalController';
import { authenticate } from '../middleware/auth';
import { validateBody, validateParams } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { goalSchema, uuidSchema } from '../utils/validation';

const router = Router();

// All routes are protected
router.use(authenticate);

// GET /api/goals - Get user's goals
router.get('/', asyncHandler(getGoals));

// POST /api/goals - Create goal
router.post('/', validateBody(goalSchema), asyncHandler(createGoal));

// PUT /api/goals/:id - Update goal
router.put('/:id', validateParams(uuidSchema), asyncHandler(updateGoal));

// DELETE /api/goals/:id - Delete goal
router.delete('/:id', validateParams(uuidSchema), asyncHandler(deleteGoal));

export default router;
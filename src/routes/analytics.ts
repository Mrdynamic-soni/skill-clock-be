import { Router } from 'express';
import { getSummary, getSkillsHours, getDailyHours, getGoalsProgress } from '../controllers/analyticsController';
import { authenticate } from '../middleware/auth';
import { validateQuery } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { dateRangeSchema } from '../utils/validation';

const router = Router();

// All routes are protected
router.use(authenticate);

// GET /api/analytics/summary - Total skills, entries, hours for user
router.get('/summary', asyncHandler(getSummary));

// GET /api/analytics/skills-hours - Hours by skill (with date filters)
router.get('/skills-hours', validateQuery(dateRangeSchema), asyncHandler(getSkillsHours));

// GET /api/analytics/daily-hours - Daily hours trend (last 30 days or custom range)
router.get('/daily-hours', validateQuery(dateRangeSchema), asyncHandler(getDailyHours));

// GET /api/analytics/goals-progress - Goals completion status and progress
router.get('/goals-progress', asyncHandler(getGoalsProgress));

export default router;
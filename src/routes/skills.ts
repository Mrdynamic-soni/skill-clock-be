import { Router } from 'express';
import { getSkills, createSkill, updateSkill, deleteSkill } from '../controllers/skillController';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery, validateParams } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { skillSchema, paginationSchema, uuidSchema } from '../utils/validation';

const router = Router();

// All routes are protected
router.use(authenticate);

// GET /api/skills - Get user's skills with pagination
router.get('/', validateQuery(paginationSchema), asyncHandler(getSkills));

// POST /api/skills - Create skill
router.post('/', validateBody(skillSchema), asyncHandler(createSkill));

// PUT /api/skills/:id - Update skill
router.put('/:id', validateParams(uuidSchema), validateBody(skillSchema), asyncHandler(updateSkill));

// DELETE /api/skills/:id - Delete skill + cascade entries/sessions/goals
router.delete('/:id', validateParams(uuidSchema), asyncHandler(deleteSkill));

export default router;
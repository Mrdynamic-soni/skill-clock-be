import { Router } from 'express';
import Joi from 'joi';
import { getSessions, createSession, updateSessionNotes } from '../controllers/sessionController';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery, validateParams } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { sessionSchema, paginationSchema, dateRangeSchema, uuidSchema } from '../utils/validation';

const router = Router();

// All routes are protected
router.use(authenticate);

const sessionsQuerySchema = paginationSchema.concat(dateRangeSchema).concat(
  Joi.object({
    skill_id: Joi.string().uuid(),
  })
);

const updateNotesSchema = Joi.object({
  notes: Joi.string().allow('').required(),
});

// GET /api/sessions - Get sessions with filters
router.get('/', validateQuery(sessionsQuerySchema), asyncHandler(getSessions));

// POST /api/sessions - Create session
router.post('/', validateBody(sessionSchema), asyncHandler(createSession));

// PUT /api/sessions/:id/notes - Update session notes
router.put('/:id/notes', validateParams(uuidSchema), validateBody(updateNotesSchema), asyncHandler(updateSessionNotes));

export default router;
import { Router } from 'express';
import Joi from 'joi';
import { getEntries, createEntry, deleteEntry } from '../controllers/entryController';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery, validateParams } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { entrySchema, paginationSchema, dateRangeSchema, uuidSchema } from '../utils/validation';

const router = Router();

// All routes are protected
router.use(authenticate);

const entriesQuerySchema = paginationSchema.concat(dateRangeSchema).concat(
  Joi.object({
    skill_id: Joi.string().uuid(),
  })
);

// GET /api/entries - Get entries with filters
router.get('/', validateQuery(entriesQuerySchema), asyncHandler(getEntries));

// POST /api/entries - Create entry
router.post('/', validateBody(entrySchema), asyncHandler(createEntry));

// DELETE /api/entries/:id - Delete entry
router.delete('/:id', validateParams(uuidSchema), asyncHandler(deleteEntry));

export default router;
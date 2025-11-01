import { Router } from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { registerSchema, loginSchema, updateProfileSchema } from '../utils/validation';

const router = Router();

// POST /api/auth/register - Register new user
router.post('/register', validateBody(registerSchema), asyncHandler(register));

// POST /api/auth/login - Login user
router.post('/login', validateBody(loginSchema), asyncHandler(login));

// GET /api/auth/me - Get current user profile (protected)
router.get('/me', authenticate, asyncHandler(getProfile));

// PUT /api/auth/profile - Update user profile (protected)
router.put('/profile', authenticate, validateBody(updateProfileSchema), asyncHandler(updateProfile));

export default router;
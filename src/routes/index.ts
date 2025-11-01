import { Router, Request, Response } from 'express';
import { pool } from '../config/database';
import { ApiResponse } from '../types';

import authRoutes from './auth';
import skillRoutes from './skills';
import entryRoutes from './entries';
import sessionRoutes from './sessions';
import goalRoutes from './goals';
import taskRoutes from './tasks';
import analyticsRoutes from './analytics';

const router = Router();

// Health check endpoint
router.get('/health', async (req: Request, res: Response<ApiResponse>) => {
  try {
    // Test database connection
    await pool.query('SELECT 1');
    
    res.json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: 'connected',
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: 'Service unavailable',
      code: 'HEALTH_CHECK_FAILED',
    });
  }
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/skills', skillRoutes);
router.use('/entries', entryRoutes);
router.use('/sessions', sessionRoutes);
router.use('/goals', goalRoutes);
router.use('/tasks', taskRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
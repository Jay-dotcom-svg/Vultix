import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * @route   GET /api/health
 * @desc    Health check endpoint to verify server status, uptime, and DB state
 * @access  Public
 */
router.get('/', (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    message: 'Vultix API is operational',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: DB_STATES[readyState] || 'unknown',
      readyState,
    },
  });
});

export default router;

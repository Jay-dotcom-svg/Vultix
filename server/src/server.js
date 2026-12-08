import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import connectDB from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Load environment variables FIRST
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Middleware: Cross-Origin Resource Sharing (CORS)
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);

// Middleware: Built-in body parsing for JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route - quick server confirmation
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Vultix API',
    description: 'Private savings-goal tracking REST API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      goals: '/api/goals',
      transactions: '/api/transactions',
    },
  });
});

// Mount Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/transactions', transactionRoutes);

// Fallback Middleware: 404 handler for unknown routes
app.use(notFoundHandler);

// Centralized Error Handling Middleware
app.use(errorHandler);

// Connect to Database and start HTTP Server
let server;
const startServer = async () => {
  await connectDB();

  server = app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`🚀 Vultix API running on http://localhost:${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔒 Allowed CORS Origin: ${CLIENT_ORIGIN}`);
    console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
    console.log(`=========================================`);
  });

  return server;
};

startServer();

export default app;
export { server, startServer };
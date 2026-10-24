import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import healthRoutes from './routes/healthRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

// Load environment variables from .env if present
dotenv.config();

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
    },
  });
});

// Mount Routes
app.use('/api/health', healthRoutes);

// Fallback Middleware: 404 handler for unknown routes
app.use(notFoundHandler);

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start HTTP Server
const server = app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 Vultix API running on http://localhost:${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 Allowed CORS Origin: ${CLIENT_ORIGIN}`);
  console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  console.log(`=========================================`);
});

export default app;
export { server };

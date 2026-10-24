/**
 * 404 Not Found Middleware
 * Catches requests to routes that do not exist on the server.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Resource not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Centralized Error Handling Middleware
 * Catches any unhandled or forwarded errors across all routes.
 */
export const errorHandler = (err, req, res, next) => {
  // If response status is still 200 OK, default to 500 Internal Server Error
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  // Log error details for server diagnostics
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.message);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.',
    // Only expose stack trace in non-production environments to prevent information leakage
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

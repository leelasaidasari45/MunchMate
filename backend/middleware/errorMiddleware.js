// Global error handling middleware
// This catches any error thrown by a controller using next(error)
// It must be the LAST middleware added in server.js
const errorHandler = (err, req, res, next) => {
  // If a status code was already set (e.g., 404), use it. Otherwise, use 500.
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    message: err.message,
    // Show detailed error stack only in development, not in production
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

// Middleware to handle routes that don't exist (404)
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass the error to errorHandler above
};

module.exports = { errorHandler, notFound };


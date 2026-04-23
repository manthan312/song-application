import { Request, Response, NextFunction } from 'express';

/**
 * Custom error class with status code and error code
 */
export class AppError extends Error {
  statusCode: number;
  code: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Centralized error handling middleware
 * 
 * Logs errors with timestamp, method, path, error message, and stack trace
 * Returns standardized JSON error response with code, message, and statusCode
 * Maps common errors to appropriate HTTP status codes
 * 
 * Requirements: 9.1, 9.2, 11.3
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error with full context
  console.error({
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
    body: req.body,
    params: req.params,
    query: req.query
  });

  // Determine status code and error code
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.code;
  } else {
    // Map common error types to status codes
    if (err.message.includes('not found') || err.message.includes('does not exist')) {
      statusCode = 404;
      errorCode = 'NOT_FOUND';
    } else if (err.message.includes('invalid') || err.message.includes('validation')) {
      statusCode = 400;
      errorCode = 'VALIDATION_ERROR';
    } else if (err.message.includes('unauthorized') || err.message.includes('authentication')) {
      statusCode = 401;
      errorCode = 'UNAUTHORIZED';
    } else if (err.message.includes('forbidden') || err.message.includes('permission')) {
      statusCode = 403;
      errorCode = 'FORBIDDEN';
    } else if (err.message.includes('timeout') || err.message.includes('unavailable')) {
      statusCode = 503;
      errorCode = 'SERVICE_UNAVAILABLE';
    }
  }

  // Return standardized JSON error response
  res.status(statusCode).json({
    error: {
      code: errorCode,
      message: err.message,
      statusCode
    }
  });
};

/**
 * 404 Not Found handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new AppError(
    `Route ${req.method} ${req.path} not found`,
    404,
    'ROUTE_NOT_FOUND'
  );
  next(error);
};

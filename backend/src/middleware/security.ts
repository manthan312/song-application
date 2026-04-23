/**
 * Security middleware
 * 
 * Ensures sensitive credentials and API keys are never exposed in responses
 */

import { Request, Response, NextFunction } from 'express';

/**
 * List of sensitive keys that should never be exposed in responses
 */
const SENSITIVE_KEYS = [
  // Firebase credentials
  'FIREBASE_PRIVATE_KEY',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  // Database credentials
  'INSOFORGE_API_KEY',
  'INSOFORGE_DATABASE_URL',
  // API keys
  'GAANA_API_KEY',
  'GAANA_API_BASE_URL',
  // Generic sensitive patterns
  'password',
  'secret',
  'token',
  'apiKey',
  'api_key',
  'privateKey',
  'private_key',
  'credentials',
  'auth',
  'authorization',
  'bearer',
  'jwt',
  // Environment-specific
  'env',
  'config',
  'settings',
];

/**
 * Recursively sanitize an object to remove sensitive keys
 */
function sanitizeObject(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  if (typeof obj === 'object') {
    const sanitized: any = {};
    for (const key in obj) {
      // Check if key contains sensitive information
      const isSensitive = SENSITIVE_KEYS.some(sensitiveKey => 
        key.toLowerCase().includes(sensitiveKey.toLowerCase())
      );

      if (isSensitive) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = sanitizeObject(obj[key]);
      }
    }
    return sanitized;
  }

  return obj;
}

/**
 * Middleware to sanitize response data before sending
 * Intercepts res.json() to remove sensitive information
 */
export function sanitizeResponse(req: Request, res: Response, next: NextFunction): void {
  const originalJson = res.json.bind(res);

  res.json = function(body: any): Response {
    const sanitized = sanitizeObject(body);
    return originalJson(sanitized);
  };

  next();
}

/**
 * Middleware to prevent exposure of environment variables in error messages
 */
export function sanitizeErrors(err: any, req: Request, res: Response, next: NextFunction): void {
  // Check if error message contains sensitive information
  if (err.message) {
    SENSITIVE_KEYS.forEach(key => {
      const envValue = process.env[key];
      if (envValue && err.message.includes(envValue)) {
        err.message = err.message.replace(new RegExp(envValue, 'g'), '[REDACTED]');
      }
    });
  }

  // Check if error stack contains sensitive information
  if (err.stack) {
    SENSITIVE_KEYS.forEach(key => {
      const envValue = process.env[key];
      if (envValue && err.stack.includes(envValue)) {
        err.stack = err.stack.replace(new RegExp(envValue, 'g'), '[REDACTED]');
      }
    });
  }

  next(err);
}

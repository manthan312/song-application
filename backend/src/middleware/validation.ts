import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

/**
 * Validates if a value is a positive integer
 */
export function isPositiveInteger(value: string): boolean {
  const num = parseInt(value, 10);
  return !isNaN(num) && num > 0 && num.toString() === value;
}

/**
 * Middleware to validate artistId parameter
 * 
 * Validates that artistId is a positive integer
 * Returns 400 with descriptive error message for invalid inputs
 * Sanitizes inputs to prevent SQL injection
 * 
 * Requirements: 7.4, 7.5, 12.2, 12.3
 */
export const validateArtistId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { artistId } = req.params;

  if (!artistId) {
    return next(new AppError('Artist ID is required', 400, 'MISSING_ARTIST_ID'));
  }

  // Validate artistId is a positive integer
  if (!isPositiveInteger(artistId)) {
    return next(new AppError('Invalid artist ID', 400, 'INVALID_ARTIST_ID'));
  }

  // Sanitize by converting to number (prevents SQL injection)
  req.params.artistId = parseInt(artistId, 10).toString();

  next();
};

/**
 * Middleware to validate songId parameter
 * 
 * Validates that songId is a positive integer
 * Returns 400 with descriptive error message for invalid inputs
 * Sanitizes inputs to prevent SQL injection
 * 
 * Requirements: 7.4, 7.5, 12.2, 12.3
 */
export const validateSongId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { songId } = req.params;

  if (!songId) {
    return next(new AppError('Song ID is required', 400, 'MISSING_SONG_ID'));
  }

  // Validate songId is a positive integer
  if (!isPositiveInteger(songId)) {
    return next(new AppError('Invalid song ID', 400, 'INVALID_SONG_ID'));
  }

  // Sanitize by converting to number (prevents SQL injection)
  req.params.songId = parseInt(songId, 10).toString();

  next();
};

/**
 * Generic parameter validation middleware factory
 * 
 * Creates a middleware that validates a specific parameter
 * 
 * @param paramName - Name of the parameter to validate
 * @param errorMessage - Error message to return if validation fails
 * @param errorCode - Error code to return if validation fails
 */
export const validatePositiveIntParam = (
  paramName: string,
  errorMessage: string,
  errorCode: string
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[paramName];

    if (!value) {
      return next(new AppError(`${paramName} is required`, 400, `MISSING_${errorCode}`));
    }

    if (!isPositiveInteger(value)) {
      return next(new AppError(errorMessage, 400, errorCode));
    }

    // Sanitize by converting to number
    req.params[paramName] = parseInt(value, 10).toString();

    next();
  };
};

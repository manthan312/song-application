/**
 * Security middleware tests
 */

import { Request, Response, NextFunction } from 'express';
import { sanitizeResponse, sanitizeErrors } from '../security';

describe('Security Middleware', () => {
  describe('sanitizeResponse', () => {
    it('should redact sensitive keys from response', () => {
      const req = {} as Request;
      const originalJson = jest.fn().mockReturnThis();
      const res = {
        json: originalJson,
      } as unknown as Response;
      const next = jest.fn() as NextFunction;

      // Apply middleware
      sanitizeResponse(req, res, next);

      // Call res.json with sensitive data
      const sensitiveData = {
        user: 'test',
        FIREBASE_PRIVATE_KEY: 'secret-key-123',
        apiKey: 'api-key-456',
        data: {
          password: 'password123',
          email: 'test@example.com',
        },
      };

      res.json(sensitiveData);

      // Verify next was called
      expect(next).toHaveBeenCalled();

      // Verify originalJson was called with sanitized data
      expect(originalJson).toHaveBeenCalledWith({
        user: 'test',
        FIREBASE_PRIVATE_KEY: '[REDACTED]',
        apiKey: '[REDACTED]',
        data: {
          password: '[REDACTED]',
          email: 'test@example.com',
        },
      });
    });

    it('should handle arrays in response', () => {
      const req = {} as Request;
      const originalJson = jest.fn().mockReturnThis();
      const res = {
        json: originalJson,
      } as unknown as Response;
      const next = jest.fn() as NextFunction;

      sanitizeResponse(req, res, next);

      const dataWithArray = {
        users: [
          { name: 'User1', apiKey: 'key1' },
          { name: 'User2', secret: 'secret2' },
        ],
      };

      res.json(dataWithArray);

      expect(originalJson).toHaveBeenCalledWith({
        users: [
          { name: 'User1', apiKey: '[REDACTED]' },
          { name: 'User2', secret: '[REDACTED]' },
        ],
      });
    });

    it('should handle null and undefined values', () => {
      const req = {} as Request;
      const originalJson = jest.fn().mockReturnThis();
      const res = {
        json: originalJson,
      } as unknown as Response;
      const next = jest.fn() as NextFunction;

      sanitizeResponse(req, res, next);

      const dataWithNulls = {
        value1: null,
        value2: undefined,
        apiKey: 'should-be-redacted',
      };

      res.json(dataWithNulls);

      expect(originalJson).toHaveBeenCalledWith({
        value1: null,
        value2: undefined,
        apiKey: '[REDACTED]',
      });
    });
  });

  describe('sanitizeErrors', () => {
    beforeEach(() => {
      // Set test environment variables
      process.env.FIREBASE_PRIVATE_KEY = 'test-firebase-key';
      process.env.GAANA_API_KEY = 'test-gaana-key';
    });

    afterEach(() => {
      // Clean up
      delete process.env.FIREBASE_PRIVATE_KEY;
      delete process.env.GAANA_API_KEY;
    });

    it('should redact sensitive values from error messages', () => {
      const req = {} as Request;
      const res = {} as Response;
      const next = jest.fn() as NextFunction;

      const error = new Error('Failed to connect with key: test-firebase-key');

      sanitizeErrors(error, req, res, next);

      expect(error.message).toBe('Failed to connect with key: [REDACTED]');
      expect(next).toHaveBeenCalledWith(error);
    });

    it('should redact sensitive values from error stack', () => {
      const req = {} as Request;
      const res = {} as Response;
      const next = jest.fn() as NextFunction;

      const error = new Error('Test error');
      error.stack = `Error: Test error
        at someFunction (file.ts:10:5)
        API Key: test-gaana-key
        at anotherFunction (file.ts:20:10)`;

      sanitizeErrors(error, req, res, next);

      expect(error.stack).toContain('[REDACTED]');
      expect(error.stack).not.toContain('test-gaana-key');
      expect(next).toHaveBeenCalledWith(error);
    });

    it('should handle errors without message or stack', () => {
      const req = {} as Request;
      const res = {} as Response;
      const next = jest.fn() as NextFunction;

      const error = {} as Error;

      sanitizeErrors(error, req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});

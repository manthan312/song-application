import request from 'supertest';
import express, { Request, Response, NextFunction } from 'express';
import { errorHandler, notFoundHandler, AppError } from '../errorHandler';
import { validateArtistId, validateSongId, isPositiveInteger } from '../validation';
import { apiLimiter } from '../rateLimiter';

describe('Middleware Tests', () => {
  describe('Error Handler Middleware', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(express.json());
    });

    it('should handle AppError with custom status code and error code', async () => {
      app.get('/test', (req: Request, res: Response, next: NextFunction) => {
        next(new AppError('Test error', 404, 'TEST_ERROR'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test')
        .expect(404);

      expect(response.body).toEqual({
        error: {
          code: 'TEST_ERROR',
          message: 'Test error',
          statusCode: 404
        }
      });
    });

    it('should map "not found" errors to 404', async () => {
      app.get('/test', (req: Request, res: Response, next: NextFunction) => {
        next(new Error('Resource not found'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test')
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should map "invalid" errors to 400', async () => {
      app.get('/test', (req: Request, res: Response, next: NextFunction) => {
        next(new Error('validation failed'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test')
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle generic errors with 500 status', async () => {
      app.get('/test', (req: Request, res: Response, next: NextFunction) => {
        next(new Error('Something went wrong'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test')
        .expect(500);

      expect(response.body.error.code).toBe('INTERNAL_ERROR');
    });

    it('should handle 404 for undefined routes', async () => {
      app.use(notFoundHandler);
      app.use(errorHandler);

      const response = await request(app)
        .get('/nonexistent')
        .expect(404);

      expect(response.body.error.code).toBe('ROUTE_NOT_FOUND');
      expect(response.body.error.message).toContain('Route GET /nonexistent not found');
    });
  });

  describe('Validation Middleware', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(express.json());
    });

    describe('validateArtistId', () => {
      beforeEach(() => {
        app.get('/artists/:artistId', validateArtistId, (req: Request, res: Response) => {
          res.json({ artistId: req.params.artistId });
        });
        app.use(errorHandler);
      });

      it('should accept valid positive integer', async () => {
        const response = await request(app)
          .get('/artists/1')
          .expect(200);

        expect(response.body.artistId).toBe('1');
      });

      it('should reject negative numbers', async () => {
        const response = await request(app)
          .get('/artists/-1')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_ARTIST_ID');
      });

      it('should reject zero', async () => {
        const response = await request(app)
          .get('/artists/0')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_ARTIST_ID');
      });

      it('should reject non-numeric values', async () => {
        const response = await request(app)
          .get('/artists/abc')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_ARTIST_ID');
      });

      it('should reject decimal numbers', async () => {
        const response = await request(app)
          .get('/artists/1.5')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_ARTIST_ID');
      });
    });

    describe('validateSongId', () => {
      beforeEach(() => {
        app.get('/songs/:songId', validateSongId, (req: Request, res: Response) => {
          res.json({ songId: req.params.songId });
        });
        app.use(errorHandler);
      });

      it('should accept valid positive integer', async () => {
        const response = await request(app)
          .get('/songs/1')
          .expect(200);

        expect(response.body.songId).toBe('1');
      });

      it('should reject negative numbers', async () => {
        const response = await request(app)
          .get('/songs/-1')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_SONG_ID');
      });

      it('should reject zero', async () => {
        const response = await request(app)
          .get('/songs/0')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_SONG_ID');
      });

      it('should reject non-numeric values', async () => {
        const response = await request(app)
          .get('/songs/abc')
          .expect(400);

        expect(response.body.error.code).toBe('INVALID_SONG_ID');
      });
    });

    describe('isPositiveInteger', () => {
      it('should return true for positive integers', () => {
        expect(isPositiveInteger('1')).toBe(true);
        expect(isPositiveInteger('100')).toBe(true);
        expect(isPositiveInteger('999')).toBe(true);
      });

      it('should return false for negative numbers', () => {
        expect(isPositiveInteger('-1')).toBe(false);
        expect(isPositiveInteger('-100')).toBe(false);
      });

      it('should return false for zero', () => {
        expect(isPositiveInteger('0')).toBe(false);
      });

      it('should return false for decimal numbers', () => {
        expect(isPositiveInteger('1.5')).toBe(false);
        expect(isPositiveInteger('0.5')).toBe(false);
      });

      it('should return false for non-numeric strings', () => {
        expect(isPositiveInteger('abc')).toBe(false);
        expect(isPositiveInteger('1a')).toBe(false);
        expect(isPositiveInteger('')).toBe(false);
      });
    });
  });

  describe('Rate Limiter Middleware', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.use(apiLimiter);
      app.get('/test', (req: Request, res: Response) => {
        res.json({ success: true });
      });
    });

    it('should allow requests within rate limit', async () => {
      const response = await request(app)
        .get('/test')
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should include rate limit headers', async () => {
      const response = await request(app)
        .get('/test')
        .expect(200);

      expect(response.headers['ratelimit-limit']).toBeDefined();
      expect(response.headers['ratelimit-remaining']).toBeDefined();
    });
  });
});

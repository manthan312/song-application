/**
 * Security integration tests
 * Tests CORS and helmet middleware configurations
 */

import request from 'supertest';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { sanitizeResponse } from '../middleware/security';

describe('Security Integration Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();

    // Apply helmet middleware
    app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      crossOriginEmbedderPolicy: false,
    }));

    // Apply CORS middleware
    const corsOptions = {
      origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
        if (!origin) {
          return callback(null, true);
        }

        const allowedOrigins = ['http://localhost:3000', 'http://localhost:8080'];

        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
      optionsSuccessStatus: 200,
    };

    app.use(cors(corsOptions));
    app.use(express.json());
    app.use(sanitizeResponse);

    // Test routes
    app.get('/test', (req, res) => {
      res.json({ message: 'success' });
    });

    app.get('/test-sensitive', (req, res) => {
      res.json({
        message: 'data',
        FIREBASE_PRIVATE_KEY: 'should-be-redacted',
        apiKey: 'should-be-redacted',
        normalData: 'should-remain',
      });
    });
  });

  describe('Helmet Security Headers', () => {
    it('should set X-Content-Type-Options header', async () => {
      const response = await request(app).get('/test');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    it('should set X-Frame-Options header', async () => {
      const response = await request(app).get('/test');

      expect(response.headers['x-frame-options']).toBeDefined();
    });

    it('should set Strict-Transport-Security header', async () => {
      const response = await request(app).get('/test');

      expect(response.headers['strict-transport-security']).toBeDefined();
    });

    it('should set X-DNS-Prefetch-Control header', async () => {
      const response = await request(app).get('/test');

      expect(response.headers['x-dns-prefetch-control']).toBe('off');
    });
  });

  describe('CORS Configuration', () => {
    it('should allow requests from localhost:3000', async () => {
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://localhost:3000');

      expect(response.status).toBe(200);
      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    });

    it('should allow requests from localhost:8080', async () => {
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://localhost:8080');

      expect(response.status).toBe(200);
      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:8080');
    });

    it('should allow requests with no origin (mobile apps)', async () => {
      const response = await request(app).get('/test');

      expect(response.status).toBe(200);
    });

    it('should set Access-Control-Allow-Credentials header', async () => {
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://localhost:3000');

      expect(response.headers['access-control-allow-credentials']).toBe('true');
    });
  });

  describe('Credential Sanitization', () => {
    it('should redact Firebase credentials from responses', async () => {
      const response = await request(app).get('/test-sensitive');

      expect(response.status).toBe(200);
      expect(response.body.FIREBASE_PRIVATE_KEY).toBe('[REDACTED]');
      expect(response.body.apiKey).toBe('[REDACTED]');
      expect(response.body.normalData).toBe('should-remain');
    });

    it('should not expose sensitive keys in any response', async () => {
      const response = await request(app).get('/test-sensitive');

      const responseString = JSON.stringify(response.body);
      expect(responseString).not.toContain('should-be-redacted');
      expect(responseString).toContain('[REDACTED]');
    });
  });
});

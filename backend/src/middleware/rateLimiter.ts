import rateLimit from 'express-rate-limit';

/**
 * Rate limiting middleware
 * 
 * Implements rate limiting: 100 requests per minute per IP
 * Returns 429 status code when limit exceeded
 * 
 * Requirements: 12.2
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again later',
      statusCode: 429
    }
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    console.warn({
      timestamp: new Date().toISOString(),
      event: 'RATE_LIMIT_EXCEEDED',
      ip: req.ip,
      path: req.path,
      method: req.method
    });

    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests from this IP, please try again later',
        statusCode: 429
      }
    });
  }
});

/**
 * Stricter rate limiter for resource-intensive endpoints
 * 
 * 20 requests per minute per IP for endpoints like /play
 */
export const strictLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 requests per minute per IP
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests for this resource, please try again later',
      statusCode: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    console.warn({
      timestamp: new Date().toISOString(),
      event: 'STRICT_RATE_LIMIT_EXCEEDED',
      ip: req.ip,
      path: req.path,
      method: req.method
    });

    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests for this resource, please try again later',
        statusCode: 429
      }
    });
  }
});

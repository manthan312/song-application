# Security Configuration

This document describes the security measures implemented in the music streaming backend API.

## Overview

The backend implements multiple layers of security to protect against common web vulnerabilities and ensure sensitive credentials are never exposed.

## Security Features

### 1. Helmet Middleware

Helmet sets various HTTP headers to protect against common web vulnerabilities:

- **X-Content-Type-Options**: Prevents MIME type sniffing
- **X-Frame-Options**: Prevents clickjacking attacks
- **Strict-Transport-Security**: Enforces HTTPS connections
- **X-DNS-Prefetch-Control**: Controls DNS prefetching
- **Content-Security-Policy**: Restricts resource loading to prevent XSS attacks

**Configuration** (in `src/index.ts`):
```typescript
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
```

### 2. CORS (Cross-Origin Resource Sharing)

CORS is configured to allow requests only from authorized origins:

- **Development**: Allows `http://localhost:3000` and `http://localhost:8080`
- **Mobile Apps**: Allows requests with no origin header (native mobile apps)
- **Production**: Configure via `CORS_ORIGIN` environment variable

**Configuration**:
```typescript
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps)
    if (!origin) {
      return callback(null, true);
    }

    // Check against allowed origins
    const allowedOrigins = process.env.CORS_ORIGIN 
      ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
      : ['http://localhost:3000', 'http://localhost:8080'];

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};
```

**Environment Variable**:
```env
CORS_ORIGIN=http://localhost:3000,http://localhost:8080
```

For production, update to include your Flutter app's domain:
```env
CORS_ORIGIN=https://your-app-domain.com,https://api.your-app-domain.com
```

### 3. Credential Sanitization

The backend automatically redacts sensitive credentials from all API responses and error messages.

**Protected Keys**:
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PROJECT_ID`
- `INSOFORGE_API_KEY`
- `GAANA_API_KEY`
- `password`
- `secret`
- `token`
- `apiKey` / `api_key`
- `privateKey` / `private_key`
- `credentials`

**Implementation**:
- `sanitizeResponse` middleware: Intercepts `res.json()` calls and redacts sensitive keys
- `sanitizeErrors` middleware: Removes sensitive values from error messages and stack traces

**Example**:
```javascript
// Original response
{
  user: 'test',
  FIREBASE_PRIVATE_KEY: 'actual-key-value',
  apiKey: 'actual-api-key'
}

// Sanitized response
{
  user: 'test',
  FIREBASE_PRIVATE_KEY: '[REDACTED]',
  apiKey: '[REDACTED]'
}
```

### 4. Rate Limiting

Rate limiting prevents abuse and DDoS attacks:

- **Limit**: 100 requests per minute per IP address
- **Response**: Returns HTTP 429 (Too Many Requests) when limit exceeded

**Configuration** (in `src/middleware/rateLimiter.ts`):
```typescript
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: 'Too many requests from this IP, please try again later.',
});
```

### 5. Input Validation

All user inputs are validated to prevent injection attacks:

- **Parameter Validation**: Artist IDs and Song IDs must be positive integers
- **SQL Injection Prevention**: All database queries use parameterized statements
- **Error Responses**: Returns HTTP 400 for invalid inputs

**Example** (in `src/middleware/validation.ts`):
```typescript
export function validatePositiveIntParam(paramName: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const value = req.params[paramName];
    
    if (!isPositiveInteger(value)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_PARAMETER',
          message: `${paramName} must be a positive integer`,
          statusCode: 400,
        },
      });
    }
    
    next();
  };
}
```

### 6. Environment Variable Protection

Sensitive credentials are stored in environment variables and never committed to version control:

- `.env` file is in `.gitignore`
- `.env.example` provides template without actual credentials
- All services (Firebase, Insoforge, GaanaAPI) use environment-based configuration

**Required Environment Variables**:
```env
# Insoforge PostgreSQL
INSOFORGE_API_KEY=your_key_here
INSOFORGE_DATABASE_URL=your_url_here

# Firebase Configuration
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_STORAGE_BUCKET=your_bucket_name

# GaanaAPI Configuration
GAANA_API_KEY=your_gaana_key
GAANA_API_BASE_URL=https://api.gaana.com/v1

# Security
CORS_ORIGIN=http://localhost:3000,http://localhost:8080
```

## Testing

Security features are covered by comprehensive tests:

### Unit Tests
- `src/middleware/__tests__/security.test.ts`: Tests credential sanitization logic
- Tests verify sensitive keys are redacted from responses
- Tests verify error messages don't leak credentials

### Integration Tests
- `src/__tests__/security-integration.test.ts`: Tests CORS and helmet configurations
- Tests verify security headers are set correctly
- Tests verify CORS allows/blocks appropriate origins
- Tests verify end-to-end credential sanitization

**Run Security Tests**:
```bash
npm test -- security
```

## Best Practices

### For Development

1. **Never commit `.env` files**: Always use `.env.example` as a template
2. **Use different credentials for dev/staging/prod**: Never reuse production credentials in development
3. **Test CORS configuration**: Verify your Flutter app can connect to the backend
4. **Monitor rate limits**: Adjust limits based on expected traffic patterns

### For Production

1. **Use HTTPS**: Always deploy with SSL/TLS certificates
2. **Update CORS origins**: Set `CORS_ORIGIN` to your production domain(s)
3. **Rotate credentials regularly**: Change API keys and secrets periodically
4. **Enable logging**: Monitor security events and failed authentication attempts
5. **Set strong rate limits**: Adjust based on production traffic patterns
6. **Use environment-specific configs**: Separate dev/staging/prod configurations

### For Flutter App

1. **Store API base URL in environment config**: Don't hardcode backend URLs
2. **Handle CORS errors gracefully**: Show user-friendly error messages
3. **Implement request timeouts**: Prevent hanging requests
4. **Validate responses**: Check for expected data structure before using

## Security Checklist

- [x] Helmet middleware configured for security headers
- [x] CORS configured to allow only authorized origins
- [x] Credential sanitization middleware implemented
- [x] Rate limiting enabled (100 req/min per IP)
- [x] Input validation for all parameters
- [x] Parameterized SQL queries to prevent injection
- [x] Environment variables for all sensitive credentials
- [x] `.env` file excluded from version control
- [x] Comprehensive security tests written and passing
- [ ] HTTPS/SSL configured (production only)
- [ ] Production CORS origins configured
- [ ] Monitoring and alerting set up (production)

## Troubleshooting

### CORS Errors

**Problem**: Flutter app shows CORS error when connecting to backend

**Solution**:
1. Check that your Flutter app's origin is in `CORS_ORIGIN` environment variable
2. For mobile apps, ensure requests don't include an origin header
3. Verify backend is running and accessible
4. Check browser console for specific CORS error message

### Rate Limit Exceeded

**Problem**: Receiving HTTP 429 errors

**Solution**:
1. Reduce request frequency in your app
2. Implement request caching to avoid redundant calls
3. Adjust `RATE_LIMIT_REQUESTS_PER_MINUTE` in `.env` if needed
4. Consider implementing per-user rate limiting instead of per-IP

### Credentials Exposed in Logs

**Problem**: Seeing actual credential values in logs or error messages

**Solution**:
1. Verify `sanitizeErrors` middleware is applied before error handler
2. Check that sensitive keys are in the `SENSITIVE_KEYS` array in `src/middleware/security.ts`
3. Never log raw request/response bodies in production
4. Use structured logging with automatic credential redaction

## References

- [Helmet.js Documentation](https://helmetjs.github.io/)
- [CORS MDN Documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [OWASP Security Guidelines](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

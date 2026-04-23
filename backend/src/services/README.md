# Services Module

This directory contains service modules that handle external API integrations and business logic.

## GaanaAPI Service

The `gaanaService.ts` module provides integration with GaanaAPI to fetch streaming URLs for songs.

### Features

1. **API Key Authentication**: Automatically includes API key in request headers
2. **10-Second Timeout**: Requests timeout after 10 seconds to prevent hanging
3. **Retry Logic**: 3 attempts with exponential backoff (1s, 2s, 4s delays)
4. **Circuit Breaker**: After 5 consecutive failures, returns cached error for 1 minute

### Usage

```typescript
import { gaanaService } from './services/gaanaService';

// Fetch streaming URL for a Gaana song
try {
  const result = await gaanaService.fetchStreamingUrl('https://gaana.com/song/roop-tera-mastana');
  console.log('Streaming URL:', result.streamingUrl);
  console.log('Expires in:', result.expiresIn, 'seconds');
} catch (error) {
  console.error('Failed to fetch streaming URL:', error.message);
}
```

### Configuration

Required environment variables:
- `GAANA_API_KEY`: Your GaanaAPI authentication key
- `GAANA_API_BASE_URL`: Base URL for GaanaAPI (default: https://api.gaana.com/v1)

### Error Handling

The service throws errors in the following scenarios:
- Circuit breaker is open (after 5 consecutive failures)
- Request timeout (after 10 seconds)
- Network errors
- Invalid API responses
- All retry attempts exhausted

### Circuit Breaker

The circuit breaker pattern prevents overwhelming the external API during outages:
- Opens after 5 consecutive failures
- Remains open for 1 minute
- Automatically resets after the timeout period
- Resets immediately on successful request

### Monitoring

Check circuit breaker status:
```typescript
const status = gaanaService.getCircuitBreakerStatus();
console.log('Circuit breaker status:', status);
```

Returns:
```typescript
{
  failureCount: number;
  lastFailureTime: number | null;
  isOpen: boolean;
}
```

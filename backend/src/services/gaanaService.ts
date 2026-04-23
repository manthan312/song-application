import axios, { AxiosError } from 'axios';

/**
 * GaanaAPI Service
 * 
 * Handles integration with GaanaAPI to fetch streaming URLs for songs.
 * Implements retry logic with exponential backoff and circuit breaker pattern.
 */

interface StreamingResponse {
  streamingUrl: string;
  expiresIn: number;
  format?: string;
  bitrate?: number;
}

interface CircuitBreakerState {
  failureCount: number;
  lastFailureTime: number | null;
  isOpen: boolean;
}

class GaanaAPIService {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number = 10000; // 10 seconds
  private readonly maxRetries: number = 3;
  private readonly retryDelays: number[] = [1000, 2000, 4000]; // Exponential backoff: 1s, 2s, 4s
  private readonly circuitBreakerThreshold: number = 5;
  private readonly circuitBreakerResetTime: number = 60000; // 1 minute
  
  private circuitBreaker: CircuitBreakerState = {
    failureCount: 0,
    lastFailureTime: null,
    isOpen: false,
  };

  constructor() {
    this.apiKey = process.env.GAANA_API_KEY || '';
    this.baseUrl = process.env.GAANA_API_BASE_URL || 'https://api.gaana.com/v1';

    if (!this.apiKey) {
      console.warn('GAANA_API_KEY is not set in environment variables');
    }
  }

  /**
   * Fetch streaming URL from Gaana song URL
   * @param gaanaUrl - The Gaana song URL (e.g., "https://gaana.com/song/roop-tera-mastana")
   * @returns Promise with streaming URL and metadata
   */
  async fetchStreamingUrl(gaanaUrl: string): Promise<StreamingResponse> {
    // Check circuit breaker
    if (this.isCircuitBreakerOpen()) {
      throw new Error('Streaming service temporarily unavailable (circuit breaker open)');
    }

    let lastError: Error | null = null;

    // Retry logic: 3 attempts with exponential backoff
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await this.makeRequest(gaanaUrl);
        
        // Reset circuit breaker on success
        this.resetCircuitBreaker();
        
        return response;
      } catch (error) {
        lastError = error as Error;
        console.error(`GaanaAPI request attempt ${attempt + 1} failed:`, error);

        // If this is not the last attempt, wait before retrying
        if (attempt < this.maxRetries - 1) {
          await this.delay(this.retryDelays[attempt]);
        }
      }
    }

    // All retries failed - record failure for circuit breaker
    this.recordFailure();

    throw new Error(
      lastError?.message || 'Failed to fetch streaming URL after multiple attempts'
    );
  }

  /**
   * Make HTTP request to GaanaAPI
   */
  private async makeRequest(gaanaUrl: string): Promise<StreamingResponse> {
    try {
      const response = await axios.get(`${this.baseUrl}/stream`, {
        params: { url: gaanaUrl },
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: this.timeout,
      });

      // Validate response structure
      if (!response.data || !response.data.streamingUrl) {
        throw new Error('Invalid response from GaanaAPI: missing streamingUrl');
      }

      return {
        streamingUrl: response.data.streamingUrl,
        expiresIn: response.data.expiresIn || 3600,
        format: response.data.format,
        bitrate: response.data.bitrate,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        
        if (axiosError.code === 'ECONNABORTED') {
          throw new Error('Request timeout: GaanaAPI did not respond within 10 seconds');
        }
        
        if (axiosError.response) {
          throw new Error(
            `GaanaAPI error: ${axiosError.response.status} - ${axiosError.response.statusText}`
          );
        }
        
        if (axiosError.request) {
          throw new Error('Network error: Unable to reach GaanaAPI');
        }
      }
      
      throw error;
    }
  }

  /**
   * Check if circuit breaker is open
   */
  private isCircuitBreakerOpen(): boolean {
    if (!this.circuitBreaker.isOpen) {
      return false;
    }

    // Check if reset time has passed
    const now = Date.now();
    const timeSinceLastFailure = now - (this.circuitBreaker.lastFailureTime || 0);

    if (timeSinceLastFailure >= this.circuitBreakerResetTime) {
      // Reset circuit breaker after 1 minute
      this.resetCircuitBreaker();
      return false;
    }

    return true;
  }

  /**
   * Record a failure for circuit breaker
   */
  private recordFailure(): void {
    this.circuitBreaker.failureCount++;
    this.circuitBreaker.lastFailureTime = Date.now();

    // Open circuit breaker after 5 consecutive failures
    if (this.circuitBreaker.failureCount >= this.circuitBreakerThreshold) {
      this.circuitBreaker.isOpen = true;
      console.error(
        `Circuit breaker opened after ${this.circuitBreakerThreshold} consecutive failures. ` +
        `Will reset after ${this.circuitBreakerResetTime / 1000} seconds.`
      );
    }
  }

  /**
   * Reset circuit breaker state
   */
  private resetCircuitBreaker(): void {
    this.circuitBreaker.failureCount = 0;
    this.circuitBreaker.lastFailureTime = null;
    this.circuitBreaker.isOpen = false;
  }

  /**
   * Delay helper for retry logic
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get circuit breaker status (for monitoring/debugging)
   */
  getCircuitBreakerStatus(): CircuitBreakerState {
    return { ...this.circuitBreaker };
  }
}

// Export singleton instance
export const gaanaService = new GaanaAPIService();

/**
 * Mock Gaana Service for Testing
 * 
 * Provides mock streaming URLs for testing the API endpoints when the real GaanaAPI is not available.
 * This should be replaced with the real Gaana service once the API key is properly configured.
 */

interface StreamingResponse {
  streamingUrl: string;
  expiresIn: number;
  format?: string;
  bitrate?: number;
}

class MockGaanaService {
  /**
   * Mock fetch streaming URL from Gaana song URL
   * @param gaanaUrl - The Gaana song URL (e.g., "https://gaana.com/song/roop-tera-mastana")
   * @returns Promise with mock streaming URL and metadata
   */
  async fetchStreamingUrl(gaanaUrl: string): Promise<StreamingResponse> {
    console.log(`Mock: Fetching streaming URL for: ${gaanaUrl}`);
    
    // Simulate API delay
    await this.delay(100);
    
    // Generate a working audio sample URL
    const songSlug = gaanaUrl.split('/').pop() || 'unknown-song';
    // Using a reliable audio sample that works across platforms
    const mockStreamingUrl = `https://commondatastorage.googleapis.com/codeskulptor-demos/DDR_assets/Sevish_-__nbsp_.mp3`;
    
    console.log(`Mock: Generated working audio URL: ${mockStreamingUrl}`);
    
    return {
      streamingUrl: mockStreamingUrl,
      expiresIn: 3600, // 1 hour
      format: 'mp3',
      bitrate: 320
    };
  }

  /**
   * Delay helper for simulating API response time
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get circuit breaker status (mock - always healthy)
   */
  getCircuitBreakerStatus() {
    return {
      failureCount: 0,
      lastFailureTime: null,
      isOpen: false
    };
  }
}

// Export singleton instance
export const mockGaanaService = new MockGaanaService();
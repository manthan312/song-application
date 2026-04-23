/**
 * Mock Firebase Service for Testing
 * 
 * Provides mock signed URLs for testing when Firebase is not properly configured.
 * This should be replaced with the real Firebase service once credentials are set up.
 */

interface SignedUrlResponse {
  signedUrl: string;
  expiresIn: number;
}

class MockFirebaseService {
  private readonly signedUrlExpirySeconds: number = 300; // 5 minutes

  /**
   * Generate mock signed URL for artist image
   * @param imagePath - The Firebase Storage path (e.g., "artists/kishore-kumar.jpg")
   * @returns Promise with mock signed URL and expiration info
   */
  async generateSignedUrl(imagePath: string): Promise<SignedUrlResponse> {
    // Validate input
    if (!imagePath || typeof imagePath !== 'string') {
      throw new Error('Invalid image path: path must be a non-empty string');
    }

    const cleanPath = imagePath.trim();
    if (!cleanPath) {
      throw new Error('Invalid image path: path cannot be empty');
    }

    // Generate a working placeholder image URL
    const artistName = cleanPath.replace('artists/', '').replace('.jpg', '');
    const mockSignedUrl = `https://picsum.photos/400/400?random=${encodeURIComponent(artistName)}`;

    console.log(`Mock: Generated working image URL for ${cleanPath}`);

    return {
      signedUrl: mockSignedUrl,
      expiresIn: this.signedUrlExpirySeconds,
    };
  }

  /**
   * Generate signed URLs for multiple image paths
   * @param imagePaths - Array of Firebase Storage paths
   * @returns Promise with array of signed URL responses
   */
  async generateMultipleSignedUrls(imagePaths: string[]): Promise<SignedUrlResponse[]> {
    if (!Array.isArray(imagePaths)) {
      throw new Error('Invalid input: imagePaths must be an array');
    }

    const promises = imagePaths.map(path => this.generateSignedUrl(path));
    return await Promise.all(promises);
  }

  /**
   * Validate image path format
   * @param imagePath - The path to validate
   * @returns true if path format is valid
   */
  validateImagePath(imagePath: string): boolean {
    if (!imagePath || typeof imagePath !== 'string') {
      return false;
    }

    const cleanPath = imagePath.trim();
    
    if (!cleanPath) {
      return false;
    }

    if (!cleanPath.startsWith('artists/')) {
      return false;
    }

    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const hasValidExtension = validExtensions.some(ext => 
      cleanPath.toLowerCase().endsWith(ext)
    );

    return hasValidExtension;
  }

  /**
   * Get signed URL expiry time in seconds
   * @returns Expiry time in seconds (300 seconds = 5 minutes)
   */
  getSignedUrlExpirySeconds(): number {
    return this.signedUrlExpirySeconds;
  }
}

// Export singleton instance
export const mockFirebaseService = new MockFirebaseService();
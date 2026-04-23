import firebaseConfig from '../config/firebase';

/**
 * Firebase Service Module
 * 
 * Handles Firebase Storage operations including signed URL generation for artist images.
 * Implements error handling for invalid image paths and sets expiration time to exactly 5 minutes.
 */

interface SignedUrlResponse {
  signedUrl: string;
  expiresIn: number;
}

class FirebaseService {
  private readonly signedUrlExpirySeconds: number = 300; // Exactly 5 minutes (300 seconds)

  /**
   * Generate signed URL for artist image
   * @param imagePath - The Firebase Storage path (e.g., "artists/kishore-kumar.jpg")
   * @returns Promise with signed URL and expiration info
   * @throws Error if Firebase is not initialized or image path is invalid
   */
  async generateSignedUrl(imagePath: string): Promise<SignedUrlResponse> {
    try {
      // Validate input
      if (!imagePath || typeof imagePath !== 'string') {
        throw new Error('Invalid image path: path must be a non-empty string');
      }

      // Trim whitespace and validate format
      const cleanPath = imagePath.trim();
      if (!cleanPath) {
        throw new Error('Invalid image path: path cannot be empty');
      }

      // Get Firebase Storage instance
      const storage = firebaseConfig.getStorage();
      const bucket = storage.bucket();

      // Get file reference
      const file = bucket.file(cleanPath);

      // Check if file exists
      const [exists] = await file.exists();
      if (!exists) {
        throw new Error(`Image not found: ${cleanPath}`);
      }

      // Generate signed URL with exactly 5 minutes expiration
      const expirationDate = new Date();
      expirationDate.setSeconds(expirationDate.getSeconds() + this.signedUrlExpirySeconds);

      const [signedUrl] = await file.getSignedUrl({
        action: 'read',
        expires: expirationDate,
      });

      console.log(`Generated signed URL for ${cleanPath}, expires in ${this.signedUrlExpirySeconds} seconds`);

      return {
        signedUrl,
        expiresIn: this.signedUrlExpirySeconds,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Failed to generate signed URL:', errorMessage);

      // Re-throw with more context for specific error types
      if (errorMessage.includes('Image not found')) {
        throw new Error(`Invalid image path: ${imagePath} does not exist in Firebase Storage`);
      }

      if (errorMessage.includes('Firebase is not initialized')) {
        throw new Error('Firebase service unavailable: Firebase Admin SDK not initialized');
      }

      throw new Error(`Failed to generate signed URL: ${errorMessage}`);
    }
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
    
    try {
      return await Promise.all(promises);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to generate multiple signed URLs: ${errorMessage}`);
    }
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
    
    // Check if path is not empty
    if (!cleanPath) {
      return false;
    }

    // Check if path starts with 'artists/' (as per requirements)
    if (!cleanPath.startsWith('artists/')) {
      return false;
    }

    // Check if path has a valid file extension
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
export const firebaseService = new FirebaseService();
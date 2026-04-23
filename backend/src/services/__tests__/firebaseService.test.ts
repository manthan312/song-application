/**
 * Unit tests for Firebase Service
 * 
 * Tests signed URL generation, error handling, and input validation
 */

import { firebaseService } from '../firebaseService';

// Mock Firebase config
jest.mock('../../config/firebase', () => ({
  getStorage: jest.fn(),
  isInitialized: jest.fn(() => true),
}));

describe('FirebaseService', () => {
  describe('validateImagePath', () => {
    it('should validate correct artist image paths', () => {
      expect(firebaseService.validateImagePath('artists/kishore-kumar.jpg')).toBe(true);
      expect(firebaseService.validateImagePath('artists/arijit-singh.png')).toBe(true);
      expect(firebaseService.validateImagePath('artists/shreya-ghoshal.jpeg')).toBe(true);
      expect(firebaseService.validateImagePath('artists/test-artist.webp')).toBe(true);
    });

    it('should reject invalid image paths', () => {
      expect(firebaseService.validateImagePath('')).toBe(false);
      expect(firebaseService.validateImagePath('   ')).toBe(false);
      expect(firebaseService.validateImagePath('invalid-path.jpg')).toBe(false);
      expect(firebaseService.validateImagePath('artists/')).toBe(false);
      expect(firebaseService.validateImagePath('artists/no-extension')).toBe(false);
      expect(firebaseService.validateImagePath('artists/invalid.txt')).toBe(false);
    });

    it('should handle null and undefined inputs', () => {
      expect(firebaseService.validateImagePath(null as any)).toBe(false);
      expect(firebaseService.validateImagePath(undefined as any)).toBe(false);
      expect(firebaseService.validateImagePath(123 as any)).toBe(false);
    });
  });

  describe('getSignedUrlExpirySeconds', () => {
    it('should return exactly 300 seconds (5 minutes)', () => {
      expect(firebaseService.getSignedUrlExpirySeconds()).toBe(300);
    });
  });

  describe('generateSignedUrl', () => {
    const mockStorage = {
      bucket: jest.fn(() => ({
        file: jest.fn(() => ({
          exists: jest.fn(() => Promise.resolve([true])),
          getSignedUrl: jest.fn(() => Promise.resolve(['https://firebase.example.com/signed-url'])),
        })),
      })),
    };

    beforeEach(() => {
      const firebaseConfig = require('../../config/firebase');
      firebaseConfig.getStorage.mockReturnValue(mockStorage);
      jest.clearAllMocks();
    });

    it('should generate signed URL for valid image path', async () => {
      const result = await firebaseService.generateSignedUrl('artists/kishore-kumar.jpg');
      
      expect(result).toEqual({
        signedUrl: 'https://firebase.example.com/signed-url',
        expiresIn: 300,
      });
    });

    it('should throw error for empty image path', async () => {
      await expect(firebaseService.generateSignedUrl('')).rejects.toThrow('Failed to generate signed URL: Invalid image path: path must be a non-empty string');
    });

    it('should throw error for null image path', async () => {
      await expect(firebaseService.generateSignedUrl(null as any)).rejects.toThrow('Invalid image path: path must be a non-empty string');
    });

    it('should throw error for non-existent image', async () => {
      const mockFile = {
        exists: jest.fn(() => Promise.resolve([false])),
        getSignedUrl: jest.fn(),
      };
      
      // Create a new mock storage for this test
      const mockStorageForTest = {
        bucket: jest.fn(() => ({
          file: jest.fn(() => mockFile),
        })),
      };
      
      const firebaseConfig = require('../../config/firebase');
      firebaseConfig.getStorage.mockReturnValue(mockStorageForTest);
      
      await expect(firebaseService.generateSignedUrl('artists/non-existent.jpg')).rejects.toThrow('Invalid image path: artists/non-existent.jpg does not exist in Firebase Storage');
    });
  });

  describe('generateMultipleSignedUrls', () => {
    it('should throw error for non-array input', async () => {
      await expect(firebaseService.generateMultipleSignedUrls('not-an-array' as any)).rejects.toThrow('Invalid input: imagePaths must be an array');
    });
  });
});
import request from 'supertest';
import express from 'express';
import artistsRouter from '../artists';

// Mock the services
jest.mock('../../services/mockDatabaseService', () => ({
  mockDatabaseService: {
    getAllArtists: jest.fn()
  }
}));

jest.mock('../../services/mockFirebaseService', () => ({
  mockFirebaseService: {
    generateSignedUrl: jest.fn()
  }
}));

import { mockDatabaseService } from '../../services/mockDatabaseService';
import { mockFirebaseService } from '../../services/mockFirebaseService';

const app = express();
app.use(express.json());
app.use('/artists', artistsRouter);

describe('GET /artists', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return artists with signed URLs', async () => {
    // Mock database response
    const mockArtists = [
      { id: 1, name: 'Kishore Kumar', image_path: 'artists/kishore-kumar.jpg' },
      { id: 2, name: 'Arijit Singh', image_path: 'artists/arijit-singh.jpg' }
    ];

    (mockDatabaseService.getAllArtists as jest.Mock).mockResolvedValue(mockArtists);
    (mockFirebaseService.generateSignedUrl as jest.Mock)
      .mockResolvedValueOnce({ signedUrl: 'https://firebase.com/kishore.jpg', expiresIn: 300 })
      .mockResolvedValueOnce({ signedUrl: 'https://firebase.com/arijit.jpg', expiresIn: 300 });

    const response = await request(app)
      .get('/artists')
      .expect(200);

    expect(response.body).toEqual({
      artists: [
        { id: 1, name: 'Kishore Kumar', imageUrl: 'https://firebase.com/kishore.jpg' },
        { id: 2, name: 'Arijit Singh', imageUrl: 'https://firebase.com/arijit.jpg' }
      ]
    });

    expect(mockDatabaseService.getAllArtists).toHaveBeenCalledTimes(1);
    expect(mockFirebaseService.generateSignedUrl).toHaveBeenCalledTimes(2);
  });

  it('should return empty array when no artists found', async () => {
    (mockDatabaseService.getAllArtists as jest.Mock).mockResolvedValue([]);

    const response = await request(app)
      .get('/artists')
      .expect(200);

    expect(response.body).toEqual({ artists: [] });
    expect(mockFirebaseService.generateSignedUrl).not.toHaveBeenCalled();
  });

  it('should return 500 when database error occurs', async () => {
    (mockDatabaseService.getAllArtists as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

    const response = await request(app)
      .get('/artists')
      .expect(500);

    expect(response.body).toEqual({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to fetch artists',
        statusCode: 500
      }
    });
  });

  it('should return 500 when Firebase error occurs', async () => {
    const mockArtists = [
      { id: 1, name: 'Kishore Kumar', image_path: 'artists/kishore-kumar.jpg' }
    ];

    (mockDatabaseService.getAllArtists as jest.Mock).mockResolvedValue(mockArtists);
    (mockFirebaseService.generateSignedUrl as jest.Mock).mockRejectedValue(new Error('Firebase error'));

    const response = await request(app)
      .get('/artists')
      .expect(500);

    expect(response.body).toEqual({
      error: {
        code: 'FIREBASE_ERROR',
        message: 'Failed to generate image URLs',
        statusCode: 500
      }
    });
  });
});
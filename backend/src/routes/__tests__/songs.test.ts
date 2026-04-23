import request from 'supertest';
import express from 'express';
import songsRouter from '../songs';
import { errorHandler } from '../../middleware';

// Mock the services
jest.mock('../../services/databaseService', () => ({
  databaseService: {
    getSongsByArtistId: jest.fn()
  }
}));

import { databaseService } from '../../services/databaseService';

const app = express();
app.use(express.json());
app.use('/songs', songsRouter);
app.use(errorHandler); // Add error handler middleware

describe('GET /songs/:artistId', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return songs for a valid artist ID', async () => {
    // Mock database response
    const mockSongs = [
      {
        id: 1,
        title: 'Roop Tera Mastana',
        artist_id: 1,
        gaana_url: 'https://gaana.com/song/roop-tera-mastana',
        duration: 245,
        language: 'Hindi'
      },
      {
        id: 2,
        title: 'Mere Sapno Ki Rani',
        artist_id: 1,
        gaana_url: 'https://gaana.com/song/mere-sapno-ki-rani',
        duration: 198,
        language: 'Hindi'
      }
    ];

    (databaseService.getSongsByArtistId as jest.Mock).mockResolvedValue(mockSongs);

    const response = await request(app)
      .get('/songs/1')
      .expect(200);

    expect(response.body).toEqual({
      songs: [
        { id: 1, title: 'Roop Tera Mastana', artistId: 1, duration: 245, language: 'Hindi' },
        { id: 2, title: 'Mere Sapno Ki Rani', artistId: 1, duration: 198, language: 'Hindi' }
      ]
    });

    expect(databaseService.getSongsByArtistId).toHaveBeenCalledWith(1);
    expect(databaseService.getSongsByArtistId).toHaveBeenCalledTimes(1);
  });

  it('should return empty array when no songs found for artist', async () => {
    (databaseService.getSongsByArtistId as jest.Mock).mockResolvedValue([]);

    const response = await request(app)
      .get('/songs/999')
      .expect(200);

    expect(response.body).toEqual({ songs: [] });
    expect(databaseService.getSongsByArtistId).toHaveBeenCalledWith(999);
  });

  it('should limit results to 15 songs', async () => {
    // Create 20 mock songs
    const mockSongs = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      title: `Song ${i + 1}`,
      artist_id: 1,
      gaana_url: `https://gaana.com/song/song-${i + 1}`,
      duration: 200 + i,
      language: 'Hindi'
    }));

    (databaseService.getSongsByArtistId as jest.Mock).mockResolvedValue(mockSongs);

    const response = await request(app)
      .get('/songs/1')
      .expect(200);

    // Should only return 15 songs
    expect(response.body.songs).toHaveLength(15);
    expect(response.body.songs[0].id).toBe(1);
    expect(response.body.songs[14].id).toBe(15);
  });

  it('should return 400 for invalid artist ID format (non-numeric)', async () => {
    const response = await request(app)
      .get('/songs/abc')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_ARTIST_ID',
        message: 'Invalid artist ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongsByArtistId).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid artist ID (negative number)', async () => {
    const response = await request(app)
      .get('/songs/-1')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_ARTIST_ID',
        message: 'Invalid artist ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongsByArtistId).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid artist ID (zero)', async () => {
    const response = await request(app)
      .get('/songs/0')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_ARTIST_ID',
        message: 'Invalid artist ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongsByArtistId).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid artist ID (decimal)', async () => {
    const response = await request(app)
      .get('/songs/1.5')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_ARTIST_ID',
        message: 'Invalid artist ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongsByArtistId).not.toHaveBeenCalled();
  });

  it('should return 500 when database error occurs', async () => {
    (databaseService.getSongsByArtistId as jest.Mock).mockRejectedValue(
      new Error('Database connection failed')
    );

    const response = await request(app)
      .get('/songs/1')
      .expect(500);

    expect(response.body).toEqual({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to fetch songs',
        statusCode: 500
      }
    });
  });

  it('should not include gaana_url in response', async () => {
    const mockSongs = [
      {
        id: 1,
        title: 'Test Song',
        artist_id: 1,
        gaana_url: 'https://gaana.com/song/test-song',
        duration: 200,
        language: 'Hindi'
      }
    ];

    (databaseService.getSongsByArtistId as jest.Mock).mockResolvedValue(mockSongs);

    const response = await request(app)
      .get('/songs/1')
      .expect(200);

    expect(response.body.songs[0]).not.toHaveProperty('gaana_url');
    expect(response.body.songs[0]).toHaveProperty('id');
    expect(response.body.songs[0]).toHaveProperty('title');
    expect(response.body.songs[0]).toHaveProperty('artistId');
    expect(response.body.songs[0]).toHaveProperty('duration');
    expect(response.body.songs[0]).toHaveProperty('language');
  });
});

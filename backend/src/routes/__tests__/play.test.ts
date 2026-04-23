import request from 'supertest';
import express from 'express';
import playRouter from '../play';
import { errorHandler } from '../../middleware';

// Mock the services
jest.mock('../../services/databaseService', () => ({
  databaseService: {
    getSongById: jest.fn()
  }
}));

jest.mock('../../services/gaanaService', () => ({
  gaanaService: {
    fetchStreamingUrl: jest.fn()
  }
}));

import { databaseService } from '../../services/databaseService';
import { gaanaService } from '../../services/gaanaService';

const app = express();
app.use(express.json());
app.use('/play', playRouter);
app.use(errorHandler);

describe('GET /play/:songId', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return streaming URL for a valid song ID', async () => {
    // Mock database response
    const mockSong = {
      id: 1,
      title: 'Roop Tera Mastana',
      artist_id: 1,
      gaana_url: 'https://gaana.com/song/roop-tera-mastana',
      duration: 245,
      language: 'Hindi'
    };

    // Mock GaanaAPI response
    const mockStreamingResponse = {
      streamingUrl: 'https://gaana-cdn.com/stream/xyz123',
      expiresIn: 3600,
      format: 'mp3',
      bitrate: 320
    };

    (databaseService.getSongById as jest.Mock).mockResolvedValue(mockSong);
    (gaanaService.fetchStreamingUrl as jest.Mock).mockResolvedValue(mockStreamingResponse);

    const response = await request(app)
      .get('/play/1')
      .expect(200);

    expect(response.body).toEqual({
      streamingUrl: 'https://gaana-cdn.com/stream/xyz123',
      title: 'Roop Tera Mastana',
      duration: 245,
      expiresIn: 3600
    });

    expect(databaseService.getSongById).toHaveBeenCalledWith(1);
    expect(gaanaService.fetchStreamingUrl).toHaveBeenCalledWith('https://gaana.com/song/roop-tera-mastana');
  });

  it('should return 404 when song not found', async () => {
    (databaseService.getSongById as jest.Mock).mockResolvedValue(null);

    const response = await request(app)
      .get('/play/999')
      .expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'SONG_NOT_FOUND',
        message: 'Song not found',
        statusCode: 404
      }
    });

    expect(databaseService.getSongById).toHaveBeenCalledWith(999);
    expect(gaanaService.fetchStreamingUrl).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid song ID format (non-numeric)', async () => {
    const response = await request(app)
      .get('/play/abc')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_SONG_ID',
        message: 'Invalid song ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongById).not.toHaveBeenCalled();
    expect(gaanaService.fetchStreamingUrl).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid song ID (negative number)', async () => {
    const response = await request(app)
      .get('/play/-1')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_SONG_ID',
        message: 'Invalid song ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongById).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid song ID (zero)', async () => {
    const response = await request(app)
      .get('/play/0')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_SONG_ID',
        message: 'Invalid song ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongById).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid song ID (decimal)', async () => {
    const response = await request(app)
      .get('/play/1.5')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_SONG_ID',
        message: 'Invalid song ID',
        statusCode: 400
      }
    });

    expect(databaseService.getSongById).not.toHaveBeenCalled();
  });

  it('should return 503 when GaanaAPI service fails', async () => {
    const mockSong = {
      id: 1,
      title: 'Roop Tera Mastana',
      artist_id: 1,
      gaana_url: 'https://gaana.com/song/roop-tera-mastana',
      duration: 245,
      language: 'Hindi'
    };

    (databaseService.getSongById as jest.Mock).mockResolvedValue(mockSong);
    (gaanaService.fetchStreamingUrl as jest.Mock).mockRejectedValue(
      new Error('Streaming service temporarily unavailable')
    );

    const response = await request(app)
      .get('/play/1')
      .expect(503);

    expect(response.body).toEqual({
      error: {
        code: 'STREAMING_SERVICE_UNAVAILABLE',
        message: 'Streaming service unavailable',
        statusCode: 503
      }
    });

    expect(databaseService.getSongById).toHaveBeenCalledWith(1);
    expect(gaanaService.fetchStreamingUrl).toHaveBeenCalledWith('https://gaana.com/song/roop-tera-mastana');
  });

  it('should return 500 when database error occurs', async () => {
    (databaseService.getSongById as jest.Mock).mockRejectedValue(
      new Error('Database connection failed')
    );

    const response = await request(app)
      .get('/play/1')
      .expect(500);

    expect(response.body).toEqual({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to fetch song',
        statusCode: 500
      }
    });

    expect(gaanaService.fetchStreamingUrl).not.toHaveBeenCalled();
  });

  it('should handle GaanaAPI circuit breaker error', async () => {
    const mockSong = {
      id: 1,
      title: 'Roop Tera Mastana',
      artist_id: 1,
      gaana_url: 'https://gaana.com/song/roop-tera-mastana',
      duration: 245,
      language: 'Hindi'
    };

    (databaseService.getSongById as jest.Mock).mockResolvedValue(mockSong);
    (gaanaService.fetchStreamingUrl as jest.Mock).mockRejectedValue(
      new Error('Streaming service temporarily unavailable (circuit breaker open)')
    );

    const response = await request(app)
      .get('/play/1')
      .expect(503);

    expect(response.body).toEqual({
      error: {
        code: 'STREAMING_SERVICE_UNAVAILABLE',
        message: 'Streaming service unavailable',
        statusCode: 503
      }
    });
  });

  it('should not include gaana_url or artist_id in response', async () => {
    const mockSong = {
      id: 1,
      title: 'Roop Tera Mastana',
      artist_id: 1,
      gaana_url: 'https://gaana.com/song/roop-tera-mastana',
      duration: 245,
      language: 'Hindi'
    };

    const mockStreamingResponse = {
      streamingUrl: 'https://gaana-cdn.com/stream/xyz123',
      expiresIn: 3600
    };

    (databaseService.getSongById as jest.Mock).mockResolvedValue(mockSong);
    (gaanaService.fetchStreamingUrl as jest.Mock).mockResolvedValue(mockStreamingResponse);

    const response = await request(app)
      .get('/play/1')
      .expect(200);

    expect(response.body).not.toHaveProperty('gaana_url');
    expect(response.body).not.toHaveProperty('artist_id');
    expect(response.body).not.toHaveProperty('language');
    expect(response.body).toHaveProperty('streamingUrl');
    expect(response.body).toHaveProperty('title');
    expect(response.body).toHaveProperty('duration');
    expect(response.body).toHaveProperty('expiresIn');
  });
});

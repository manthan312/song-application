import { Router, Request, Response, NextFunction } from 'express';
import { mockDatabaseService as databaseService } from '../services/mockDatabaseService';
import { realGaanaService as gaanaService } from '../services/realGaanaService';
import { validateSongId, AppError, strictLimiter } from '../middleware';

const router = Router();

interface Song {
  id: number;
  title: string;
  artist_id: number;
  gaana_url: string;
  duration: number;
  language: string;
}

interface PlayResponse {
  streamingUrl: string;
  title: string;
  duration: number;
  expiresIn: number;
}

/**
 * Validates if a value is a positive integer
 * @deprecated Use validation middleware instead
 */
function isPositiveInteger(value: string): boolean {
  const num = parseInt(value, 10);
  return !isNaN(num) && num > 0 && num.toString() === value;
}

/**
 * GET /play/:songId
 * 
 * Get streaming URL for a specific song
 * - Validates songId is a positive integer (return 400 if invalid)
 * - Queries PostgreSQL for song details (gaana_url, title, duration)
 * - Returns 404 if song not found
 * - Calls GaanaAPI service to fetch streaming URL
 * - Returns JSON with streamingUrl, title, duration, expiresIn
 * - Error handling: 400 for invalid ID, 404 for not found, 503 for GaanaAPI errors
 */
router.get('/:songId', strictLimiter, validateSongId, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const songIdNum = parseInt(req.params.songId, 10);
    console.log(`Fetching song details for song ID: ${songIdNum}`);

    // Query database for song details
    let song: Song | null;
    try {
      song = await databaseService.getSongById(songIdNum);
    } catch (dbError) {
      console.error('Database error while fetching song:', {
        timestamp: new Date().toISOString(),
        songId: songIdNum,
        error: dbError instanceof Error ? dbError.message : 'Unknown error',
        stack: dbError instanceof Error ? dbError.stack : undefined
      });
      throw new AppError('Failed to fetch song', 500, 'DATABASE_ERROR');
    }

    // Return 404 if song not found
    if (!song) {
      console.log(`Song with ID ${songIdNum} not found`);
      throw new AppError('Song not found', 404, 'SONG_NOT_FOUND');
    }

    console.log(`Found song: ${song.title}, fetching streaming URL from GaanaAPI...`);

    // Call GaanaAPI service to fetch streaming URL
    try {
      const streamingResponse = await gaanaService.fetchStreamingUrl(song.gaana_url);

      console.log(`Successfully fetched streaming URL for song: ${song.title}`);

      // Return JSON with streamingUrl, title, duration, expiresIn
      const response: PlayResponse = {
        streamingUrl: streamingResponse.streamingUrl,
        title: song.title,
        duration: song.duration,
        expiresIn: streamingResponse.expiresIn
      };

      res.json(response);

    } catch (gaanaError) {
      console.error('GaanaAPI error while fetching streaming URL:', {
        timestamp: new Date().toISOString(),
        songId: songIdNum,
        gaanaUrl: song.gaana_url,
        error: gaanaError instanceof Error ? gaanaError.message : 'Unknown error',
        stack: gaanaError instanceof Error ? gaanaError.stack : undefined
      });

      // Throw AppError for GaanaAPI errors
      throw new AppError('Streaming service unavailable', 503, 'STREAMING_SERVICE_UNAVAILABLE');
    }

  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
});

export default router;

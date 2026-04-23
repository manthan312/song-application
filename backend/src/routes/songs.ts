import { Router, Request, Response, NextFunction } from 'express';
import { mockDatabaseService as databaseService } from '../services/mockDatabaseService';
import { validateArtistId, AppError } from '../middleware';

const router = Router();

interface Song {
  id: number;
  title: string;
  artist_id: number;
  gaana_url: string;
  duration: number;
  language: string;
}

interface SongResponse {
  id: number;
  title: string;
  artistId: number;
  duration: number;
  language: string;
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
 * GET /songs/:artistId
 * 
 * Retrieves all songs for a specific artist
 * - Validates artistId is a positive integer (return 400 if invalid)
 * - Queries PostgreSQL for songs matching artist_id
 * - Returns JSON array with id, title, artistId, duration, language
 * - Returns empty array if no songs found (200 status)
 * - Error handling: 400 for invalid ID, 500 for database errors
 */
router.get('/:artistId', validateArtistId, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const artistIdNum = parseInt(req.params.artistId, 10);
    console.log(`Fetching songs for artist ID: ${artistIdNum}`);

    // Query database for songs matching artist_id (limit to 15 songs)
    const songs = await databaseService.getSongsByArtistId(artistIdNum);
    console.log(`Found ${songs.length} songs for artist ID ${artistIdNum}`);
    
    // Limit to 15 songs per artist as per requirements
    const limitedSongs = songs.slice(0, 15);

    // Transform songs to match response format (rename artist_id to artistId, exclude gaana_url)
    const songsResponse: SongResponse[] = limitedSongs.map(song => ({
      id: song.id,
      title: song.title,
      artistId: song.artist_id,
      duration: song.duration,
      language: song.language
    }));

    // Return JSON array (empty array if no songs found - 200 status)
    res.json({
      songs: songsResponse
    });

  } catch (error) {
    // Convert database errors to AppError with appropriate code
    if (error instanceof Error) {
      next(new AppError('Failed to fetch songs', 500, 'DATABASE_ERROR'));
    } else {
      next(error);
    }
  }
});

export default router;
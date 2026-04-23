import { Router, Request, Response, NextFunction } from 'express';
import { mockDatabaseService as databaseService } from '../services/mockDatabaseService';
import { mockFirebaseService as firebaseService } from '../services/mockFirebaseService';
import { AppError } from '../middleware';

const router = Router();

interface Artist {
  id: number;
  name: string;
  image_path: string;
}

interface ArtistResponse {
  id: number;
  name: string;
  imageUrl: string;
}

/**
 * GET /artists
 * 
 * Retrieves all artists with their image URLs
 * - Queries PostgreSQL for all artists (id, name, image_path)
 * - Generates Firebase signed URL for each artist's image_path
 * - Returns JSON array with id, name, and imageUrl (signed URL)
 * - Error handling: 500 for database errors, 500 for Firebase errors
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('Fetching all artists from database...');
    
    // Query database for all artists using the database service
    const artists = await databaseService.getAllArtists();
    console.log(`Found ${artists.length} artists in database`);

    if (artists.length === 0) {
      return res.json({ artists: [] });
    }

    // Generate signed URLs for all artist images
    console.log('Generating signed URLs for artist images...');
    const artistsWithImageUrls: ArtistResponse[] = [];

    for (const artist of artists) {
      try {
        const { signedUrl } = await firebaseService.generateSignedUrl(artist.image_path);
        
        artistsWithImageUrls.push({
          id: artist.id,
          name: artist.name,
          imageUrl: signedUrl
        });

        console.log(`Generated signed URL for artist: ${artist.name}`);
      } catch (firebaseError) {
        console.error(`Failed to generate signed URL for artist ${artist.name}:`, firebaseError);
        
        // Throw AppError for Firebase errors
        throw new AppError('Failed to generate image URLs', 500, 'FIREBASE_ERROR');
      }
    }

    console.log(`Successfully generated signed URLs for ${artistsWithImageUrls.length} artists`);

    // Return JSON array with id, name, and imageUrl (signed URL)
    res.json({
      artists: artistsWithImageUrls
    });

  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
});

export default router;
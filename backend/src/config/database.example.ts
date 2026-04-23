/**
 * Example usage of the database module
 * 
 * This file demonstrates how to use the database connection
 * in route handlers and services.
 */

import database from './database';

// Example 1: Fetch all artists
export async function getAllArtists() {
  try {
    const result = await database.query({
      text: 'SELECT id, name, image_path FROM artists ORDER BY name'
    });
    return result.rows;
  } catch (error) {
    console.error('Error fetching artists:', error);
    throw new Error('Failed to fetch artists');
  }
}

// Example 2: Fetch songs by artist ID (parameterized query)
export async function getSongsByArtistId(artistId: number) {
  try {
    const result = await database.query({
      text: `
        SELECT id, title, artist_id, duration, language 
        FROM songs 
        WHERE artist_id = $1
        ORDER BY title
      `,
      values: [artistId]
    });
    return result.rows;
  } catch (error) {
    console.error('Error fetching songs:', error);
    throw new Error('Failed to fetch songs');
  }
}

// Example 3: Fetch single song by ID
export async function getSongById(songId: number) {
  try {
    const result = await database.query({
      text: `
        SELECT id, title, artist_id, gaana_url, duration, language
        FROM songs
        WHERE id = $1
      `,
      values: [songId]
    });
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  } catch (error) {
    console.error('Error fetching song:', error);
    throw new Error('Failed to fetch song');
  }
}

// Example 4: Insert new artist (demonstrates INSERT with RETURNING)
export async function createArtist(name: string, imagePath: string) {
  try {
    const result = await database.query({
      text: `
        INSERT INTO artists (name, image_path)
        VALUES ($1, $2)
        RETURNING id, name, image_path, created_at
      `,
      values: [name, imagePath]
    });
    return result.rows[0];
  } catch (error) {
    console.error('Error creating artist:', error);
    throw new Error('Failed to create artist');
  }
}

// Example 5: Transaction example (for future use)
export async function createArtistWithSongs(
  artistName: string,
  imagePath: string,
  songs: Array<{ title: string; gaanaUrl: string; duration: number; language: string }>
) {
  // Note: For transactions, you would need to get a client from the pool
  // This is a simplified example showing the query structure
  try {
    // Insert artist
    const artistResult = await database.query({
      text: `
        INSERT INTO artists (name, image_path)
        VALUES ($1, $2)
        RETURNING id
      `,
      values: [artistName, imagePath]
    });
    
    const artistId = artistResult.rows[0].id;
    
    // Insert songs
    for (const song of songs) {
      await database.query({
        text: `
          INSERT INTO songs (title, artist_id, gaana_url, duration, language)
          VALUES ($1, $2, $3, $4, $5)
        `,
        values: [song.title, artistId, song.gaanaUrl, song.duration, song.language]
      });
    }
    
    return artistId;
  } catch (error) {
    console.error('Error creating artist with songs:', error);
    throw new Error('Failed to create artist with songs');
  }
}

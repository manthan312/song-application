import axios, { AxiosResponse } from 'axios';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Database Service for Insoforge HTTP API
 * 
 * Provides database operations using Insoforge's HTTP API instead of direct PostgreSQL connection.
 * Implements retry logic and error handling for reliable database operations.
 */

interface QueryResult<T = any> {
  rows: T[];
  rowCount: number;
}

interface Artist {
  id: number;
  name: string;
  image_path: string;
}

interface Song {
  id: number;
  title: string;
  artist_id: number;
  gaana_url: string;
  duration: number;
  language: string;
}

class DatabaseService {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number = 10000; // 10 seconds
  private readonly maxRetries: number = 3;

  constructor() {
    const apiKey = process.env.INSOFORGE_API_KEY;
    const databaseUrl = process.env.INSOFORGE_DATABASE_URL;

    if (!apiKey) {
      throw new Error('INSOFORGE_API_KEY environment variable is required');
    }

    if (!databaseUrl) {
      throw new Error('INSOFORGE_DATABASE_URL environment variable is required');
    }

    this.apiKey = apiKey;
    this.baseUrl = databaseUrl;
  }

  /**
   * Execute a SQL query using Insoforge HTTP API
   * @param sql - SQL query string
   * @param params - Query parameters (optional)
   * @returns Promise with query results
   */
  private async executeQuery<T = any>(sql: string, params: any[] = []): Promise<QueryResult<T>> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        console.log(`Executing query (attempt ${attempt + 1}/${this.maxRetries}):`, sql);

        const response: AxiosResponse = await axios.post(
          `${this.baseUrl}/query`,
          {
            sql,
            params
          },
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: this.timeout
          }
        );

        if (response.data && Array.isArray(response.data)) {
          return {
            rows: response.data,
            rowCount: response.data.length
          };
        }

        // Handle different response formats
        if (response.data && response.data.rows) {
          return {
            rows: response.data.rows,
            rowCount: response.data.rows.length
          };
        }

        return {
          rows: [],
          rowCount: 0
        };

      } catch (error) {
        lastError = error as Error;
        
        console.error(`Database query error (attempt ${attempt + 1}):`, {
          timestamp: new Date().toISOString(),
          error: lastError.message,
          sql
        });

        // Don't retry on the last attempt
        if (attempt < this.maxRetries - 1) {
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
          console.log(`Retrying in ${delay}ms...`);
          await this.sleep(delay);
        }
      }
    }

    throw new Error(`Database query failed after ${this.maxRetries} attempts: ${lastError?.message}`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Test database connection
   * @returns Promise<boolean> - true if connection successful
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.executeQuery('SELECT 1 as test');
      console.log('Database connection test successful');
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }

  /**
   * Get all artists from the database
   * @returns Promise<Artist[]> - Array of artists
   */
  async getAllArtists(): Promise<Artist[]> {
    try {
      const result = await this.executeQuery<Artist>(
        'SELECT id, name, image_path FROM artists ORDER BY name'
      );
      
      console.log(`Retrieved ${result.rowCount} artists from database`);
      return result.rows;
    } catch (error) {
      console.error('Failed to fetch artists:', error);
      throw new Error('Failed to fetch artists from database');
    }
  }

  /**
   * Get songs by artist ID
   * @param artistId - The artist ID
   * @returns Promise<Song[]> - Array of songs
   */
  async getSongsByArtistId(artistId: number): Promise<Song[]> {
    try {
      const result = await this.executeQuery<Song>(
        'SELECT id, title, artist_id, gaana_url, duration, language FROM songs WHERE artist_id = $1 ORDER BY title',
        [artistId]
      );
      
      console.log(`Retrieved ${result.rowCount} songs for artist ID ${artistId}`);
      return result.rows;
    } catch (error) {
      console.error(`Failed to fetch songs for artist ${artistId}:`, error);
      throw new Error('Failed to fetch songs from database');
    }
  }

  /**
   * Get song by ID
   * @param songId - The song ID
   * @returns Promise<Song | null> - Song object or null if not found
   */
  async getSongById(songId: number): Promise<Song | null> {
    try {
      const result = await this.executeQuery<Song>(
        'SELECT id, title, artist_id, gaana_url, duration, language FROM songs WHERE id = $1',
        [songId]
      );
      
      if (result.rowCount === 0) {
        console.log(`Song with ID ${songId} not found`);
        return null;
      }

      console.log(`Retrieved song: ${result.rows[0].title}`);
      return result.rows[0];
    } catch (error) {
      console.error(`Failed to fetch song ${songId}:`, error);
      throw new Error('Failed to fetch song from database');
    }
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();
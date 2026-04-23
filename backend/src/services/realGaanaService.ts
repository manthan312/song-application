/**
 * Real Gaana Service Implementation
 * Based on cyberboysumanjay/GaanaAPI Python implementation
 * Converts Python logic to TypeScript for Node.js
 */

import axios from 'axios';
import * as crypto from 'crypto';
import { load } from 'cheerio';

interface GaanaSongData {
  status: boolean;
  title: string;
  album: string;
  thumb: string;
  language: string;
  gaana_url: string;
  duration: string;
  artist: string;
  released: string;
  bitrate: string;
  link: string;
  lyrics?: string;
}

interface StreamingResponse {
  streamingUrl: string;
  expiresIn: number;
  format?: string;
  bitrate?: number;
  title?: string;
  artist?: string;
  duration?: number;
}

class RealGaanaService {
  private readonly headers = {
    'User-Agent': 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:49.0) Gecko/20100101 Firefox/49.0'
  };

  /**
   * Decrypt the encrypted streaming link from Gaana
   * Based on Python implementation using AES decryption
   */
  private decryptLink(encryptedMessage: string): string {
    try {
      const IV = Buffer.from('asd!@#!@#@!12312', 'utf-8');
      const KEY = Buffer.from('g@1n!(f1#r.0$)&%', 'utf-8');
      
      const decipher = crypto.createDecipheriv('aes-128-cbc', KEY, IV);
      decipher.setAutoPadding(false);
      
      let decrypted = decipher.update(encryptedMessage, 'base64', 'utf8');
      decrypted += decipher.final('utf8');
      
      // Remove padding (unpad function from Python)
      const paddingLength = decrypted.charCodeAt(decrypted.length - 1);
      return decrypted.slice(0, -paddingLength);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt streaming URL');
    }
  }

  /**
   * Fix album artwork URL to get higher resolution
   */
  private fixAlbumArt(url: string): string {
    return url.replace('175x175', '640x640');
  }

  /**
   * Fix share URL format
   */
  private fixShareUrl(url: string): string {
    const cleanUrl = url.replace(/\\/g, '');
    return `https://gaana.com${cleanUrl}`;
  }

  /**
   * Clean up artist names
   */
  private fixArtistName(artistString: string): string {
    const artists = artistString.split(',').map(artist => artist.split('#')[0].trim());
    return artists.join(', ');
  }

  /**
   * Extract song data from Gaana page using regex (like Python version)
   */
  private extractSongData(html: string): GaanaSongData[] {
    // Use the same regex pattern as Python version: > ({[^<]*}) <
    const regex = /> ({[^<]*}) </g;
    const matches = [...html.matchAll(regex)];
    const songs: GaanaSongData[] = [];

    console.log(`Found ${matches.length} potential song matches in HTML`);

    for (const match of matches) {
      try {
        const jsonData = JSON.parse(match[1]);
        
        // Check if this JSON contains song path data
        if (!jsonData.path) {
          continue;
        }

        let encMessage: any = null;
        const path = jsonData.path;
        
        // Priority: high > medium > normal > auto (same as Python)
        if (path.high && path.high[0]) {
          encMessage = path.high[0];
        } else if (path.medium && path.medium[0]) {
          encMessage = path.medium[0];
        } else if (path.normal && path.normal[0]) {
          encMessage = path.normal[0];
        } else if (path.auto && path.auto[0]) {
          encMessage = path.auto[0];
        }

        if (encMessage && encMessage.message) {
          const decryptedLink = this.decryptLink(encMessage.message);
          
          const song: GaanaSongData = {
            status: true,
            title: jsonData.title || 'Unknown Title',
            album: jsonData.albumtitle || 'Unknown Album',
            thumb: this.fixAlbumArt(jsonData.albumartwork_large || ''),
            language: jsonData.language || 'Unknown',
            gaana_url: this.fixShareUrl(jsonData.share_url || ''),
            duration: `${Math.floor((jsonData.duration || 0) / 60)}min ${(jsonData.duration || 0) % 60}sec`,
            artist: this.fixArtistName(jsonData.artist || 'Unknown Artist'),
            released: jsonData.release_date || 'Unknown',
            bitrate: encMessage.bitRate || '128',
            link: decryptedLink
          };
          
          songs.push(song);
          console.log(`Successfully extracted song: ${song.title} by ${song.artist}`);
        }
      } catch (error) {
        // Skip invalid JSON, this is normal as regex catches many non-song JSON objects
        continue;
      }
    }

    return songs;
  }

  /**
   * Fetch streaming URL from Gaana song URL
   */
  async fetchStreamingUrl(gaanaUrl: string): Promise<StreamingResponse> {
    try {
      console.log(`Real Gaana: Fetching streaming URL for: ${gaanaUrl}`);
      
      // Fetch the Gaana page
      const response = await axios.get(gaanaUrl, { 
        headers: this.headers,
        timeout: 15000 
      });
      
      console.log(`Fetched HTML page, size: ${response.data.length} characters`);
      
      // Extract song data from the page
      const songs = this.extractSongData(response.data);
      
      if (songs.length === 0) {
        console.error('No song data found on Gaana page');
        throw new Error('No song data found on Gaana page');
      }

      const song = songs[0]; // Get the first song
      
      console.log(`Real Gaana: Found streaming URL for "${song.title}" by ${song.artist}`);
      console.log(`Streaming URL: ${song.link.substring(0, 100)}...`);
      
      return {
        streamingUrl: song.link,
        expiresIn: 3600, // 1 hour
        format: 'm3u8', // Gaana uses m3u8 format
        bitrate: parseInt(song.bitrate) || 128,
        title: song.title,
        artist: song.artist,
        duration: this.parseDuration(song.duration)
      };
      
    } catch (error) {
      console.error('Real Gaana API error:', error);
      
      // Re-throw the error instead of falling back to sample audio
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to extract streaming URL from Gaana: ${errorMessage}`);
    }
  }

  /**
   * Parse duration string to seconds
   */
  private parseDuration(durationStr: string): number {
    const match = durationStr.match(/(\d+)min\s*(\d+)sec/);
    if (match) {
      return parseInt(match[1]) * 60 + parseInt(match[2]);
    }
    return 0;
  }

  /**
   * Get circuit breaker status
   */
  getCircuitBreakerStatus() {
    return {
      failureCount: 0,
      lastFailureTime: null,
      isOpen: false
    };
  }
}

// Export singleton instance
export const realGaanaService = new RealGaanaService();
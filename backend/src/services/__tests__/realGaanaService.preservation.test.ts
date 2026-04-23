/**
 * Preservation Property Tests for Real Gaana Service
 * 
 * IMPORTANT: Follow observation-first methodology
 * These tests capture the baseline behavior that must be preserved after fixes
 * 
 * These tests should PASS on unfixed code to establish the preservation baseline
 */

import axios from 'axios';
import { realGaanaService } from '../realGaanaService';

// Mock axios for controlled testing
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Real Gaana Service - Preservation Property Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset console.log and console.error mocks
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('2.1 Successful Gaana extraction preservation test', () => {
    it('should preserve successful streaming URL extraction with correct metadata', async () => {
      // Mock successful Gaana page with valid song data
      const htmlWithValidSongData = `
        <html>
          <head><title>Gaana - Tum Hi Ho</title></head>
          <body>
            <script>
              var songData = > {
                "title": "Tum Hi Ho",
                "artist": "Arijit Singh",
                "albumtitle": "Aashiqui 2",
                "albumartwork_large": "https://example.com/album175x175.jpg",
                "language": "Hindi",
                "share_url": "/song/tum-hi-ho",
                "duration": 262,
                "release_date": "2013",
                "path": {
                  "high": [{
                    "message": "encrypted_streaming_url_base64",
                    "bitRate": "320"
                  }]
                }
              } <;
            </script>
          </body>
        </html>
      `;

      mockedAxios.get.mockResolvedValue({
        data: htmlWithValidSongData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });

      // Mock the decryption to return a valid streaming URL
      const originalDecryptLink = (realGaanaService as any).decryptLink;
      (realGaanaService as any).decryptLink = jest.fn().mockReturnValue(
        'https://gaana-streaming.com/song/tum-hi-ho.m3u8'
      );

      const gaanaUrl = 'https://gaana.com/song/tum-hi-ho';
      const result = await realGaanaService.fetchStreamingUrl(gaanaUrl);

      // PRESERVATION: Successful extractions should continue to work exactly as before
      expect(result).toEqual({
        streamingUrl: 'https://gaana-streaming.com/song/tum-hi-ho.m3u8',
        expiresIn: 3600,
        format: 'm3u8',
        bitrate: 320,
        title: 'Tum Hi Ho',
        artist: 'Arijit Singh',
        duration: 262 // 4min 22sec = 262 seconds
      });

      // Verify axios was called correctly
      expect(mockedAxios.get).toHaveBeenCalledWith(
        gaanaUrl,
        expect.objectContaining({
          headers: expect.objectContaining({
            'User-Agent': expect.stringContaining('Mozilla')
          }),
          timeout: 15000
        })
      );

      // Restore original method
      (realGaanaService as any).decryptLink = originalDecryptLink;
    });

    it('should preserve metadata extraction and formatting', async () => {
      // Test with different song data to verify metadata handling
      const htmlWithDifferentSong = `
        <html>
          <body>
            <script>
              var data = > {
                "title": "Kesariya",
                "artist": "Arijit Singh#Featured",
                "albumtitle": "Brahmastra",
                "albumartwork_large": "https://example.com/kesariya175x175.jpg",
                "language": "Hindi",
                "share_url": "/song/kesariya-brahmastra",
                "duration": 268,
                "release_date": "2022",
                "path": {
                  "medium": [{
                    "message": "encrypted_medium_quality_url",
                    "bitRate": "128"
                  }]
                }
              } <;
            </script>
          </body>
        </html>
      `;

      mockedAxios.get.mockResolvedValue({
        data: htmlWithDifferentSong,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });

      // Mock decryption
      const originalDecryptLink = (realGaanaService as any).decryptLink;
      (realGaanaService as any).decryptLink = jest.fn().mockReturnValue(
        'https://gaana-streaming.com/song/kesariya.m3u8'
      );

      const result = await realGaanaService.fetchStreamingUrl('https://gaana.com/song/kesariya');

      // PRESERVATION: Metadata formatting should work correctly
      expect(result.title).toBe('Kesariya');
      expect(result.artist).toBe('Arijit Singh'); // Should remove #Featured part
      expect(result.bitrate).toBe(128);
      expect(result.duration).toBe(268);
      expect(result.format).toBe('m3u8');
      expect(result.expiresIn).toBe(3600);

      // Restore original method
      (realGaanaService as any).decryptLink = originalDecryptLink;
    });

    it('should preserve priority handling for different quality paths', async () => {
      // Test priority: high > medium > normal > auto
      const htmlWithMultipleQualities = `
        <html>
          <body>
            <script>
              var data = > {
                "title": "Test Song",
                "artist": "Test Artist",
                "albumtitle": "Test Album",
                "path": {
                  "auto": [{"message": "auto_quality", "bitRate": "64"}],
                  "normal": [{"message": "normal_quality", "bitRate": "96"}],
                  "medium": [{"message": "medium_quality", "bitRate": "128"}],
                  "high": [{"message": "high_quality", "bitRate": "320"}]
                }
              } <;
            </script>
          </body>
        </html>
      `;

      mockedAxios.get.mockResolvedValue({
        data: htmlWithMultipleQualities,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });

      // Mock decryption to return different URLs based on input
      const originalDecryptLink = (realGaanaService as any).decryptLink;
      (realGaanaService as any).decryptLink = jest.fn().mockImplementation((encrypted) => {
        if (encrypted === 'high_quality') return 'https://high-quality.m3u8';
        if (encrypted === 'medium_quality') return 'https://medium-quality.m3u8';
        if (encrypted === 'normal_quality') return 'https://normal-quality.m3u8';
        if (encrypted === 'auto_quality') return 'https://auto-quality.m3u8';
        return 'https://default.m3u8';
      });

      const result = await realGaanaService.fetchStreamingUrl('https://gaana.com/song/test');

      // PRESERVATION: Should prioritize high quality (320 bitrate)
      expect(result.bitrate).toBe(320);
      expect(result.streamingUrl).toBe('https://high-quality.m3u8');
      expect((realGaanaService as any).decryptLink).toHaveBeenCalledWith('high_quality');

      // Restore original method
      (realGaanaService as any).decryptLink = originalDecryptLink;
    });
  });
});
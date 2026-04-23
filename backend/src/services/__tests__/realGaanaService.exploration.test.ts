/**
 * Bug Condition Exploration Tests for Real Gaana Service
 * 
 * CRITICAL: These tests MUST FAIL on unfixed code - failure confirms the bugs exist
 * DO NOT attempt to fix the tests or the code when they fail
 * 
 * These tests encode the expected behavior and will validate fixes when they pass after implementation
 */

import axios from 'axios';
import { realGaanaService } from '../realGaanaService';

// Mock axios for controlled testing
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Real Gaana Service - Bug Condition Exploration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset console.log and console.error mocks
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('1.1 Audio fallback exploration test', () => {
    it('should throw error when Gaana extraction fails (EXPECTED TO FAIL on unfixed code)', async () => {
      // Mock Gaana page to return HTML without song data
      const htmlWithoutSongData = `
        <html>
          <head><title>Gaana - Song Not Found</title></head>
          <body>
            <div>Song not available</div>
            <script>
              // No song data JSON here
              var config = {"site": "gaana"};
            </script>
          </body>
        </html>
      `;

      mockedAxios.get.mockResolvedValue({
        data: htmlWithoutSongData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });

      const gaanaUrl = 'https://gaana.com/song/test-song';

      // EXPECTED BEHAVIOR: Function should throw error with message containing "Failed to extract streaming URL"
      // ACTUAL BEHAVIOR ON UNFIXED CODE: Function returns sample audio URL instead of throwing error
      await expect(realGaanaService.fetchStreamingUrl(gaanaUrl)).rejects.toThrow();

      // Verify that axios was called with the correct URL
      expect(mockedAxios.get).toHaveBeenCalledWith(
        gaanaUrl,
        expect.objectContaining({
          headers: expect.objectContaining({
            'User-Agent': expect.stringContaining('Mozilla')
          }),
          timeout: 15000
        })
      );
    });

    it('should throw error when Gaana page returns network error (EXPECTED TO FAIL on unfixed code)', async () => {
      // Mock network error
      mockedAxios.get.mockRejectedValue(new Error('Network Error: ENOTFOUND'));

      const gaanaUrl = 'https://gaana.com/song/network-error-test';

      // EXPECTED BEHAVIOR: Function should throw error
      // ACTUAL BEHAVIOR ON UNFIXED CODE: Function returns sample audio URL instead of throwing error
      await expect(realGaanaService.fetchStreamingUrl(gaanaUrl)).rejects.toThrow();

      expect(mockedAxios.get).toHaveBeenCalledWith(
        gaanaUrl,
        expect.objectContaining({
          timeout: 15000
        })
      );
    });
  });

  describe('1.2 Zero songs exploration test', () => {
    it('should throw error when extraction returns zero songs (EXPECTED TO FAIL on unfixed code)', async () => {
      // Mock Gaana page with HTML that has JSON but no valid song data
      const htmlWithInvalidSongData = `
        <html>
          <head><title>Gaana</title></head>
          <body>
            <script>
              // JSON that matches regex but doesn't contain valid song path data
              var data = > {"config": "value", "metadata": "info"} <;
              var other = > {"title": "Song", "artist": "Artist"} <; // Missing path data
            </script>
          </body>
        </html>
      `;

      mockedAxios.get.mockResolvedValue({
        data: htmlWithInvalidSongData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {}
      });

      const gaanaUrl = 'https://gaana.com/song/invalid-song-data';

      // EXPECTED BEHAVIOR: Function should throw error or return 503 status
      // ACTUAL BEHAVIOR ON UNFIXED CODE: Function returns sample audio URL
      await expect(realGaanaService.fetchStreamingUrl(gaanaUrl)).rejects.toThrow();

      expect(mockedAxios.get).toHaveBeenCalledWith(gaanaUrl, expect.any(Object));
    });
  });
});
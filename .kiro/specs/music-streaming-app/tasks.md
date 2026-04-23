# Implementation Plan: Music Streaming Application

## Overview

This implementation plan breaks down the music streaming application into discrete, sequential coding tasks. The system integrates Flutter mobile frontend with Node.js/Express backend, Insoforge PostgreSQL database, GaanaAPI for audio streaming, and Firebase Storage for artist images. Each task builds incrementally, ensuring core functionality is validated early through code.

## Tasks

- [x] 1. Set up backend project structure and dependencies
  - Create Node.js/Express project with TypeScript configuration
  - Install dependencies: express, pg (PostgreSQL client), firebase-admin, axios, dotenv, cors, express-rate-limit
  - Install dev dependencies: @types/node, @types/express, typescript, ts-node, nodemon
  - Create directory structure: src/routes, src/services, src/models, src/middleware, src/config
  - Configure TypeScript with tsconfig.json
  - Create .env.example file with required environment variables
  - _Requirements: 10.1, 10.2, 11.1_

- [x] 2. Configure database connection and Firebase initialization
  - [x] 2.1 Create Insoforge PostgreSQL connection module
    - Implement connection pool using pg library with Insoforge API key
    - Add connection error handling and retry logic with exponential backoff
    - Export query function for parameterized queries
    - _Requirements: 10.1, 9.4, 12.3_
  
  - [x] 2.2 Create Firebase Admin SDK initialization module
    - Initialize Firebase Admin SDK with service account credentials from environment variables
    - Configure Firebase Storage bucket reference
    - Add initialization error handling to prevent server startup on failure
    - _Requirements: 10.2, 9.5, 12.1_
  
  - [ ]* 2.3 Write unit tests for database connection module
    - Test connection pool initialization with valid credentials
    - Test error handling for invalid credentials
    - Test parameterized query execution
    - _Requirements: 9.4, 12.3_

- [x] 3. Create database schema and populate initial data
  - [x] 3.1 Create SQL migration script for tables
    - Write CREATE TABLE statements for artists and songs tables
    - Add indexes on artists.name, songs.artist_id, songs.language
    - Add foreign key constraint with CASCADE delete
    - Add UNIQUE constraint on artists.name
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 3.2 Create SQL script to populate artists data
    - Insert 10 artists: Kishore Kumar, Arijit Singh, Shreya Ghoshal, Sonu Nigam, Sanam Band, Atif Aslam, KK, Sunidhi Chauhan, Mohammed Rafi, Lata Mangeshkar
    - Set image_path values in format "artists/{artist-name}.jpg"
    - _Requirements: 8.1, 8.4_
  
  - [x] 3.3 Create SQL script to populate songs data
    - Insert 15 songs for each of the 10 artists (150 total songs)
    - Include title, artist_id, gaana_url, duration, and language fields
    - Use realistic Gaana URLs in format "https://gaana.com/song/{song-slug}"
    - _Requirements: 8.2, 8.4_

- [x] 4. Implement GaanaAPI integration service
  - [x] 4.1 Create GaanaAPI service module
    - Implement function to fetch streaming URL from Gaana song URL
    - Add API key authentication in request headers
    - Set 10-second timeout for requests
    - Implement retry logic: 3 attempts with exponential backoff (1s, 2s, 4s)
    - Add circuit breaker: after 5 consecutive failures, return cached error for 1 minute
    - _Requirements: 4.3, 9.1, 9.2_
  
  - [ ]* 4.2 Write unit tests for GaanaAPI service
    - Test successful streaming URL fetch with mocked API response
    - Test timeout handling after 10 seconds
    - Test retry logic with simulated failures
    - Test circuit breaker activation after 5 failures
    - _Requirements: 4.3, 9.1_

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Firebase Storage signed URL generation
  - [x] 6.1 Create Firebase service module for signed URLs
    - Implement function to generate signed URLs for artist images
    - Set expiration time to exactly 5 minutes (300 seconds)
    - Add error handling for invalid image paths
    - _Requirements: 3.1, 3.4, 4.4, 12.4_
  
  - [ ]* 6.2 Write unit tests for Firebase service
    - Test signed URL generation with valid image path
    - Test expiration time is set to 300 seconds
    - Test error handling for non-existent image path
    - Mock Firebase Admin SDK responses
    - _Requirements: 3.4, 4.4, 12.4_

- [x] 7. Implement backend API endpoints
  - [x] 7.1 Create GET /artists endpoint
    - Query PostgreSQL for all artists (id, name, image_path)
    - Generate Firebase signed URL for each artist's image_path
    - Return JSON array with id, name, and imageUrl (signed URL)
    - Add error handling: 500 for database errors, 500 for Firebase errors
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 7.1, 7.6_
  
  - [x] 7.2 Create GET /songs/:artistId endpoint
    - Validate artistId is a positive integer (return 400 if invalid)
    - Query PostgreSQL for songs matching artist_id
    - Return JSON array with id, title, artistId, duration, language
    - Return empty array if no songs found (200 status)
    - Add error handling: 400 for invalid ID, 500 for database errors
    - _Requirements: 2.1, 2.2, 2.3, 2.5, 7.2, 7.4, 7.6_
  
  - [x] 7.3 Create GET /play/:songId endpoint
    - Validate songId is a positive integer (return 400 if invalid)
    - Query PostgreSQL for song details (gaana_url, title, duration)
    - Return 404 if song not found
    - Call GaanaAPI service to fetch streaming URL
    - Return JSON with streamingUrl, title, duration, expiresIn
    - Add error handling: 400 for invalid ID, 404 for not found, 503 for GaanaAPI errors
    - _Requirements: 4.1, 4.2, 4.3, 4.5, 4.6, 4.7, 7.3, 7.5, 7.6_
  
  - [ ]* 7.4 Write integration tests for API endpoints
    - Test GET /artists returns 200 with array of 10 artists
    - Test GET /songs/:artistId returns songs for valid artist
    - Test GET /songs/999 returns empty array for non-existent artist
    - Test GET /play/:songId returns streaming URL for valid song
    - Test GET /play/abc returns 400 for non-numeric ID
    - Test GET /play/999 returns 404 for non-existent song
    - Use mocked database and GaanaAPI responses
    - _Requirements: 1.1, 2.1, 4.1, 7.1, 7.2, 7.3_

- [x] 8. Implement error handling middleware and logging
  - [x] 8.1 Create centralized error handling middleware
    - Implement Express error handler middleware
    - Log errors with timestamp, method, path, error message, and stack trace
    - Return standardized JSON error response with code, message, and statusCode
    - Map common errors to appropriate HTTP status codes
    - _Requirements: 9.1, 9.2, 11.3_
  
  - [x] 8.2 Add input validation middleware
    - Create middleware to validate artistId and songId are positive integers
    - Sanitize inputs to prevent SQL injection
    - Return 400 with descriptive error message for invalid inputs
    - _Requirements: 7.4, 7.5, 12.2, 12.3_
  
  - [x] 8.3 Add rate limiting middleware
    - Implement rate limiting: 100 requests per minute per IP
    - Use express-rate-limit middleware
    - Return 429 status code when limit exceeded
    - _Requirements: 12.2_

- [x] 9. Configure CORS and security settings
  - Configure CORS to allow Flutter app origin (localhost in development)
  - Add helmet middleware for security headers
  - Ensure Firebase credentials and API keys are never exposed in responses
  - _Requirements: 12.1, 12.2_

- [x] 10. Checkpoint - Ensure backend tests pass and server runs
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Set up Flutter project structure and dependencies
  - Create Flutter project with appropriate package name
  - Add dependencies: http, just_audio, provider (or bloc for state management), cached_network_image
  - Create directory structure: lib/models, lib/services, lib/screens, lib/widgets, lib/config
  - Configure environment variables for API base URL
  - _Requirements: 10.6, 11.2_

- [ ] 12. Create Flutter data models
  - [ ] 12.1 Create Artist model class
    - Define Artist class with id, name, imageUrl fields
    - Implement fromJson factory constructor for JSON deserialization
    - _Requirements: 1.3, 11.2_
  
  - [ ] 12.2 Create Song model class
    - Define Song class with id, title, artistId, duration, language fields
    - Implement fromJson factory constructor
    - Add formattedDuration getter to format seconds as "MM:SS"
    - _Requirements: 2.3, 11.2_
  
  - [ ] 12.3 Create StreamingResponse model class
    - Define StreamingResponse class with streamingUrl, title, duration, expiresIn fields
    - Implement fromJson factory constructor
    - _Requirements: 4.5, 11.2_

- [ ] 13. Implement Flutter API service
  - [ ] 13.1 Create ApiService class for backend communication
    - Implement HTTP client with base URL from environment config
    - Set request timeout to 30 seconds
    - Add error handling and retry logic (2 retries with 2-second delay)
    - _Requirements: 10.6, 11.2_
  
  - [ ] 13.2 Implement getArtists() method
    - Make GET request to /artists endpoint
    - Parse JSON response into List<Artist>
    - Handle network errors and return descriptive error messages
    - _Requirements: 1.1, 9.3_
  
  - [ ] 13.3 Implement getSongs(int artistId) method
    - Make GET request to /songs/:artistId endpoint
    - Parse JSON response into List<Song>
    - Handle 404 and network errors
    - _Requirements: 2.1, 9.3_
  
  - [ ] 13.4 Implement getStreamingUrl(int songId) method
    - Make GET request to /play/:songId endpoint
    - Parse JSON response into StreamingResponse
    - Handle 404, 503, and network errors
    - _Requirements: 4.1, 9.3_
  
  - [ ]* 13.5 Write unit tests for ApiService
    - Test getArtists() with mocked 200 response
    - Test getSongs() with mocked 404 response
    - Test getStreamingUrl() with mocked 503 response
    - Test retry logic with simulated network failures
    - _Requirements: 1.1, 2.1, 4.1_

- [ ] 14. Implement ArtistListScreen UI
  - [ ] 14.1 Create ArtistListScreen widget
    - Create stateful widget with loading, error, and data states
    - Call ApiService.getArtists() on screen initialization
    - Display loading indicator while fetching data
    - Display error message with retry button on failure
    - _Requirements: 1.1, 9.3, 11.2, 11.4_
  
  - [ ] 14.2 Create artist grid/list layout
    - Display exactly 10 artists in a scrollable grid or list
    - Show artist name and image for each artist
    - Use cached_network_image for image loading with placeholder
    - Add tap handler to navigate to SongListScreen
    - _Requirements: 1.4, 2.1, 11.2_
  
  - [ ]* 14.3 Write widget tests for ArtistListScreen
    - Test loading state displays progress indicator
    - Test error state displays error message and retry button
    - Test data state displays 10 artist cards
    - Test tapping artist navigates to SongListScreen
    - _Requirements: 1.1, 1.4, 9.3_

- [ ] 15. Implement SongListScreen UI
  - [ ] 15.1 Create SongListScreen widget
    - Create stateful widget accepting Artist parameter
    - Call ApiService.getSongs(artistId) on screen initialization
    - Display loading, error, and data states
    - Show "No songs available" message when song list is empty
    - _Requirements: 2.1, 2.5, 9.3, 11.2_
  
  - [ ] 15.2 Create song list layout
    - Display up to 15 songs in a scrollable list
    - Show song title, formatted duration, and language for each song
    - Add tap handler to trigger audio playback
    - _Requirements: 2.4, 11.2_
  
  - [ ]* 15.3 Write widget tests for SongListScreen
    - Test loading state displays progress indicator
    - Test error state displays error message
    - Test empty state displays "No songs available"
    - Test data state displays song list with metadata
    - _Requirements: 2.1, 2.4, 2.5_

- [ ] 16. Checkpoint - Ensure Flutter UI tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 17. Implement AudioPlayerWidget
  - [ ] 17.1 Create AudioPlayerWidget with just_audio integration
    - Create stateful widget for audio player controls
    - Initialize just_audio AudioPlayer instance
    - Implement state management for currentSong, playerState, position, duration
    - Add dispose method to release audio player resources
    - _Requirements: 5.1, 11.2, 11.4_
  
  - [ ] 17.2 Implement play functionality
    - Call ApiService.getStreamingUrl(songId) when song is selected
    - Load streaming URL into AudioPlayer
    - Start playback and update playerState to playing
    - Handle streaming URL expiration errors gracefully
    - _Requirements: 5.1, 5.2, 5.5_
  
  - [ ] 17.3 Implement pause and stop controls
    - Add pause button handler to pause playback at current position
    - Add stop button handler to stop playback and reset to beginning
    - Update playerState accordingly
    - _Requirements: 5.3, 5.4_
  
  - [ ] 17.4 Create player UI controls
    - Display play, pause, and stop buttons
    - Show current song title and duration
    - Display playback progress bar with current position
    - Update UI based on playerState
    - _Requirements: 5.6, 11.2_
  
  - [ ]* 17.5 Write widget tests for AudioPlayerWidget
    - Test play button loads streaming URL and starts playback
    - Test pause button pauses at current position
    - Test stop button resets playback to beginning
    - Test UI updates based on playerState changes
    - Mock ApiService and AudioPlayer
    - _Requirements: 5.2, 5.3, 5.4, 5.6_

- [ ] 18. Integrate AudioPlayerWidget into app navigation
  - Add AudioPlayerWidget to bottom of SongListScreen or as persistent bottom sheet
  - Pass selected song to AudioPlayerWidget when user taps a song
  - Ensure player persists across screen navigation (optional: use provider/bloc)
  - _Requirements: 5.1, 11.2, 11.4_

- [ ] 19. Implement error handling and user feedback in Flutter
  - [ ] 19.1 Add error display widgets
    - Create reusable error message widget with retry button
    - Display network errors: "Unable to connect. Please check your internet connection."
    - Display server errors: "Something went wrong. Please try again later."
    - Display not found errors: "Content not available."
    - Display playback errors: "Unable to play this song. Please try another."
    - _Requirements: 9.3, 11.2_
  
  - [ ] 19.2 Implement automatic URL refresh for expired streaming URLs
    - Detect streaming URL expiration during playback
    - Automatically request new streaming URL from backend
    - Resume playback from current position with new URL
    - _Requirements: 5.5_

- [ ] 20. Add logging and error tracking
  - Integrate Flutter logging package for structured logs
  - Log all API errors with timestamp and request details
  - Add optional Sentry or Firebase Crashlytics integration for production error tracking
  - _Requirements: 9.1, 11.5_

- [ ] 21. Final integration and testing
  - [ ] 21.1 Upload artist images to Firebase Storage
    - Upload 10 artist images (JPEG/PNG, 500x500px recommended)
    - Verify images are stored in "artists/" directory with correct filenames
    - Verify Firebase Storage rules enforce private access
    - _Requirements: 3.1, 3.2, 3.3_
  
  - [ ] 21.2 Run database migration scripts
    - Execute SQL scripts to create tables on Insoforge PostgreSQL
    - Execute SQL scripts to populate artists and songs data
    - Verify foreign key constraints and indexes are created
    - _Requirements: 6.1, 6.2, 6.3, 8.1, 8.2_
  
  - [ ]* 21.3 Write end-to-end integration tests
    - Test complete user flow: Launch app → Select artist → Select song → Play audio
    - Test error recovery: Network failure → Retry → Success
    - Test signed URL expiration and automatic refresh
    - Use staging backend environment
    - _Requirements: 1.1, 2.1, 4.1, 5.1_

- [ ] 22. Final checkpoint - Ensure all tests pass and app runs end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 23. Create deployment documentation
  - Document backend deployment steps (environment variables, database setup)
  - Document Flutter build and release process for Android/iOS
  - Document Firebase Storage setup and image upload process
  - Document GaanaAPI integration and API key configuration
  - Create README with setup instructions and architecture overview
  - _Requirements: 10.3, 10.4, 10.5_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property-based testing is not applicable to this feature (integration-heavy system)
- Unit tests validate specific scenarios and edge cases with mocked dependencies
- Integration tests validate end-to-end flows with real or staging services
- All database queries use parameterized statements to prevent SQL injection
- Signed URLs expire after 5 minutes for artist images; streaming URLs managed by GaanaAPI
- Backend acts as orchestration layer between Flutter, PostgreSQL, GaanaAPI, and Firebase

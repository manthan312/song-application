# Design Document: Music Streaming Application

## Overview

This document provides the technical design for a full-stack music streaming application that enables users to browse artists, view their songs, and stream audio content. The system architecture integrates multiple services:

- **Frontend**: Flutter mobile application with just_audio player
- **Backend**: Node.js/Express API server
- **Database**: Insoforge PostgreSQL for metadata storage
- **Audio Streaming**: GaanaAPI for dynamic streaming URL generation
- **Image Storage**: Firebase Storage for artist images with signed URLs

### Key Design Decisions

1. **Audio Streaming via GaanaAPI**: Instead of storing audio files, the system fetches streaming URLs dynamically from GaanaAPI, reducing storage costs and leveraging Gaana's CDN infrastructure
2. **Hybrid Storage Strategy**: Artist images stored in Firebase Storage (small, static assets) while audio streaming handled by GaanaAPI (large, bandwidth-intensive)
3. **Signed URLs for Images**: Artist images use Firebase signed URLs with time-limited access for security
4. **Metadata-Driven Architecture**: PostgreSQL stores song metadata including Gaana URLs, enabling flexible content management
5. **Stateless Backend**: Backend acts as an orchestration layer between Flutter, PostgreSQL, GaanaAPI, and Firebase

## Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Flutter[Flutter Mobile App<br/>just_audio player]
    end
    
    subgraph "Backend Layer"
        API[Node.js/Express API<br/>Port 3000]
    end
    
    subgraph "Data Layer"
        DB[(Insoforge PostgreSQL<br/>artists & songs metadata)]
    end
    
    subgraph "External Services"
        Gaana[GaanaAPI<br/>Audio Streaming URLs]
        Firebase[Firebase Storage<br/>Artist Images]
    end
    
    Flutter -->|1. GET /artists| API
    Flutter -->|2. GET /songs/:artistId| API
    Flutter -->|3. GET /play/:songId| API
    Flutter -->|4. GET /image/:artistId| API
    
    API -->|Query artists/songs| DB
    API -->|Fetch streaming URL| Gaana
    API -->|Generate signed URL| Firebase
    
    Flutter -.->|5. Stream audio| Gaana
    Flutter -.->|6. Load image| Firebase
    
    style Flutter fill:#e1f5ff
    style API fill:#fff4e1
    style DB fill:#e8f5e9
    style Gaana fill:#fce4ec
    style Firebase fill:#f3e5f5
```

### Audio Playback Flow

```mermaid
sequenceDiagram
    participant User
    participant Flutter
    participant Backend
    participant PostgreSQL
    participant GaanaAPI
    participant AudioPlayer

    User->>Flutter: Tap song
    Flutter->>Backend: GET /play/:songId
    Backend->>PostgreSQL: SELECT gaana_url FROM songs WHERE id=?
    PostgreSQL-->>Backend: gaana_url
    Backend->>GaanaAPI: Request streaming link for gaana_url
    GaanaAPI-->>Backend: streaming_url (CDN link)
    Backend-->>Flutter: {streamingUrl, duration, title}
    Flutter->>AudioPlayer: Load streaming_url
    AudioPlayer->>GaanaAPI: Stream audio data
    GaanaAPI-->>AudioPlayer: Audio chunks
    AudioPlayer-->>User: Playback
```

### Image Loading Flow

```mermaid
sequenceDiagram
    participant Flutter
    participant Backend
    participant PostgreSQL
    participant Firebase

    Flutter->>Backend: GET /image/:artistId
    Backend->>PostgreSQL: SELECT image_path FROM artists WHERE id=?
    PostgreSQL-->>Backend: image_path (e.g., "artists/kishore-kumar.jpg")
    Backend->>Firebase: Generate signed URL for image_path (5 min expiry)
    Firebase-->>Backend: signed_url
    Backend-->>Flutter: {imageUrl: signed_url}
    Flutter->>Firebase: Load image from signed_url
    Firebase-->>Flutter: Image data
```

## Components and Interfaces

### Backend API Endpoints

#### 1. GET /artists

**Purpose**: Retrieve all artists with their image URLs

**Request**: None

**Response**:
```json
{
  "artists": [
    {
      "id": 1,
      "name": "Kishore Kumar",
      "imageUrl": "https://firebasestorage.googleapis.com/..."
    }
  ]
}
```

**Logic**:
1. Query PostgreSQL: `SELECT id, name, image_path FROM artists`
2. For each artist, generate Firebase signed URL from image_path (5 min expiry)
3. Return array with id, name, and signed imageUrl

**Error Handling**:
- Database error: 500 with message "Failed to fetch artists"
- Firebase error: 500 with message "Failed to generate image URLs"

---

#### 2. GET /songs/:artistId

**Purpose**: Retrieve all songs for a specific artist

**Request Parameters**:
- `artistId` (path parameter): Integer artist ID

**Response**:
```json
{
  "songs": [
    {
      "id": 1,
      "title": "Roop Tera Mastana",
      "artistId": 1,
      "duration": 245,
      "language": "Hindi"
    }
  ]
}
```

**Logic**:
1. Validate artistId is a positive integer
2. Query PostgreSQL: `SELECT id, title, artist_id, duration, language FROM songs WHERE artist_id = $1`
3. Return array of song metadata (no URLs yet)

**Error Handling**:
- Invalid artistId format: 400 with message "Invalid artist ID"
- Database error: 500 with message "Failed to fetch songs"
- No songs found: 200 with empty array

---

#### 3. GET /play/:songId

**Purpose**: Get streaming URL for a specific song

**Request Parameters**:
- `songId` (path parameter): Integer song ID

**Response**:
```json
{
  "streamingUrl": "https://gaana-cdn.com/stream/xyz123...",
  "title": "Roop Tera Mastana",
  "duration": 245,
  "expiresIn": 3600
}
```

**Logic**:
1. Validate songId is a positive integer
2. Query PostgreSQL: `SELECT gaana_url, title, duration FROM songs WHERE id = $1`
3. If not found, return 404
4. Call GaanaAPI with gaana_url to fetch streaming link
5. Return streaming URL with metadata

**Error Handling**:
- Invalid songId format: 400 with message "Invalid song ID"
- Song not found: 404 with message "Song not found"
- Database error: 500 with message "Failed to fetch song"
- GaanaAPI error: 503 with message "Streaming service unavailable"

---

#### 4. GET /image/:artistId

**Purpose**: Get signed URL for artist image (alternative to embedding in /artists)

**Request Parameters**:
- `artistId` (path parameter): Integer artist ID

**Response**:
```json
{
  "imageUrl": "https://firebasestorage.googleapis.com/...",
  "expiresIn": 300
}
```

**Logic**:
1. Validate artistId is a positive integer
2. Query PostgreSQL: `SELECT image_path FROM artists WHERE id = $1`
3. Generate Firebase signed URL (5 min expiry)
4. Return signed URL

**Error Handling**:
- Invalid artistId: 400 with message "Invalid artist ID"
- Artist not found: 404 with message "Artist not found"
- Firebase error: 500 with message "Failed to generate image URL"

### Flutter Application Components

#### 1. ArtistListScreen

**Responsibilities**:
- Display grid/list of 10 artists
- Load artist images from signed URLs
- Handle artist selection

**State Management**:
- `List<Artist> artists`
- `bool isLoading`
- `String? errorMessage`

**API Integration**:
- Call `GET /artists` on screen load
- Cache images in memory for session

---

#### 2. SongListScreen

**Responsibilities**:
- Display list of songs for selected artist
- Show song metadata (title, duration, language)
- Handle song selection for playback

**State Management**:
- `List<Song> songs`
- `Artist selectedArtist`
- `bool isLoading`
- `String? errorMessage`

**API Integration**:
- Call `GET /songs/:artistId` when artist selected

---

#### 3. AudioPlayerWidget

**Responsibilities**:
- Control audio playback (play, pause, stop)
- Display playback progress
- Handle streaming URL loading

**State Management**:
- `Song? currentSong`
- `PlayerState playerState` (playing, paused, stopped)
- `Duration position`
- `Duration duration`

**API Integration**:
- Call `GET /play/:songId` when song selected
- Load streaming URL into just_audio player

---

#### 4. ApiService

**Responsibilities**:
- Centralized HTTP client for backend communication
- Error handling and retry logic
- Request/response serialization

**Methods**:
- `Future<List<Artist>> getArtists()`
- `Future<List<Song>> getSongs(int artistId)`
- `Future<StreamingResponse> getStreamingUrl(int songId)`

### GaanaAPI Integration

#### API Specification

**Endpoint**: `https://api.gaana.com/v1/stream` (hypothetical - adjust based on actual API)

**Request**:
```http
GET /v1/stream?url={gaana_song_url}
Headers:
  Authorization: Bearer {api_key}
  Content-Type: application/json
```

**Response**:
```json
{
  "streamingUrl": "https://gaana-cdn.com/stream/xyz123...",
  "expiresIn": 3600,
  "format": "mp3",
  "bitrate": 320
}
```

**Integration Points**:
1. Backend stores Gaana song URLs in PostgreSQL (e.g., "https://gaana.com/song/roop-tera-mastana")
2. When user requests playback, backend calls GaanaAPI with stored URL
3. GaanaAPI returns CDN streaming link valid for ~1 hour
4. Backend forwards streaming URL to Flutter
5. Flutter plays audio directly from Gaana CDN

**Error Handling**:
- Invalid Gaana URL: Log error, return 400 to client
- API rate limit: Implement exponential backoff, return 429
- Network timeout: Retry up to 3 times, return 503
- Invalid API key: Log critical error, return 503

### Firebase Storage Structure

```
firebase-storage-bucket/
└── artists/
    ├── kishore-kumar.jpg
    ├── arijit-singh.jpg
    ├── shreya-ghoshal.jpg
    ├── sonu-nigam.jpg
    ├── sanam-band.jpg
    ├── atif-aslam.jpg
    ├── kk.jpg
    ├── sunidhi-chauhan.jpg
    ├── mohammed-rafi.jpg
    └── lata-mangeshkar.jpg
```

**Storage Rules**:
- All files private by default
- Access only via signed URLs generated by Firebase Admin SDK
- Signed URLs expire after 5 minutes
- Backend has exclusive access via service account

**Image Requirements**:
- Format: JPEG or PNG
- Recommended size: 500x500px
- Max file size: 2MB per image

## Data Models

### Database Schema

#### artists Table

```sql
CREATE TABLE artists (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    image_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_artists_name ON artists(name);
```

**Columns**:
- `id`: Auto-incrementing primary key
- `name`: Artist name (unique constraint)
- `image_path`: Firebase Storage path (e.g., "artists/kishore-kumar.jpg")
- `created_at`: Record creation timestamp

---

#### songs Table

```sql
CREATE TABLE songs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    artist_id INTEGER NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    gaana_url VARCHAR(1000) NOT NULL,
    duration INTEGER NOT NULL,
    language VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_songs_artist_id ON songs(artist_id);
CREATE INDEX idx_songs_language ON songs(language);
```

**Columns**:
- `id`: Auto-incrementing primary key
- `title`: Song title
- `artist_id`: Foreign key to artists table (cascade delete)
- `gaana_url`: Full Gaana song URL (e.g., "https://gaana.com/song/roop-tera-mastana")
- `duration`: Song duration in seconds
- `language`: Song language (Hindi, English, etc.)
- `created_at`: Record creation timestamp

### Flutter Data Models

#### Artist Model

```dart
class Artist {
  final int id;
  final String name;
  final String imageUrl;

  Artist({
    required this.id,
    required this.name,
    required this.imageUrl,
  });

  factory Artist.fromJson(Map<String, dynamic> json) {
    return Artist(
      id: json['id'],
      name: json['name'],
      imageUrl: json['imageUrl'],
    );
  }
}
```

---

#### Song Model

```dart
class Song {
  final int id;
  final String title;
  final int artistId;
  final int duration;
  final String language;

  Song({
    required this.id,
    required this.title,
    required this.artistId,
    required this.duration,
    required this.language,
  });

  factory Song.fromJson(Map<String, dynamic> json) {
    return Song(
      id: json['id'],
      title: json['title'],
      artistId: json['artistId'],
      duration: json['duration'],
      language: json['language'],
    );
  }

  String get formattedDuration {
    final minutes = duration ~/ 60;
    final seconds = duration % 60;
    return '$minutes:${seconds.toString().padLeft(2, '0')}';
  }
}
```

---

#### StreamingResponse Model

```dart
class StreamingResponse {
  final String streamingUrl;
  final String title;
  final int duration;
  final int expiresIn;

  StreamingResponse({
    required this.streamingUrl,
    required this.title,
    required this.duration,
    required this.expiresIn,
  });

  factory StreamingResponse.fromJson(Map<String, dynamic> json) {
    return StreamingResponse(
      streamingUrl: json['streamingUrl'],
      title: json['title'],
      duration: json['duration'],
      expiresIn: json['expiresIn'],
    );
  }
}
```

## Error Handling

### Backend Error Strategy

#### Error Response Format

```json
{
  "error": {
    "code": "SONG_NOT_FOUND",
    "message": "The requested song does not exist",
    "statusCode": 404
  }
}
```

#### Error Categories

1. **Client Errors (4xx)**:
   - 400 Bad Request: Invalid input parameters
   - 404 Not Found: Resource doesn't exist
   - 429 Too Many Requests: Rate limit exceeded

2. **Server Errors (5xx)**:
   - 500 Internal Server Error: Database or Firebase errors
   - 503 Service Unavailable: GaanaAPI or external service failures

#### Error Handling Middleware

```javascript
// Centralized error handler
app.use((err, req, res, next) => {
  console.error({
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack
  });

  const statusCode = err.statusCode || 500;
  const errorCode = err.code || 'INTERNAL_ERROR';
  
  res.status(statusCode).json({
    error: {
      code: errorCode,
      message: err.message,
      statusCode
    }
  });
});
```

#### Database Connection Handling

- Use connection pooling with max 10 connections
- Implement automatic reconnection with exponential backoff
- Log all connection failures
- Return 503 if database unavailable after retries

#### GaanaAPI Error Handling

- Timeout: 10 seconds per request
- Retry logic: 3 attempts with exponential backoff (1s, 2s, 4s)
- Circuit breaker: After 5 consecutive failures, return cached error for 1 minute
- Fallback: Return 503 with message "Streaming service temporarily unavailable"

### Flutter Error Strategy

#### Error Display

- **Network Errors**: "Unable to connect. Please check your internet connection."
- **Server Errors**: "Something went wrong. Please try again later."
- **Not Found**: "Content not available."
- **Playback Errors**: "Unable to play this song. Please try another."

#### Error Recovery

1. **Automatic Retry**: Retry failed API calls up to 2 times with 2-second delay
2. **User-Initiated Retry**: Show "Retry" button for persistent errors
3. **Graceful Degradation**: Show cached data if available during network errors
4. **Playback Fallback**: If streaming URL expires during playback, automatically request new URL

#### Logging

- Log all API errors with timestamp and request details
- Use Flutter's logging package for structured logs
- In production, send critical errors to monitoring service (e.g., Sentry)

## Testing Strategy

### Property-Based Testing Applicability

**Assessment**: Property-based testing (PBT) is **NOT applicable** to this feature as the primary testing strategy.

**Rationale**:
- The system is primarily integration-heavy, orchestrating between external services (GaanaAPI, Firebase, PostgreSQL)
- Most functionality involves I/O operations, API calls, and database queries rather than pure algorithmic logic
- Acceptance criteria focus on service integration, CRUD operations, and UI behavior
- The backend acts as an orchestration layer with minimal data transformation logic

**Recommended Testing Approach**:
- **Unit tests** with mocks for specific scenarios and edge cases
- **Integration tests** for API endpoints and service interactions
- **Widget tests** for Flutter UI components
- **End-to-end tests** for critical user flows

### Backend Testing

#### Unit Tests

**Database Layer**:
- Test query functions with mock database responses
- Verify parameterized queries prevent SQL injection
- Test error handling for connection failures
- Example: Test that invalid artist ID returns empty result
- Example: Test that foreign key constraint prevents orphaned songs

**GaanaAPI Integration**:
- Mock GaanaAPI responses for success and error cases
- Test retry logic with simulated timeouts (3 retries with exponential backoff)
- Verify API key is included in requests
- Example: Test timeout after 10 seconds
- Example: Test circuit breaker after 5 consecutive failures

**Firebase Integration**:
- Mock Firebase Admin SDK for signed URL generation
- Test URL expiration time is set correctly (5 minutes = 300 seconds)
- Verify error handling for invalid paths
- Example: Test signed URL contains expected query parameters
- Example: Test error when image_path doesn't exist

**API Endpoints**:
- Test input validation (invalid IDs, missing parameters)
- Verify correct status codes for different scenarios
- Test JSON response structure matches specification
- Example: Test GET /artists returns 200 with array of 10 artists
- Example: Test GET /play/abc returns 400 for non-numeric ID
- Example: Test GET /play/999 returns 404 for non-existent song

**Input Validation**:
- Test artistId validation: positive integers only
- Test songId validation: positive integers only
- Example: Test -1 returns 400
- Example: Test 0 returns 400
- Example: Test "abc" returns 400
- Example: Test 1.5 returns 400

#### Integration Tests

- Test full request flow: Flutter → Backend → PostgreSQL → GaanaAPI
- Verify signed URLs are accessible and expire correctly
- Test database transactions and foreign key constraints
- Test concurrent requests don't cause race conditions
- Example: Test 10 simultaneous requests to GET /artists
- Example: Test deleting artist cascades to songs
- Example: Test signed URL works immediately after generation
- Example: Test signed URL fails after 6 minutes

### Flutter Testing

#### Widget Tests

- Test ArtistListScreen renders 10 artists correctly
- Test SongListScreen displays song metadata
- Test AudioPlayerWidget controls (play, pause, stop)
- Test error message display for different error types
- Example: Test artist card shows name and image
- Example: Test song list shows title and formatted duration
- Example: Test play button changes to pause when playing
- Example: Test error message appears when API call fails

#### Integration Tests

- Test navigation flow: Artist list → Song list → Playback
- Test API service calls with mock HTTP responses
- Test audio player loads and plays streaming URLs
- Test image loading with signed URLs
- Example: Test tapping artist navigates to song list
- Example: Test ApiService.getArtists() with mock 200 response
- Example: Test ApiService.getSongs() with mock 404 response
- Example: Test just_audio loads streaming URL successfully

#### End-to-End Tests

- Test complete user journey: Launch app → Select artist → Select song → Play audio
- Test error recovery: Network failure → Retry → Success
- Test URL expiration: Play song → Wait 5 minutes → Verify re-fetch
- Example: Test full flow with real backend (staging environment)
- Example: Test airplane mode shows appropriate error
- Example: Test retry button re-fetches data successfully

### Manual Testing Checklist

- [ ] Upload 10 artist images to Firebase Storage
- [ ] Populate database with 10 artists and 150 songs (15 per artist)
- [ ] Verify all Gaana URLs are valid and return streaming links
- [ ] Test playback on different network conditions (WiFi, 4G, 3G)
- [ ] Test signed URL expiration (wait 5 minutes, verify re-fetch)
- [ ] Test app behavior with airplane mode enabled
- [ ] Verify images load correctly for all artists
- [ ] Test rapid song switching (skip through multiple songs quickly)
- [ ] Test memory usage during extended playback
- [ ] Test battery consumption during streaming

### Test Coverage Goals

- **Backend**: 80% code coverage minimum
- **Flutter**: 70% code coverage minimum
- **Critical paths**: 100% coverage (authentication, playback, error handling)

### Testing Tools

**Backend**:
- Jest or Mocha for unit and integration tests
- Supertest for API endpoint testing
- Nock for mocking HTTP requests to GaanaAPI
- Mock Firebase Admin SDK for signed URL generation

**Flutter**:
- flutter_test for widget and unit tests
- mockito for mocking API services
- integration_test for end-to-end tests
- golden_toolkit for snapshot testing (optional)

## Security Considerations

### Authentication and Authorization

**Current Scope**: No user authentication (public access to all content)

**Future Considerations**:
- Implement JWT-based authentication for user accounts
- Add user-specific playlists and favorites
- Implement role-based access control (admin, user)

### API Security

1. **Input Validation**:
   - Validate all path parameters (artistId, songId) are positive integers
   - Sanitize inputs to prevent SQL injection
   - Use parameterized queries exclusively

2. **Rate Limiting**:
   - Implement rate limiting: 100 requests per minute per IP
   - Use express-rate-limit middleware
   - Return 429 status code when limit exceeded

3. **CORS Configuration**:
   - Configure CORS to allow only Flutter app origin
   - In development: Allow localhost
   - In production: Allow specific mobile app identifier

4. **Environment Variables**:
   - Store all credentials in environment variables
   - Never commit .env files to version control
   - Use different credentials for dev/staging/production

### Data Security

1. **Firebase Storage**:
   - All files private by default
   - Access only via signed URLs with 5-minute expiry
   - Service account credentials stored securely in backend

2. **Database Security**:
   - Use Insoforge API key for authentication
   - Store API key in environment variable
   - Use SSL/TLS for database connections
   - Implement least-privilege access (read-only for queries)

3. **GaanaAPI Security**:
   - Store API key securely in environment variables
   - Never expose API key in client-side code
   - Rotate API keys periodically
   - Monitor API usage for anomalies

### Signed URL Security

1. **Expiration**:
   - Artist images: 5 minutes
   - Streaming URLs: Managed by GaanaAPI (typically 1 hour)

2. **URL Handling**:
   - Never log full signed URLs (contains credentials)
   - Don't cache signed URLs beyond expiration time
   - Implement automatic re-fetch when URLs expire

3. **Transport Security**:
   - Use HTTPS for all API communication
   - Verify SSL certificates in production
   - Implement certificate pinning in Flutter app (optional)

## Configuration and Setup

### Required Credentials

**User Must Provide**:

1. **Insoforge API Key**: `ik_e08acf8403e2503165c42728f1cde127`
2. **Firebase Service Account JSON**: Already provided
3. **GaanaAPI Key**: (User must obtain from Gaana developer portal)
4. **150 Gaana Song URLs**: 10 artists × 15 songs each
5. **10 Artist Image Files**: JPEG/PNG format, 500x500px recommended

### Backend Environment Variables

Create `.env` file:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Insoforge PostgreSQL
INSOFORGE_API_KEY=ik_e08acf8403e2503165c42728f1cde127
INSOFORGE_DATABASE_URL=<provided_by_insoforge>

# Firebase Configuration
FIREBASE_PROJECT_ID=<from_service_account_json>
FIREBASE_PRIVATE_KEY=<from_service_account_json>
FIREBASE_CLIENT_EMAIL=<from_service_account_json>
FIREBASE_STORAGE_BUCKET=<your_bucket_name>

# GaanaAPI Configuration
GAANA_API_KEY=<user_provided>
GAANA_API_BASE_URL=https://api.gaana.com/v1

# Security
SIGNED_URL_EXPIRY_MINUTES=5
RATE_LIMIT_REQUESTS_PER_MINUTE=100
```

### Flutter Environment Configuration

Create `lib/config/environment.dart`:

```dart
class Environment {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:3000',
  );
  
  static const int requestTimeoutSeconds = 30;
  static const int maxRetryAttempts = 2;
}
```

### Database Initialization

**Step 1**: Create tables

```sql
-- Run this SQL script on Insoforge PostgreSQL

CREATE TABLE artists (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    image_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE songs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    artist_id INTEGER NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    gaana_url VARCHAR(1000) NOT NULL,
    duration INTEGER NOT NULL,
    language VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_artists_name ON artists(name);
CREATE INDEX idx_songs_artist_id ON songs(artist_id);
CREATE INDEX idx_songs_language ON songs(language);
```

**Step 2**: Populate artists

```sql
INSERT INTO artists (name, image_path) VALUES
('Kishore Kumar', 'artists/kishore-kumar.jpg'),
('Arijit Singh', 'artists/arijit-singh.jpg'),
('Shreya Ghoshal', 'artists/shreya-ghoshal.jpg'),
('Sonu Nigam', 'artists/sonu-nigam.jpg'),
('Sanam Band', 'artists/sanam-band.jpg'),
('Atif Aslam', 'artists/atif-aslam.jpg'),
('KK', 'artists/kk.jpg'),
('Sunidhi Chauhan', 'artists/sunidhi-chauhan.jpg'),
('Mohammed Rafi', 'artists/mohammed-rafi.jpg'),
('Lata Mangeshkar', 'artists/lata-mangeshkar.jpg');
```

**Step 3**: Populate songs (user must provide Gaana URLs)

```sql
-- Example for Kishore Kumar (repeat for all 10 artists with 15 songs each)
INSERT INTO songs (title, artist_id, gaana_url, duration, language) VALUES
('Roop Tera Mastana', 1, 'https://gaana.com/song/roop-tera-mastana', 245, 'Hindi'),
('Mere Sapno Ki Rani', 1, 'https://gaana.com/song/mere-sapno-ki-rani', 198, 'Hindi'),
-- ... 13 more songs for Kishore Kumar
-- ... repeat for other 9 artists
```

### Firebase Storage Setup

**Step 1**: Upload artist images

```bash
# Using Firebase CLI or Admin SDK
firebase storage:upload artists/kishore-kumar.jpg
firebase storage:upload artists/arijit-singh.jpg
# ... upload all 10 images
```

**Step 2**: Verify storage rules (Firebase Console)

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if false; // Private by default
    }
  }
}
```

### GaanaAPI Setup

1. Register for Gaana Developer Account
2. Obtain API key
3. Test API with sample Gaana URL
4. Add API key to backend .env file
5. Verify rate limits and quotas

## Deployment Considerations

### Backend Deployment

**Recommended Platform**: Heroku, Railway, or Render

**Steps**:
1. Set environment variables in platform dashboard
2. Configure PostgreSQL connection (Insoforge)
3. Deploy Node.js application
4. Verify health check endpoint: `GET /health`
5. Test API endpoints with production URLs

### Flutter Deployment

**Android**:
1. Update `android/app/build.gradle` with release configuration
2. Generate signed APK or App Bundle
3. Upload to Google Play Console
4. Configure API base URL for production

**iOS**:
1. Update `ios/Runner/Info.plist` with production settings
2. Configure signing certificates
3. Build release archive
4. Upload to App Store Connect

### Monitoring and Logging

**Backend**:
- Use Winston or Pino for structured logging
- Log levels: ERROR, WARN, INFO, DEBUG
- Monitor API response times and error rates
- Set up alerts for high error rates or slow responses

**Flutter**:
- Integrate Sentry or Firebase Crashlytics
- Log critical errors and crashes
- Track user flows and screen views
- Monitor app performance metrics

## Future Enhancements

1. **User Authentication**: Implement JWT-based auth with user accounts
2. **Playlists**: Allow users to create and manage playlists
3. **Favorites**: Enable users to favorite artists and songs
4. **Search**: Add search functionality for artists and songs
5. **Offline Mode**: Cache songs for offline playback
6. **Recommendations**: Implement song recommendation algorithm
7. **Social Features**: Share songs with friends, collaborative playlists
8. **Analytics**: Track listening history and generate insights
9. **Multiple Languages**: Support UI localization
10. **Background Playback**: Continue playing when app is minimized


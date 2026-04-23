# Requirements Document

## Introduction

This document specifies the requirements for a full-stack music streaming application that enables users to browse artists, view their songs, and stream audio securely. The system uses Flutter for the mobile frontend, Node.js/Express for the backend API, Insoforge PostgreSQL for data storage, and Firebase Storage for secure audio file storage with time-limited signed URLs.

## Glossary

- **Flutter_App**: The mobile application frontend built with Flutter/Dart
- **Backend_API**: The Node.js Express server that handles API requests
- **Insoforge_Database**: The PostgreSQL database hosted on Insoforge platform
- **Firebase_Storage**: The cloud storage service for audio files
- **Signed_URL**: A time-limited URL with embedded authentication for secure file access
- **Audio_Player**: The just_audio component in Flutter that handles audio playback
- **Artist**: A music performer with associated songs
- **Song**: An audio track associated with an artist
- **File_Path**: The storage location path in Firebase Storage (not a full URL)

## Requirements

### Requirement 1: Artist Display

**User Story:** As a user, I want to view a list of artists, so that I can browse available music performers.

#### Acceptance Criteria

1. WHEN the Flutter_App launches, THE Flutter_App SHALL request the artist list from the Backend_API
2. WHEN the Backend_API receives an artist list request, THE Backend_API SHALL query the Insoforge_Database for all artists
3. THE Backend_API SHALL return artist data including id, name, and image_url
4. THE Flutter_App SHALL display exactly 10 artists in a scrollable list or card layout
5. WHEN the Insoforge_Database query fails, THE Backend_API SHALL return an error response with status code 500

### Requirement 2: Artist Selection and Song Display

**User Story:** As a user, I want to select an artist and view their songs, so that I can choose music to play.

#### Acceptance Criteria

1. WHEN a user taps an artist, THE Flutter_App SHALL request songs for that artist from the Backend_API
2. WHEN the Backend_API receives a song list request with artist_id, THE Backend_API SHALL query the Insoforge_Database for songs matching that artist_id
3. THE Backend_API SHALL return song data including id, title, artist_id, and file_path
4. THE Flutter_App SHALL display up to 15 songs for the selected artist
5. WHEN no songs exist for an artist, THE Flutter_App SHALL display a message indicating no songs are available
6. WHEN the Insoforge_Database query fails, THE Backend_API SHALL return an error response with status code 500

### Requirement 3: Secure Audio File Storage

**User Story:** As a system administrator, I want audio files stored securely in private storage, so that unauthorized users cannot access content directly.

#### Acceptance Criteria

1. THE Firebase_Storage SHALL store all audio files with private access permissions
2. THE Insoforge_Database SHALL store file_path values in the format "songs/{artistName}/{songName}.mp3"
3. THE Insoforge_Database SHALL NOT store full URLs or publicly accessible links
4. WHEN a direct access attempt is made to Firebase_Storage without authentication, THE Firebase_Storage SHALL deny access
5. THE Backend_API SHALL be the only component with Firebase Admin SDK credentials

### Requirement 4: Signed URL Generation

**User Story:** As a user, I want to play songs securely, so that I can stream music without exposing permanent download links.

#### Acceptance Criteria

1. WHEN a user selects a song, THE Flutter_App SHALL request a signed URL from the Backend_API with the song_id
2. WHEN the Backend_API receives a signed URL request, THE Backend_API SHALL query the Insoforge_Database for the file_path
3. WHEN the file_path is retrieved, THE Backend_API SHALL use Firebase Admin SDK to generate a signed URL
4. THE Backend_API SHALL generate signed URLs with exactly 5 minutes validity duration
5. THE Backend_API SHALL return the signed URL to the Flutter_App
6. WHEN the song_id does not exist, THE Backend_API SHALL return an error response with status code 404
7. WHEN Firebase_Storage fails to generate a signed URL, THE Backend_API SHALL return an error response with status code 500

### Requirement 5: Audio Playback

**User Story:** As a user, I want to play, pause, and stop songs, so that I can control my listening experience.

#### Acceptance Criteria

1. WHEN the Flutter_App receives a signed URL, THE Audio_Player SHALL load the audio from that URL
2. WHEN the user taps the play button, THE Audio_Player SHALL begin playback
3. WHEN the user taps the pause button, THE Audio_Player SHALL pause playback at the current position
4. WHEN the user taps the stop button, THE Audio_Player SHALL stop playback and reset to the beginning
5. WHEN the signed URL expires during playback, THE Audio_Player SHALL handle the error gracefully
6. THE Flutter_App SHALL display play, pause, and stop controls to the user

### Requirement 6: Database Schema

**User Story:** As a developer, I want a well-structured database schema, so that artist and song data is organized and queryable.

#### Acceptance Criteria

1. THE Insoforge_Database SHALL contain an artists table with columns: id (primary key), name, image_url
2. THE Insoforge_Database SHALL contain a songs table with columns: id (primary key), title, artist_id (foreign key), file_path
3. THE songs table artist_id column SHALL reference the artists table id column
4. WHEN an artist is deleted, THE Insoforge_Database SHALL handle the foreign key constraint appropriately
5. THE Insoforge_Database SHALL enforce uniqueness on artist names

### Requirement 7: Backend API Endpoints

**User Story:** As a frontend developer, I want well-defined API endpoints, so that I can integrate the Flutter app with the backend.

#### Acceptance Criteria

1. THE Backend_API SHALL expose a GET /artists endpoint that returns all artists
2. THE Backend_API SHALL expose a GET /songs/:artistId endpoint that returns songs for a specific artist
3. THE Backend_API SHALL expose a GET /play/:songId endpoint that returns a signed URL for a song
4. WHEN the Backend_API receives a request with an invalid artistId format, THE Backend_API SHALL return an error response with status code 400
5. WHEN the Backend_API receives a request with an invalid songId format, THE Backend_API SHALL return an error response with status code 400
6. THE Backend_API SHALL return responses in JSON format

### Requirement 8: Initial Data Population

**User Story:** As a system administrator, I want the database pre-populated with initial data, so that users have content available immediately.

#### Acceptance Criteria

1. THE Insoforge_Database SHALL contain exactly 10 artists: Kishore Kumar, Arijit Singh, Shreya Ghoshal, Sonu Nigam, Sanam Band, Atif Aslam, KK, Sunidhi Chauhan, Mohammed Rafi, and one additional artist
2. THE Insoforge_Database SHALL contain exactly 15 songs for each artist
3. WHEN the database is initialized, THE system SHALL provide SQL scripts or migration files for data population
4. THE file_path values SHALL follow the format "songs/{artistName}/{songName}.mp3"

### Requirement 9: Error Handling and Logging

**User Story:** As a developer, I want comprehensive error handling, so that I can diagnose and fix issues quickly.

#### Acceptance Criteria

1. WHEN the Backend_API encounters an error, THE Backend_API SHALL log the error details including timestamp and request context
2. WHEN the Backend_API returns an error response, THE Backend_API SHALL include a descriptive error message
3. WHEN the Flutter_App receives an error response, THE Flutter_App SHALL display a user-friendly error message
4. WHEN the Insoforge_Database connection fails, THE Backend_API SHALL log the connection error and return status code 503
5. WHEN the Firebase Admin SDK fails to initialize, THE Backend_API SHALL log the initialization error and prevent server startup

### Requirement 10: Configuration and Setup

**User Story:** As a developer, I want clear configuration instructions, so that I can set up the application in different environments.

#### Acceptance Criteria

1. THE Backend_API SHALL use environment variables for Insoforge_Database connection credentials
2. THE Backend_API SHALL use environment variables for Firebase Admin SDK configuration
3. THE system SHALL provide documentation for Insoforge_Database setup steps
4. THE system SHALL provide documentation for Firebase_Storage setup steps
5. THE system SHALL provide a list of required user-provided credentials and configuration values
6. THE Flutter_App SHALL use environment configuration for the Backend_API base URL

### Requirement 11: Code Structure and Modularity

**User Story:** As a developer, I want modular and scalable code, so that the application is maintainable and extensible.

#### Acceptance Criteria

1. THE Backend_API SHALL separate route handlers, database queries, and Firebase operations into distinct modules
2. THE Flutter_App SHALL separate UI components, API service calls, and audio player logic into distinct files
3. THE Backend_API SHALL use middleware for common functionality such as error handling and request logging
4. THE Flutter_App SHALL follow Flutter best practices for state management
5. THE system SHALL include clear code comments for complex logic

### Requirement 12: Security and Access Control

**User Story:** As a security administrator, I want secure access controls, so that the system protects user data and content.

#### Acceptance Criteria

1. THE Backend_API SHALL NOT expose Firebase Admin SDK credentials in API responses
2. THE Backend_API SHALL validate all input parameters before processing requests
3. THE Backend_API SHALL use parameterized queries to prevent SQL injection attacks
4. THE signed URLs SHALL expire after exactly 5 minutes
5. WHEN a signed URL expires, THE Firebase_Storage SHALL deny access to the audio file

# Configuration Modules

## Overview

This directory contains configuration modules for external services used by the music streaming backend.

## Modules

### Database Configuration (`database.ts`)

PostgreSQL connection pool with automatic retry logic and error handling for the Insoforge database.

#### Features

- **Connection Pooling**: Uses pg library with configurable pool size (max 10 connections)
- **Retry Logic**: Automatic retry with exponential backoff (3 attempts: 1s, 2s, 4s delays)
- **Error Handling**: Comprehensive error logging and graceful degradation
- **Parameterized Queries**: Prevents SQL injection attacks
- **Health Checks**: Built-in connection testing

#### Usage

```typescript
import database from './config/database';

// Simple query
const result = await database.query({
  text: 'SELECT * FROM artists'
});

// Parameterized query
const result = await database.query({
  text: 'SELECT * FROM songs WHERE artist_id = $1',
  values: [artistId]
});

// Test connection
const isConnected = await database.testConnection();

// Graceful shutdown
await database.close();
```

#### Environment Variables

- `INSOFORGE_API_KEY`: Your Insoforge API key
- `INSOFORGE_DATABASE_URL`: PostgreSQL connection string

---

### Firebase Configuration (`firebase.ts`)

Firebase Admin SDK initialization module for secure artist image storage with signed URLs.

#### Features

- **Service Account Authentication**: Initializes Firebase Admin SDK with credentials from environment variables
- **Storage Bucket Reference**: Configures Firebase Storage bucket for artist images
- **Initialization Error Handling**: Prevents server startup if Firebase initialization fails
- **Secure Access**: Only backend has Firebase Admin SDK credentials

#### Usage

```typescript
import firebase from './config/firebase';

// Initialize Firebase (called automatically on server startup)
firebase.initializeFirebase();

// Get Storage instance for generating signed URLs
const storage = firebase.getStorage();
const bucket = storage.bucket();
const file = bucket.file('artists/kishore-kumar.jpg');

// Generate signed URL (5 minutes expiry)
const [url] = await file.getSignedUrl({
  action: 'read',
  expires: Date.now() + 5 * 60 * 1000, // 5 minutes
});

// Check if Firebase is initialized
if (firebase.isInitialized()) {
  console.log('Firebase is ready');
}
```

#### Environment Variables

Required environment variables in `.env`:

- `FIREBASE_PROJECT_ID`: Firebase project ID
- `FIREBASE_PRIVATE_KEY`: Service account private key (with escaped newlines)
- `FIREBASE_CLIENT_EMAIL`: Service account email
- `FIREBASE_STORAGE_BUCKET`: Storage bucket name (e.g., `project-id.appspot.com`)

#### Security Notes

- Private key should be stored securely and never committed to version control
- The module handles escaped newlines in the private key (`\\n` → `\n`)
- Firebase Storage bucket should have private access rules
- Signed URLs expire after 5 minutes for security

#### Error Handling

The module implements strict error handling:

1. **Missing Environment Variables**: Throws error with descriptive message listing missing variables
2. **Initialization Failure**: Logs error details and prevents server startup
3. **Uninitialized Access**: Throws error if `getStorage()` is called before initialization

## Health Check Endpoint

The server exposes a database health check endpoint:

```
GET /health/db
```

Response:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

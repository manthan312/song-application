-- Migration: Create artists and songs tables for music streaming application
-- Requirements: 6.1, 6.2, 6.3, 6.4, 6.5

-- Create artists table
CREATE TABLE IF NOT EXISTS artists (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    image_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on artists.name for faster lookups
CREATE INDEX IF NOT EXISTS idx_artists_name ON artists(name);

-- Create songs table
CREATE TABLE IF NOT EXISTS songs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    artist_id INTEGER NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    gaana_url VARCHAR(1000) NOT NULL,
    duration INTEGER NOT NULL,
    language VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on songs.artist_id for faster joins and filtering
CREATE INDEX IF NOT EXISTS idx_songs_artist_id ON songs(artist_id);

-- Create index on songs.language for language-based filtering
CREATE INDEX IF NOT EXISTS idx_songs_language ON songs(language);

# Bugfix Requirements Document

## Introduction

This document specifies the requirements for fixing three critical issues in the music streaming application:

1. **Audio Playback Issue**: Songs are playing generic sample audio (nature sounds) instead of the original songs from Gaana. The system is using a fallback sample audio URL when the real Gaana API fails to extract streaming URLs.

2. **Artist Image Issue**: Artist images are displaying generic nature/landscape images instead of actual singer photographs. The images need to show the original artists.

3. **Image Display Size Issue**: Artist images displayed in the application are too large and need to be reduced in size for better UI presentation.

These issues affect the core user experience by preventing users from hearing the correct songs and seeing the correct artist images.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN the Gaana API fails to extract streaming URLs from a Gaana song page THEN the system returns a fallback sample audio URL (https://commondatastorage.googleapis.com/codeskulptor-demos/DDR_assets/Sevish_-__nbsp_.mp3) instead of the original song

1.2 WHEN the Gaana API successfully extracts song data but the extraction returns zero songs THEN the system falls back to the sample audio URL instead of reporting an error or retrying

1.3 WHEN artist images are loaded in the Flutter app THEN the images are displayed at full size with BoxFit.cover, making them too large for the card layout

1.4 WHEN artist image URLs point to generic nature/landscape images THEN the system displays these incorrect images instead of actual singer photographs

### Expected Behavior (Correct)

2.1 WHEN the Gaana API fails to extract streaming URLs from a Gaana song page THEN the system SHALL return an error response indicating the streaming service is unavailable, without falling back to sample audio

2.2 WHEN the Gaana API successfully extracts song data but the extraction returns zero songs THEN the system SHALL log the failure details and return an error response with status code 503

2.3 WHEN artist images are loaded in the Flutter app THEN the images SHALL be displayed at an appropriate size using BoxFit.contain or BoxFit.fitHeight to prevent oversized display

2.4 WHEN artist image URLs are configured in the database THEN the URLs SHALL point to actual singer photographs stored in Firebase Storage, not generic nature/landscape images

### Unchanged Behavior (Regression Prevention)

3.1 WHEN the Gaana API successfully extracts streaming URLs from a Gaana song page THEN the system SHALL CONTINUE TO return the extracted streaming URL with correct metadata (title, artist, duration, bitrate)

3.2 WHEN artist images are successfully loaded from Firebase Storage THEN the system SHALL CONTINUE TO display them with proper caching, shimmer loading effects, and error fallback UI

3.3 WHEN the Flutter app displays the artist grid THEN the system SHALL CONTINUE TO show 2 columns with proper spacing, animations, and card elevation

3.4 WHEN users tap on artist cards THEN the system SHALL CONTINUE TO navigate to the song list screen with proper page transitions

# Implementation Plan

- [x] 1. Write bug condition exploration tests
  - **Property 1: Bug Condition** - Audio Fallback, Image URL, and Image Size Bugs
  - **CRITICAL**: These tests MUST FAIL on unfixed code - failure confirms the bugs exist
  - **DO NOT attempt to fix the tests or the code when they fail**
  - **NOTE**: These tests encode the expected behavior - they will validate the fixes when they pass after implementation
  - **GOAL**: Surface counterexamples that demonstrate the three bugs exist
  - **Scoped PBT Approach**: For deterministic bugs, scope the properties to the concrete failing cases to ensure reproducibility
  
  - [x] 1.1 Audio fallback exploration test
    - Test that fetchStreamingUrl() throws error when Gaana extraction fails (from Bug Condition 1 in design)
    - Mock Gaana page to return HTML without song data
    - Assert that function throws error with message containing "Failed to extract streaming URL"
    - Run test on UNFIXED code
    - **EXPECTED OUTCOME**: Test FAILS - unfixed code returns sample audio URL instead of throwing error
    - Document counterexample: "fetchStreamingUrl() returns sample audio URL instead of error"
    - _Requirements: 1.1, 2.1_
  
  - [x] 1.2 Zero songs exploration test
    - Test that fetchStreamingUrl() throws error when extraction returns zero songs (from Bug Condition 1 in design)
    - Mock extractSongData() to return empty array
    - Assert that function throws error or returns 503 status
    - Run test on UNFIXED code
    - **EXPECTED OUTCOME**: Test FAILS - unfixed code returns sample audio URL instead of error
    - Document counterexample: "fetchStreamingUrl() with zero songs returns sample audio URL"
    - _Requirements: 1.2, 2.2_
  
  - [x] 1.3 Artist image URL exploration test
    - Test that artist image_path values point to actual singer photographs (from Bug Condition 2 in design)
    - Query database for artist records: SELECT name, image_path FROM artists
    - For each artist, verify image_path points to singer photograph (not generic nature/landscape)
    - Run test on UNFIXED code
    - **EXPECTED OUTCOME**: Test FAILS - unfixed database contains incorrect image paths
    - Document counterexamples: List artists with incorrect image paths
    - _Requirements: 1.4, 2.4_
  
  - [x] 1.4 Image display size exploration test
    - Test that CachedNetworkImage uses appropriate BoxFit (from Bug Condition 3 in design)
    - Use Flutter widget testing to build artist card
    - Find CachedNetworkImage widget in widget tree
    - Assert that fit parameter is BoxFit.contain or BoxFit.fitHeight (not BoxFit.cover)
    - Run test on UNFIXED code
    - **EXPECTED OUTCOME**: Test FAILS - unfixed code uses BoxFit.cover
    - Document counterexample: "CachedNetworkImage uses BoxFit.cover causing oversized display"
    - _Requirements: 1.3, 2.3_

- [x] 2. Write preservation property tests (BEFORE implementing fixes)
  - **Property 2: Preservation** - Successful Gaana Extraction and UI Behavior
  - **IMPORTANT**: Follow observation-first methodology
  - Observe behavior on UNFIXED code for non-buggy inputs
  - Write property-based tests capturing observed behavior patterns from Preservation Requirements
  - Property-based testing generates many test cases for stronger guarantees
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  
  - [x] 2.1 Successful Gaana extraction preservation test
    - Observe: fetchStreamingUrl() with valid Gaana URLs returns correct streaming URLs on unfixed code
    - Write property-based test: for all valid Gaana URLs that successfully extract, result contains valid streamingUrl, title, artist, duration
    - Test with multiple real Gaana URLs (e.g., popular songs that are known to work)
    - Verify test passes on UNFIXED code
    - _Requirements: 3.1_
  
  - [x] 2.2 Firebase signed URL preservation test
    - Observe: Firebase signed URL generation works correctly with 5-minute expiration on unfixed code
    - Write property-based test: for all artist image paths, Firebase generates valid signed URLs with correct expiration
    - Test with various artist image paths from database
    - Verify test passes on UNFIXED code
    - _Requirements: 3.2_
  
  - [x] 2.3 UI behavior preservation test
    - Observe: Artist grid displays with 2 columns, animations, card elevation, and navigation work correctly on unfixed code
    - Write property-based test: for all artist records, UI displays grid correctly with proper layout and interactions
    - Test grid layout, card animations, navigation to song list screen
    - Verify test passes on UNFIXED code
    - _Requirements: 3.3, 3.4_
  
  - [x] 2.4 Image caching preservation test
    - Observe: CachedNetworkImage caches images correctly with shimmer loading and error fallback on unfixed code
    - Write property-based test: for all artist images, caching behavior works correctly
    - Test that images are cached after first load, shimmer loading appears during load, error fallback works
    - Verify test passes on UNFIXED code
    - _Requirements: 3.2_

- [x] 3. Fix for audio fallback, image URL, and image size bugs

  - [x] 3.1 Fix audio fallback bug in realGaanaService.ts
    - Remove fallback logic to sample audio URL in catch block
    - Remove lines that set streamingUrl to sample audio URL
    - Remove console.log statement about "Falling back to sample audio URL"
    - Ensure errors are thrown instead of caught and suppressed
    - Keep error logging for debugging but re-throw error after logging
    - Add specific error for zero songs case with descriptive message
    - _Bug_Condition: isBugCondition_Audio(gaanaUrl, extractionResult) where extractionResult.length == 0 OR extractionError occurred_
    - _Expected_Behavior: expectedBehavior(result) - throw error with "Failed to extract streaming URL" message_
    - _Preservation: Preservation Requirements - successful Gaana extractions continue to work_
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 3.1_

  - [x] 3.2 Fix artist image URLs in database migration
    - Update backend/migrations/002_populate_artists.sql with correct Firebase Storage paths
    - Change image_path values from generic placeholders to actual singer photograph paths
    - Verify each image path points to correct singer photograph in Firebase Storage
    - Format remains: 'artists/{artist-name}.jpg'
    - Coordinate with Firebase Storage to ensure correct images are uploaded
    - _Bug_Condition: isBugCondition_ImageURL(artistRecord) where image_path points to generic nature/landscape image_
    - _Expected_Behavior: expectedBehavior(result) - image_path points to actual singer photograph_
    - _Preservation: Preservation Requirements - Firebase signed URL generation continues to work_
    - _Requirements: 1.4, 2.4, 3.2_

  - [x] 3.3 Fix image display size in artist_list_screen.dart
    - Change BoxFit parameter from BoxFit.cover to BoxFit.contain in CachedNetworkImage
    - Update line ~285 in _buildArtistCard() method
    - Change: fit: BoxFit.cover, to fit: BoxFit.contain,
    - Alternative: Use BoxFit.fitHeight if height-based fitting is preferred
    - Optional: Add SizedBox constraints for more control over image size
    - _Bug_Condition: isBugCondition_ImageSize(imageWidget) where imageWidget.fit == BoxFit.cover_
    - _Expected_Behavior: expectedBehavior(result) - imageWidget.fit == BoxFit.contain or BoxFit.fitHeight_
    - _Preservation: Preservation Requirements - UI animations, caching, and navigation continue to work_
    - _Requirements: 1.3, 2.3, 3.2, 3.3, 3.4_

  - [x] 3.4 Verify bug condition exploration tests now pass
    - **Property 1: Expected Behavior** - Audio Error Handling, Correct Image URLs, Appropriate Image Size
    - **IMPORTANT**: Re-run the SAME tests from task 1 - do NOT write new tests
    - The tests from task 1 encode the expected behavior
    - When these tests pass, it confirms the expected behavior is satisfied
    - Run all exploration tests from step 1 (1.1, 1.2, 1.3, 1.4)
    - **EXPECTED OUTCOME**: All tests PASS (confirms bugs are fixed)
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 3.5 Verify preservation tests still pass
    - **Property 2: Preservation** - Successful Gaana Extraction and UI Behavior
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run all preservation tests from step 2 (2.1, 2.2, 2.3, 2.4)
    - **EXPECTED OUTCOME**: All tests PASS (confirms no regressions)
    - Confirm all tests still pass after fixes (no regressions)
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 4. Checkpoint - Ensure all tests pass
  - Run complete test suite (exploration + preservation tests)
  - Verify all tests pass
  - If any test fails, investigate and fix before proceeding
  - Ask the user if questions arise

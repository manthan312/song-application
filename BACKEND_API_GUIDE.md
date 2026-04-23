# 🔌 Backend API Guide

## ✅ Your Backend is Working Correctly!

The error you see at `http://localhost:3001/` is **expected behavior**. This is an API server, not a website, so there's no homepage.

---

## 📍 Available API Endpoints

### 1. Health Check
**URL:** http://localhost:3001/health

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-04-21T18:39:32.288Z"
}
```

**Test in Browser:** Just paste the URL above ✅

---

### 2. Database Health Check
**URL:** http://localhost:3001/health/db

**Response:**
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-04-21T18:39:32.288Z"
}
```

**Test in Browser:** Just paste the URL above ✅

---

### 3. Get All Artists
**URL:** http://localhost:3001/artists

**Response:**
```json
{
  "artists": [
    {
      "id": 1,
      "name": "Kishore Kumar",
      "imageUrl": "https://firebasestorage.googleapis.com/..."
    },
    {
      "id": 2,
      "name": "Arijit Singh",
      "imageUrl": "https://firebasestorage.googleapis.com/..."
    },
    ...
  ]
}
```

**Test in Browser:** Just paste the URL above ✅

---

### 4. Get Songs by Artist
**URL:** http://localhost:3001/songs/1

Replace `1` with any artist ID (1-10)

**Response:**
```json
{
  "songs": [
    {
      "id": 1,
      "title": "Roop Tera Mastana",
      "artistId": 1,
      "duration": 245,
      "language": "Hindi"
    },
    {
      "id": 2,
      "title": "Mere Sapno Ki Rani",
      "artistId": 1,
      "duration": 198,
      "language": "Hindi"
    },
    ...
  ]
}
```

**Test in Browser:** 
- http://localhost:3001/songs/1 (Kishore Kumar)
- http://localhost:3001/songs/2 (Arijit Singh)
- http://localhost:3001/songs/3 (Shreya Ghoshal)
- etc.

---

### 5. Get Streaming URL
**URL:** http://localhost:3001/play/1

Replace `1` with any song ID

**Response:**
```json
{
  "streamingUrl": "https://mock-gaana-cdn.com/stream/roop-tera-mastana.mp3",
  "title": "Roop Tera Mastana",
  "duration": 245,
  "expiresIn": 3600
}
```

**Test in Browser:** 
- http://localhost:3001/play/1
- http://localhost:3001/play/2
- http://localhost:3001/play/3
- etc.

---

## 🧪 Quick Test Commands

### Test All Endpoints (PowerShell)

```powershell
# Health check
curl http://localhost:3001/health

# Database health
curl http://localhost:3001/health/db

# Get all artists
curl http://localhost:3001/artists

# Get songs for artist 1
curl http://localhost:3001/songs/1

# Get streaming URL for song 1
curl http://localhost:3001/play/1
```

---

## ✅ Verification Checklist

Test these URLs in your browser:

- [ ] http://localhost:3001/health
- [ ] http://localhost:3001/health/db
- [ ] http://localhost:3001/artists
- [ ] http://localhost:3001/songs/1
- [ ] http://localhost:3001/play/1

If all these work, your backend is **100% functional**! ✅

---

## 🎯 Why No Root Route?

This is an **API server**, not a website. It's designed to:
- Serve JSON data to the Flutter app
- Not display HTML pages
- Only respond to specific API endpoints

The Flutter app will automatically call these endpoints when you:
1. Open the app → Calls `/artists`
2. Tap an artist → Calls `/songs/:artistId`
3. Tap a song → Calls `/play/:songId`

---

## 🚀 Next Step: Run the Flutter App

Your backend is working perfectly! Now run the Flutter app:

```bash
cd music_streaming_app
flutter run
```

The Flutter app will connect to these endpoints automatically and display the beautiful UI with animations!

---

## 📊 API Summary

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Server health check |
| `/health/db` | GET | Database health check |
| `/artists` | GET | Get all 10 artists |
| `/songs/:artistId` | GET | Get 15 songs for an artist |
| `/play/:songId` | GET | Get streaming URL for a song |

---

**Your backend is working correctly!** The 404 error at the root URL is expected. Test the endpoints above to verify everything is working! 🎉

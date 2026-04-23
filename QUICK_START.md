# Quick Start Guide - Music Streaming App

## 🚀 Running the Application

### Prerequisites
- Node.js (v16 or higher)
- Flutter SDK
- Windows (for desktop app)

### Step 1: Start Backend Server
```bash
cd backend
npm install  # if not already done
npm run dev
```
✅ Server will start on http://localhost:3001

### Step 2: Start Flutter App
```bash
cd music_streaming_app
flutter pub get  # if not already done
flutter run -d windows
```
✅ App will build and launch on Windows

## 🎵 Using the Application

### 1. Artist Selection
- Launch the app to see 10 artists
- Each artist has a placeholder image
- Click any artist to view their songs

### 2. Song Playback
- Select an artist to see 15 songs
- Click any song to start playing
- Audio player appears at the bottom
- Use controls: play/pause/stop
- Drag progress bar to seek

### 3. Features to Test
- **Animations**: Smooth transitions between screens
- **Loading States**: Shimmer effects while loading
- **Error Handling**: Try disconnecting internet
- **Audio Controls**: Play, pause, stop, seek
- **Visual Feedback**: Current song highlighting

## 🧪 Quick Tests

### Test Backend APIs
```bash
# Check if backend is running
curl http://localhost:3001/

# Get all artists (should return 10)
curl http://localhost:3001/artists

# Get songs for artist 1 (should return 15)
curl http://localhost:3001/songs/1

# Get streaming URL for song 1
curl http://localhost:3001/play/1
```

### Test Flutter App
1. ✅ Artist list loads with 10 artists
2. ✅ Click artist → shows 15 songs
3. ✅ Click song → audio starts playing
4. ✅ Audio controls work (play/pause/stop)
5. ✅ Progress bar shows playback position
6. ✅ Animations are smooth and responsive

## 🎯 Expected Results

- **10 Artists**: Kishore Kumar, Arijit Singh, Shreya Ghoshal, etc.
- **15 Songs per Artist**: Total 150 songs in database
- **Working Audio**: Sample audio files play correctly
- **Smooth UI**: Animations and transitions work
- **Error Handling**: Graceful error messages and retry options

## 🔧 Troubleshooting

### Backend Issues
- **Port 3001 in use**: Change PORT in backend/.env
- **Dependencies**: Run `npm install` in backend folder

### Flutter Issues
- **Build errors**: Run `flutter clean` then `flutter pub get`
- **Audio not working**: Ensure Windows audio drivers are working
- **App not launching**: Check Flutter doctor: `flutter doctor`

## ✅ Success Indicators

You'll know everything is working when:
1. Backend shows "Server running on port 3001"
2. Flutter app launches and shows artist list
3. Clicking artists shows their songs
4. Audio plays when clicking songs
5. All animations are smooth

## 🎉 Enjoy Your Music Streaming App!

The application is fully functional with:
- Complete music library (150 songs)
- Beautiful, animated UI
- Working audio playback
- Proper error handling
- Modern design patterns

Happy streaming! 🎵
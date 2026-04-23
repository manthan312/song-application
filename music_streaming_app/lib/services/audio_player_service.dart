import 'package:audioplayers/audioplayers.dart' as ap;
import '../models/song.dart';
import '../models/streaming_response.dart';
import 'api_service.dart';

enum AppAudioPlayerState { stopped, playing, paused, loading, error }

class AudioPlayerService {
  final ap.AudioPlayer _audioPlayer = ap.AudioPlayer();
  final ApiService _apiService;

  Song? _currentSong;
  AppAudioPlayerState _playerState = AppAudioPlayerState.stopped;
  String? _errorMessage;
  Duration _position = const Duration();
  Duration _duration = const Duration();

  AudioPlayerService(this._apiService) {
    // Listen to player state changes
    _audioPlayer.onPlayerStateChanged.listen((state) {
      switch (state) {
        case ap.PlayerState.playing:
          _playerState = AppAudioPlayerState.playing;
          break;
        case ap.PlayerState.paused:
          _playerState = AppAudioPlayerState.paused;
          break;
        case ap.PlayerState.stopped:
          _playerState = AppAudioPlayerState.stopped;
          _currentSong = null;
          break;
        case ap.PlayerState.completed:
          _playerState = AppAudioPlayerState.stopped;
          _currentSong = null;
          break;
        default:
          break;
      }
    });

    // Listen to position changes
    _audioPlayer.onPositionChanged.listen((position) {
      _position = position;
    });

    // Listen to duration changes
    _audioPlayer.onDurationChanged.listen((duration) {
      _duration = duration;
    });
  }

  // Getters
  Song? get currentSong => _currentSong;
  AppAudioPlayerState get playerState => _playerState;
  String? get errorMessage => _errorMessage;
  Stream<Duration> get positionStream => _audioPlayer.onPositionChanged;
  Stream<Duration> get durationStream => _audioPlayer.onDurationChanged;
  Duration get position => _position;
  Duration get duration => _duration;

  /// Play a song
  Future<void> playSong(Song song) async {
    try {
      _playerState = AppAudioPlayerState.loading;
      _errorMessage = null;
      _currentSong = song;

      // Get streaming URL from backend
      final StreamingResponse streamingResponse = 
          await _apiService.getStreamingUrl(song.id);

      // Load audio from streaming URL
      await _audioPlayer.play(ap.UrlSource(streamingResponse.streamingUrl));
      _playerState = AppAudioPlayerState.playing;
    } catch (e) {
      _playerState = AppAudioPlayerState.error;
      _errorMessage = 'Failed to play song: $e';
      _currentSong = null;
      rethrow;
    }
  }

  /// Pause playback
  Future<void> pause() async {
    try {
      await _audioPlayer.pause();
      _playerState = AppAudioPlayerState.paused;
    } catch (e) {
      _playerState = AppAudioPlayerState.error;
      _errorMessage = 'Failed to pause: $e';
    }
  }

  /// Resume playback
  Future<void> resume() async {
    try {
      await _audioPlayer.resume();
      _playerState = AppAudioPlayerState.playing;
    } catch (e) {
      _playerState = AppAudioPlayerState.error;
      _errorMessage = 'Failed to resume: $e';
    }
  }

  /// Stop playback
  Future<void> stop() async {
    try {
      await _audioPlayer.stop();
      _playerState = AppAudioPlayerState.stopped;
      _currentSong = null;
    } catch (e) {
      _playerState = AppAudioPlayerState.error;
      _errorMessage = 'Failed to stop: $e';
    }
  }

  /// Seek to position
  Future<void> seek(Duration position) async {
    try {
      await _audioPlayer.seek(position);
    } catch (e) {
      _errorMessage = 'Failed to seek: $e';
    }
  }

  /// Dispose resources
  void dispose() {
    _audioPlayer.dispose();
  }
}

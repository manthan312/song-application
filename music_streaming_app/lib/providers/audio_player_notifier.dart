import 'package:flutter/foundation.dart';
import '../services/audio_player_service.dart';

/// ChangeNotifier wrapper for AudioPlayerService to trigger UI updates
class AudioPlayerNotifier extends ChangeNotifier {
  final AudioPlayerService _audioPlayerService;

  AudioPlayerNotifier(this._audioPlayerService) {
    // Listen to position changes to trigger UI updates
    _audioPlayerService.positionStream.listen((_) {
      notifyListeners();
    });
  }

  AudioPlayerService get audioPlayerService => _audioPlayerService;

  @override
  void dispose() {
    _audioPlayerService.dispose();
    super.dispose();
  }
}

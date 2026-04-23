import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services/api_service.dart';
import 'services/audio_player_service.dart';
import 'providers/audio_player_notifier.dart';
import 'screens/artist_list_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    // Initialize services
    final apiService = ApiService();
    final audioPlayerService = AudioPlayerService(apiService);

    return ChangeNotifierProvider(
      create: (_) => AudioPlayerNotifier(audioPlayerService),
      child: MaterialApp(
        title: 'Music Streaming',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple),
          useMaterial3: true,
        ),
        home: ArtistListScreen(apiService: apiService),
      ),
    );
  }
}

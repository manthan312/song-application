import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import '../config/environment.dart';
import '../models/artist.dart';
import '../models/song.dart';
import '../models/streaming_response.dart';

class ApiService {
  final String baseUrl;
  final Duration timeout;
  final int maxRetries;
  final Duration retryDelay;

  ApiService({
    String? baseUrl,
    Duration? timeout,
    int? maxRetries,
    Duration? retryDelay,
  })  : baseUrl = baseUrl ?? Environment.apiBaseUrl,
        timeout = timeout ?? const Duration(seconds: Environment.requestTimeoutSeconds),
        maxRetries = maxRetries ?? Environment.maxRetryAttempts,
        retryDelay = retryDelay ?? const Duration(seconds: Environment.retryDelaySeconds);

  /// Get all artists
  Future<List<Artist>> getArtists() async {
    return _retryRequest(() async {
      final response = await http
          .get(
            Uri.parse('$baseUrl/artists'),
            headers: {'Content-Type': 'application/json'},
          )
          .timeout(timeout);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        final artistsList = data['artists'] as List;
        return artistsList.map((json) => Artist.fromJson(json)).toList();
      } else if (response.statusCode == 404) {
        throw Exception('Artists not found');
      } else if (response.statusCode >= 500) {
        throw Exception('Server error: ${response.statusCode}');
      } else {
        throw Exception('Failed to load artists: ${response.statusCode}');
      }
    });
  }

  /// Get songs for a specific artist
  Future<List<Song>> getSongs(int artistId) async {
    return _retryRequest(() async {
      final response = await http
          .get(
            Uri.parse('$baseUrl/songs/$artistId'),
            headers: {'Content-Type': 'application/json'},
          )
          .timeout(timeout);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        final songsList = data['songs'] as List;
        return songsList.map((json) => Song.fromJson(json)).toList();
      } else if (response.statusCode == 404) {
        throw Exception('Songs not found for artist');
      } else if (response.statusCode >= 500) {
        throw Exception('Server error: ${response.statusCode}');
      } else {
        throw Exception('Failed to load songs: ${response.statusCode}');
      }
    });
  }

  /// Get streaming URL for a specific song
  Future<StreamingResponse> getStreamingUrl(int songId) async {
    return _retryRequest(() async {
      final response = await http
          .get(
            Uri.parse('$baseUrl/play/$songId'),
            headers: {'Content-Type': 'application/json'},
          )
          .timeout(timeout);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return StreamingResponse.fromJson(data);
      } else if (response.statusCode == 404) {
        throw Exception('Song not found');
      } else if (response.statusCode == 503) {
        throw Exception('Streaming service unavailable');
      } else if (response.statusCode >= 500) {
        throw Exception('Server error: ${response.statusCode}');
      } else {
        throw Exception('Failed to get streaming URL: ${response.statusCode}');
      }
    });
  }

  /// Retry logic for network requests
  Future<T> _retryRequest<T>(Future<T> Function() request) async {
    int attempts = 0;
    Exception? lastException;

    while (attempts <= maxRetries) {
      try {
        return await request();
      } on SocketException catch (e) {
        lastException = Exception('Network error: ${e.message}');
      } on HttpException catch (e) {
        lastException = Exception('HTTP error: ${e.message}');
      } on FormatException catch (e) {
        lastException = Exception('Invalid response format: ${e.message}');
      } catch (e) {
        lastException = Exception('Request failed: $e');
      }

      attempts++;
      if (attempts <= maxRetries) {
        await Future.delayed(retryDelay);
      }
    }

    throw lastException ?? Exception('Request failed after $maxRetries retries');
  }
}

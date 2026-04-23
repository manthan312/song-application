class Song {
  final int id;
  final String title;
  final int artistId;
  final int duration;
  final String language;

  Song({
    required this.id,
    required this.title,
    required this.artistId,
    required this.duration,
    required this.language,
  });

  factory Song.fromJson(Map<String, dynamic> json) {
    return Song(
      id: json['id'] as int,
      title: json['title'] as String,
      artistId: json['artistId'] as int,
      duration: json['duration'] as int,
      language: json['language'] as String,
    );
  }

  String get formattedDuration {
    final minutes = duration ~/ 60;
    final seconds = duration % 60;
    return '$minutes:${seconds.toString().padLeft(2, '0')}';
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'artistId': artistId,
      'duration': duration,
      'language': language,
    };
  }
}

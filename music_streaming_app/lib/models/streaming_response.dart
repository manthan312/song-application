class StreamingResponse {
  final String streamingUrl;
  final String title;
  final int duration;
  final int expiresIn;

  StreamingResponse({
    required this.streamingUrl,
    required this.title,
    required this.duration,
    required this.expiresIn,
  });

  factory StreamingResponse.fromJson(Map<String, dynamic> json) {
    return StreamingResponse(
      streamingUrl: json['streamingUrl'] as String,
      title: json['title'] as String,
      duration: json['duration'] as int,
      expiresIn: json['expiresIn'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'streamingUrl': streamingUrl,
      'title': title,
      'duration': duration,
      'expiresIn': expiresIn,
    };
  }
}

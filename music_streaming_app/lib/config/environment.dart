class Environment {
  // Backend API base URL
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:3001',
  );
  
  // Request timeout in seconds
  static const int requestTimeoutSeconds = 30;
  
  // Max retry attempts for failed requests
  static const int maxRetryAttempts = 2;
  
  // Retry delay in seconds
  static const int retryDelaySeconds = 2;
}

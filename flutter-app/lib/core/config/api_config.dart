
enum AppMode { mock, api }

class ApiConfig {
  static const AppMode mode = AppMode.api;

  // Current laptop Wi-Fi IPv4 address
  static const String baseUrl = 'http://10.195.70.157:8000';

  static const String loginEndpoint = '/api/auth/login';
  static const String alertsEndpoint = '/api/alerts';

  static String alertVerifyEndpoint(String id) =>
      '/api/alerts/$id/verify';

  static bool get isMockMode => mode == AppMode.mock;
}

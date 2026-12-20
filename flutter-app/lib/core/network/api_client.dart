
import 'package:dio/dio.dart';

import '../config/api_config.dart';
import '../storage/secure_storage.dart';

class ApiClient {
  static final Dio dio = Dio(
    BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 15),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  )..interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await SecureStorage.getToken();

        if (token != null && token.isNotEmpty) {
          options.headers['Authorization'] = 'Bearer $token';
        }

        handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          await SecureStorage.deleteToken();
        }

        handler.next(error);
      },
    ),
  );

  // Register FCM device token with backend
  static Future<void> registerFcmToken(String fcmToken) async {
    await dio.post(
      '/api/fcm/register',
      data: {
        'fcm_token': fcmToken,
      },
    );
  }
}

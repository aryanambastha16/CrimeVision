
import 'package:dio/dio.dart';
import 'package:firebase_messaging/firebase_messaging.dart';

import '../../core/config/api_config.dart';
import '../../core/network/api_client.dart';
import '../../core/storage/secure_storage.dart';

class AuthService {
  static Future<Map<String, dynamic>> login({
    required String officerId,
    required String password,
  }) async {
    if (officerId.trim().isEmpty || password.isEmpty) {
      throw Exception('Officer ID and password are required.');
    }

    // DEVELOPMENT MODE: Mock authentication.
    if (ApiConfig.isMockMode) {
      await Future.delayed(const Duration(milliseconds: 700));

      await SecureStorage.saveToken('mock-session-token');

      return {
        'user': {
          'officer_id': officerId.trim(),
          'full_name': 'Test Officer',
          'zone': 'Zone 02',
          'role': 'officer',
        },
      };
    }

    // REAL MODE: Authenticate through the backend.
    try {
      final response = await ApiClient.dio.post(
        ApiConfig.loginEndpoint,
        data: {
          'username': officerId.trim(),
          'password': password,
        },
      );

      final data = response.data as Map<String, dynamic>;
      final token = data['access_token'];

      if (token == null || token.toString().isEmpty) {
        throw Exception('Backend did not return an access token.');
      }

      await SecureStorage.saveToken(token.toString());

      // Register FCM token after successful login.
      // FCM registration failure should not fail authentication.
      try {
        final fcmToken = await FirebaseMessaging.instance.getToken();

        if (fcmToken != null && fcmToken.isNotEmpty) {
          await ApiClient.registerFcmToken(fcmToken);

          print('FCM TOKEN REGISTERED SUCCESSFULLY');
        }
      } catch (e) {
        print('FCM TOKEN REGISTRATION FAILED: $e');
      }

      return data;
    } on DioException catch (error) {
      final statusCode = error.response?.statusCode;

      if (statusCode == 401) {
        throw Exception('Invalid Officer ID or password.');
      }

      if (statusCode == 429) {
        final retryAfter = error.response?.headers.value('Retry-After');
        throw Exception(
          retryAfter == null
              ? 'Too many failed attempts. Please wait and try again.'
              : 'Too many failed attempts. Try again in $retryAfter seconds.',
        );
      }

      final responseData = error.response?.data;
      final detail = responseData is Map ? responseData['detail'] : null;
      throw Exception(
        detail?.toString() ??
            'Unable to connect to the authentication server.',
      );
    }
  }

  static Future<void> logout() async {
    await SecureStorage.deleteToken();
  }
}

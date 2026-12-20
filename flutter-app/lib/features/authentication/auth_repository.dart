import 'auth_service.dart';

class AuthRepository {
  Future<Map<String, dynamic>> login({
    required String officerId,
    required String password,
  }) {
    return AuthService.login(
      officerId: officerId,
      password: password,
    );
  }

  Future<void> logout() {
    return AuthService.logout();
  }
}
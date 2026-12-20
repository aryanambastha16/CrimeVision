
import 'dart:async';

import 'package:flutter/material.dart';

import '../authentication/login_screen.dart';
import '../shell/main_shell.dart';
import '../../core/storage/secure_storage.dart';
import '../../core/state/notification_navigation.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  Timer? _timer;

  @override
  void initState() {
    super.initState();

    _timer = Timer(
      const Duration(seconds: 2),
      _checkAuthentication,
    );
  }

  Future<void> _checkAuthentication() async {
    if (!mounted) return;

    try {
      // Check whether an authentication token is saved.
      final authToken = await SecureStorage.getToken();

      if (!mounted) return;

      if (authToken != null && authToken.isNotEmpty) {
        // User is already logged in.
        final openAlerts =
            NotificationNavigation.openAlertsAfterLogin;

        NotificationNavigation.openAlertsAfterLogin = false;

        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (_) => MainShell(
              initialIndex: openAlerts ? 1 : 0,
            ),
          ),
        );
      } else {
        // User is logged out. Keep pending notification navigation
        // so LoginScreen can open Alerts after successful login.
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (_) => const LoginScreen(),
          ),
        );
      }
    } catch (e) {
      debugPrint('AUTHENTICATION CHECK FAILED: $e');

      if (!mounted) return;

      Navigator.of(context).pushReplacement(
        MaterialPageRoute(
          builder: (_) => const LoginScreen(),
        ),
      );
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: Color(0xFF2E2144),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.videocam_outlined,
              color: Colors.white,
              size: 72,
            ),
            SizedBox(height: 24),
            Text(
              'CrimeVision Officer',
              style: TextStyle(
                color: Colors.white,
                fontSize: 24,
                fontWeight: FontWeight.w800,
              ),
            ),
            SizedBox(height: 6),
            Text(
              'Version 2.0 • A New Beginning',
              style: TextStyle(
                color: Color(0xFFB7A6C9),
                fontSize: 12,
              ),
            ),
            SizedBox(height: 32),
            SizedBox(
              width: 180,
              child: LinearProgressIndicator(
                minHeight: 3,
                backgroundColor: Colors.white24,
                color: Color(0xFF6BE3B0),
              ),
            ),
            SizedBox(height: 14),
            Text(
              'Scanning… please wait',
              style: TextStyle(
                color: Colors.white70,
                fontSize: 11,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

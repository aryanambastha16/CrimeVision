import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

import 'core/state/app_state.dart';
import 'core/state/notification_navigation.dart';
import 'core/theme/app_theme.dart';
import 'features/splash/splash_screen.dart';
import 'features/shell/main_shell.dart';
import 'core/network/api_client.dart';
import 'core/storage/secure_storage.dart';

final GlobalKey<NavigatorState> appNavigatorKey =
GlobalKey<NavigatorState>();

final FlutterLocalNotificationsPlugin localNotifications =
FlutterLocalNotificationsPlugin();

const AndroidNotificationChannel alertChannel =
AndroidNotificationChannel(
  'crimevision_alerts',
  'CrimeVision Alerts',
  description: 'Notifications for new crime alerts',
  importance: Importance.max,
  playSound: true,
);

Future<void> openAlertsFromNotification() async {
  NotificationNavigation.openAlertsAfterLogin = true;

  final authToken = await SecureStorage.getToken();
  final navigator = appNavigatorKey.currentState;

  if (authToken != null &&
      authToken.isNotEmpty &&
      navigator != null) {
    navigator.pushAndRemoveUntil(
      MaterialPageRoute(
        builder: (_) => const MainShell(initialIndex: 1),
      ),
          (route) => false,
    );

    NotificationNavigation.openAlertsAfterLogin = false;
  }
}

Future<void> showForegroundNotification(RemoteMessage message) async {
  final notification = message.notification;

  final title = notification?.title ?? 'New Crime Alert';
  final body = notification?.body ??
      'A new alert requires your verification.';

  const androidDetails = AndroidNotificationDetails(
    'crimevision_alerts',
    'CrimeVision Alerts',
    channelDescription: 'Notifications for new crime alerts',
    importance: Importance.max,
    priority: Priority.high,
    playSound: true,
  );

  const notificationDetails = NotificationDetails(
    android: androidDetails,
  );

  await localNotifications.show(
    id: message.hashCode,
    title: title,
    body: body,
    notificationDetails: notificationDetails,
    payload: message.data['alert_id']?.toString(),
  );
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Firebase.initializeApp();

// Initialize local notifications.
  const androidSettings =
  AndroidInitializationSettings('@mipmap/ic_launcher');

  const initializationSettings = InitializationSettings(
    android: androidSettings,
  );

  await localNotifications.initialize(
    settings: initializationSettings,
    onDidReceiveNotificationResponse: (response) {
      openAlertsFromNotification();
    },
  );

// Create Android notification channel.
  await localNotifications
      .resolvePlatformSpecificImplementation<
      AndroidFlutterLocalNotificationsPlugin>()
      ?.createNotificationChannel(alertChannel);

  final messaging = FirebaseMessaging.instance;

// Request notification permission.
  await messaging.requestPermission(
    alert: true,
    badge: true,
    sound: true,
  );

// Handle notification tap when app was terminated.
  final initialMessage = await messaging.getInitialMessage();

  if (initialMessage != null) {
    NotificationNavigation.openAlertsAfterLogin = true;
    debugPrint('APP OPENED FROM TERMINATED NOTIFICATION');
  }

// Handle notification tap when app was in background.
  FirebaseMessaging.onMessageOpenedApp.listen((message) {
    debugPrint('NOTIFICATION TAPPED FROM BACKGROUND');
    openAlertsFromNotification();
  });

// Display notification when app is in foreground.
  FirebaseMessaging.onMessage.listen((RemoteMessage message) {
    debugPrint('FOREGROUND NOTIFICATION RECEIVED');
    showForegroundNotification(message);
  });

// Register refreshed FCM token with backend.
  messaging.onTokenRefresh.listen((newToken) async {
    try {
      final authToken = await SecureStorage.getToken();

      if (authToken != null && authToken.isNotEmpty) {
        await ApiClient.dio.post(
          '/api/fcm/register',
          data: {'fcm_token': newToken},
        );

        debugPrint('FCM TOKEN UPDATED ON BACKEND');
      }
    } catch (e) {
      debugPrint('FCM TOKEN UPDATE FAILED: $e');
    }
  });

// Register the current token when a previous session is already stored.
// AuthService also registers it immediately after a fresh successful login.
  final token = await messaging.getToken();
  debugPrint('FCM DEVICE TOKEN: $token');

  final authToken = await SecureStorage.getToken();
  if (token != null && token.isNotEmpty &&
      authToken != null && authToken.isNotEmpty) {
    try {
      await ApiClient.registerFcmToken(token);
      debugPrint('FCM DEVICE TOKEN REGISTERED ON BACKEND');
    } catch (e) {
      debugPrint('INITIAL FCM TOKEN REGISTRATION FAILED: $e');
    }
  }

  runApp(const CrimeVisionApp());
}

class CrimeVisionApp extends StatelessWidget {
  const CrimeVisionApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<ThemeMode>(
      valueListenable: themeMode,
      builder: (_, mode, __) => MaterialApp(
        navigatorKey: appNavigatorKey,
        debugShowCheckedModeBanner: false,
        title: 'CrimeVision Officer 2.0',
        themeMode: mode,
        theme: buildTheme(Brightness.light),
        darkTheme: buildTheme(Brightness.dark),
        home: const SplashScreen(),
      ),
    );
  }
}
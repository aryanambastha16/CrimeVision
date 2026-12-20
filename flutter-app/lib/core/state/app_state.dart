import 'package:flutter/material.dart';

/// App-wide theme switch (Profile > Dark appearance).
final ValueNotifier<ThemeMode> themeMode = ValueNotifier(ThemeMode.light);

/// Signed-in officer. Filled after a successful login.
/// INTEGRATION: populate from the login response or GET /officer/me.
class OfficerSession {
  String officerId = 'DEMO-024';
  String name = 'Demo Officer';
  String zone = 'Zone 02';
  int assignedZones = 3;

  void clear() {
    officerId = 'DEMO-024';
    name = 'Demo Officer';
    zone = 'Zone 02';
    assignedZones = 3;
  }
}

final OfficerSession officerSession = OfficerSession();

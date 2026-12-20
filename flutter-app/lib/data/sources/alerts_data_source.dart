import '../models/alert_model.dart';
import '../../core/network/api_client.dart';
import '../../core/config/api_config.dart';

/// The ONLY contract the UI depends on for alert data.
/// To go live: implement [ApiAlertsDataSource] and switch it on in
/// lib/core/state/alerts_controller.dart (see ApiConfig.useLiveBackend).
abstract class AlertsDataSource {
  Future<List<AlertModel>> fetchAlerts();
  Future<void> submitVerification({required String alertId, required AlertStatus outcome, required String notes});

  /// Audit trail: called whenever an officer reveals the captured/reference images.
  Future<void> logImageReveal(String alertId);
}

// ------------------------------ SAMPLE DATA (demo) ---------------------------

class MockAlertsDataSource implements AlertsDataSource {
  @override
  Future<List<AlertModel>> fetchAlerts() async {
    await Future<void>.delayed(const Duration(milliseconds: 700));
    return const [
      AlertModel(id: 'CV-2048', name: 'Candidate A-104', score: .94, location: 'Main Gate • Zone 02', time: '10:42 AM', priority: AlertPriority.high, status: AlertStatus.pending, classification: 'Synthetic record • Category B', camera: 'CAM-02'),
      AlertModel(id: 'CV-2047', name: 'Candidate B-218', score: .89, location: 'North Corridor • Zone 01', time: '10:18 AM', priority: AlertPriority.candidate, status: AlertStatus.pending, classification: 'Synthetic record • Category A', camera: 'CAM-07'),
      AlertModel(id: 'CV-2046', name: 'Candidate C-032', score: .91, location: 'Parking Area • Zone 03', time: '09:56 AM', priority: AlertPriority.candidate, status: AlertStatus.confirmed, classification: 'Synthetic record • Category C', camera: 'CAM-11'),
      AlertModel(id: 'CV-2045', name: 'Candidate D-081', score: .86, location: 'East Entrance • Zone 02', time: 'Yesterday', priority: AlertPriority.high, status: AlertStatus.falseMatch, classification: 'Synthetic record • Category A', camera: 'CAM-04'),
      AlertModel(id: 'CV-2044', name: 'Candidate E-119', score: .82, location: 'Library Road • Zone 01', time: 'Yesterday', priority: AlertPriority.candidate, status: AlertStatus.inconclusive, classification: 'Synthetic record • Category B', camera: 'CAM-09'),
      AlertModel(id: 'CV-2043', name: 'Candidate F-066', score: .79, location: 'West Block • Zone 03', time: 'Yesterday', priority: AlertPriority.candidate, status: AlertStatus.unable, classification: 'Synthetic record • Category C', camera: 'CAM-05'),
    ];
  }

  @override
  Future<void> submitVerification({required String alertId, required AlertStatus outcome, required String notes}) async {
    await Future<void>.delayed(const Duration(milliseconds: 400));
  }

  @override
  Future<void> logImageReveal(String alertId) async {}
}

// ------------------------------ LIVE BACKEND (to be implemented) -------------

/// INTEGRATION TEAM: fill these in with your HTTP client (http / dio).
/// Send the JWT from the login step as `Authorization: Bearer <token>`.
/// Endpoint paths are in lib/core/config/api_config.dart.
class ApiAlertsDataSource implements AlertsDataSource {
  @override
  Future<List<AlertModel>> fetchAlerts() async {
    final response = await ApiClient.dio.get(ApiConfig.alertsEndpoint);
    final body = response.data;
    final rows = body is Map<String, dynamic> ? body['alerts'] : body;
    if (rows is! List) {
      throw const FormatException('Unexpected alerts response from backend.');
    }
    return rows.whereType<Map>().map((row) {
      final item = Map<String, dynamic>.from(row);
      final id = (item['alert_id'] ?? item['id']).toString();
      if ((item['snapshot_path'] ?? '').toString().isNotEmpty) {
        item['captured_image_url'] =
            '${ApiConfig.baseUrl}/api/alerts/$id/images/captured';
      }
      if ((item['reference_photo_path'] ?? '').toString().isNotEmpty) {
        item['reference_image_url'] =
            '${ApiConfig.baseUrl}/api/alerts/$id/images/reference';
      }
      return AlertModel.fromJson(item);
    }).toList();
  }

  @override
  Future<void> submitVerification({required String alertId, required AlertStatus outcome, required String notes}) async {
    final numericId = int.tryParse(alertId);
    if (numericId == null) {
      throw FormatException('Backend alert ID must be numeric: $alertId');
    }
    const allowed = {
      AlertStatus.confirmed,
      AlertStatus.falseMatch,
      AlertStatus.inconclusive,
      AlertStatus.unable,
    };
    if (!allowed.contains(outcome)) {
      throw ArgumentError('Select one of the four verification outcomes before submitting.');
    }
    await ApiClient.dio.post(
      ApiConfig.alertVerifyEndpoint(numericId.toString()),
      data: {'result': outcome.apiValue, 'notes': notes},
    );
  }

  @override
  Future<void> logImageReveal(String alertId) async {
    // The current backend does not expose an image-reveal audit endpoint.
    // Keep this as a no-op rather than calling a non-existent route.
    return;
  }
}

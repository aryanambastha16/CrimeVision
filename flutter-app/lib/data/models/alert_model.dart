import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';

enum AlertStatus { pending, confirmed, falseMatch, inconclusive, unable, verified }

enum AlertPriority { candidate, high }

extension AlertStatusX on AlertStatus {
  String get label => switch (this) {
        AlertStatus.pending => 'Pending review',
        AlertStatus.confirmed => 'Confirmed',
        AlertStatus.falseMatch => 'False match',
        AlertStatus.inconclusive => 'Inconclusive',
        AlertStatus.unable => 'Unable to verify',
        AlertStatus.verified => 'Verified',
      };
  String get hint => switch (this) {
        AlertStatus.pending => 'Awaiting officer review',
        AlertStatus.confirmed => 'My review supports this match',
        AlertStatus.falseMatch => 'The candidate does not match',
        AlertStatus.inconclusive => 'Evidence is not strong enough',
        AlertStatus.unable => 'This alert has been verified by an officer',
        AlertStatus.verified => 'Verification is recorded on the backend',
      };
  IconData get icon => switch (this) {
        AlertStatus.pending => Icons.hourglass_top_rounded,
        AlertStatus.confirmed => Icons.check_circle_outline,
        AlertStatus.falseMatch => Icons.cancel_outlined,
        AlertStatus.inconclusive => Icons.help_outline,
        AlertStatus.unable => Icons.visibility_off_outlined,
        AlertStatus.verified => Icons.verified_outlined,
      };
  Color get color => switch (this) {
        AlertStatus.pending => amber,
        AlertStatus.confirmed => green,
        AlertStatus.falseMatch => const Color(0xFF8F8899),
        AlertStatus.inconclusive => violet,
        AlertStatus.unable => const Color(0xFF737D89),
        AlertStatus.verified => green,
      };

  /// Value sent to / received from the backend.
  String get apiValue => switch (this) {
        AlertStatus.pending => 'pending',
        AlertStatus.confirmed => 'confirmed',
        AlertStatus.falseMatch => 'false_match',
        AlertStatus.inconclusive => 'inconclusive',
        AlertStatus.unable => 'unable_to_verify',
        AlertStatus.verified => 'verified',
      };
}

AlertStatus alertStatusFromApi(String? v) => AlertStatus.values.firstWhere(
      (s) => s.apiValue == v,
      orElse: () => AlertStatus.pending,
    );

extension AlertPriorityX on AlertPriority {
  String get label => this == AlertPriority.high ? 'HIGH PRIORITY' : 'POSSIBLE MATCH';
  Color get color => this == AlertPriority.high ? coral : amber;
  String get apiValue => this == AlertPriority.high ? 'high' : 'candidate';
}

AlertPriority alertPriorityFromApi(String? v) => v == 'high' ? AlertPriority.high : AlertPriority.candidate;

/// One AI-suggested candidate alert.
/// JSON contract (backend -> app):
/// {
///   "id": "CV-2048", "candidate_name": "Candidate A-104", "similarity_score": 0.94,
///   "location": "Main Gate • Zone 02", "time": "10:42 AM", "priority": "high",
///   "status": "pending", "classification": "Category B", "camera": "CAM-02",
///   "notes": "", "captured_image_url": null, "reference_image_url": null
/// }
class AlertModel {
  const AlertModel({
    required this.id,
    required this.name,
    required this.score,
    required this.location,
    required this.time,
    required this.priority,
    required this.status,
    required this.classification,
    required this.camera,
    this.notes = '',
    this.capturedImageUrl,
    this.referenceImageUrl,
  });

  final String id, name, location, time, classification, camera, notes;
  final double score;
  final AlertPriority priority;
  final AlertStatus status;
  final String? capturedImageUrl, referenceImageUrl;

  factory AlertModel.fromJson(Map<String, dynamic> j) {
    final rawId = j['id'] ?? j['alert_id'];
    final rawName = j['candidate_name'] ?? j['full_name'] ?? 'Unknown candidate';
    final rawScore = j['similarity_score'] ?? 0;
    final rawDate = j['time'] ?? j['detected_at'] ?? j['created_at'];
    String time = '';
    if (rawDate is DateTime) {
      time = rawDate.toLocal().toString();
    } else if (rawDate != null) {
      final parsed = DateTime.tryParse(rawDate.toString());
      time = parsed == null ? rawDate.toString() : parsed.toLocal().toString();
    }
    final cameraName = j['camera'] ?? j['camera_name'] ?? '';
    final zone = j['zone']?.toString() ?? '';
    final location = j['location']?.toString() ?? '';
    final combinedLocation = [location, zone].where((v) => v.isNotEmpty).join(' • ');
    final statusValue = (j['status'] ?? '').toString().toLowerCase();
    return AlertModel(
      id: rawId.toString(),
      name: rawName.toString(),
      score: (() {
        final value = rawScore is num
            ? rawScore.toDouble()
            : double.tryParse(rawScore.toString()) ?? 0.0;
        return value > 1 ? value / 100 : value;
      })(),
      location: combinedLocation,
      time: time,
      priority: alertPriorityFromApi(j['priority']?.toString()),
      status: statusValue == 'verified' ? AlertStatus.verified : alertStatusFromApi(statusValue),
      classification: (j['classification'] ?? '').toString(),
      camera: cameraName.toString(),
      notes: j['notes']?.toString() ?? '',
      capturedImageUrl: j['captured_image_url']?.toString() ?? j['snapshot_path']?.toString(),
      referenceImageUrl: j['reference_image_url']?.toString() ?? j['reference_photo_path']?.toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'candidate_name': name,
        'similarity_score': score,
        'location': location,
        'time': time,
        'priority': priority.apiValue,
        'status': status.apiValue,
        'classification': classification,
        'camera': camera,
        'notes': notes,
        'captured_image_url': capturedImageUrl,
        'reference_image_url': referenceImageUrl,
      };

  AlertModel copyWith({AlertStatus? status, String? notes}) => AlertModel(
        id: id,
        name: name,
        score: score,
        location: location,
        time: time,
        priority: priority,
        status: status ?? this.status,
        classification: classification,
        camera: camera,
        notes: notes ?? this.notes,
        capturedImageUrl: capturedImageUrl,
        referenceImageUrl: referenceImageUrl,
      );
}

import 'package:flutter/foundation.dart';

import '../../data/models/alert_model.dart';
import '../../data/sources/alerts_data_source.dart';
import '../config/api_config.dart';

enum LoadStatus { idle, loading, loaded, error }

/// false = built-in sample data (demo).
/// true  = call the real backend (implement ApiAlertsDataSource first).
final bool useLiveBackend = !ApiConfig.isMockMode;

/// Holds alert data for every screen (Home, Alerts, History, Profile).
/// Screens listen to this; they never talk to the network directly.
class AlertsController extends ChangeNotifier {
  AlertsController(this._source);
  final AlertsDataSource _source;

  List<AlertModel> _alerts = [];
  LoadStatus status = LoadStatus.idle;
  String? errorMessage;

  List<AlertModel> get alerts => List.unmodifiable(_alerts);
  List<AlertModel> get pending => _alerts.where((a) => a.status == AlertStatus.pending).toList();
  List<AlertModel> get reviewed => _alerts.where((a) => a.status != AlertStatus.pending).toList();
  int get highPriorityCount => _alerts.where((a) => a.priority == AlertPriority.high).length;
  int countOf(AlertStatus s) => _alerts.where((a) => a.status == s).length;

  Future<void> load() async {
    status = LoadStatus.loading;
    errorMessage = null;
    notifyListeners();
    try {
      _alerts = await _source.fetchAlerts();
      status = LoadStatus.loaded;
    } catch (e) {
      errorMessage = e.toString().replaceFirst('Exception: ', '');
      status = LoadStatus.error;
    }
    notifyListeners();
  }

  Future<void> submitReview({required String id, required AlertStatus outcome, required String notes}) async {
    await _source.submitVerification(alertId: id, outcome: outcome, notes: notes);
    _alerts = [for (final a in _alerts) a.id == id ? a.copyWith(status: outcome, notes: notes) : a];
    notifyListeners();
  }

  Future<void> logImageReveal(String id) => _source.logImageReveal(id);

  void reset() {
    _alerts = [];
    status = LoadStatus.idle;
    errorMessage = null;
    notifyListeners();
  }
}

/// App-wide instance used by every screen.
final AlertsController alertsController = AlertsController(
  useLiveBackend ? ApiAlertsDataSource() : MockAlertsDataSource(),
);
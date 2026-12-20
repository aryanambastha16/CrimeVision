import 'dart:math' as math;
import 'package:flutter/material.dart';

import '../../core/state/alerts_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/alert_model.dart';
import '../alerts/alert_detail_page.dart';

/// HISTORY screen. Data: alertsController.reviewed (alerts with a final outcome).
class HistoryPage extends StatelessWidget {
  const HistoryPage({super.key});

  static const _outcomes = [AlertStatus.confirmed, AlertStatus.falseMatch, AlertStatus.inconclusive, AlertStatus.unable];

  String _short(AlertStatus s) => switch (s) {
        AlertStatus.confirmed => 'Confirmed',
        AlertStatus.falseMatch => 'False',
        AlertStatus.inconclusive => 'Unclear',
    AlertStatus.verified => 'Verified',
        _ => 'Unverified',
      };

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: alertsController,
      builder: (context, _) {
        final c = alertsController;
        final reviewed = c.reviewed;

        Widget body;
        if (c.status == LoadStatus.loading && c.alerts.isEmpty) {
          body = const LoadingState();
        } else if (c.status == LoadStatus.error && c.alerts.isEmpty) {
          body = ErrorState(message: c.errorMessage ?? 'Please try again.', onRetry: c.load);
        } else if (reviewed.isEmpty) {
          body = const EmptyState(icon: Icons.history, title: 'No review history', message: 'Completed reviews will appear here.');
        } else {
          body = RefreshIndicator(
            color: violet,
            onRefresh: c.load,
            child: ListView.builder(
              physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 120),
              itemCount: reviewed.length,
              itemBuilder: (_, i) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: FadeSlide(delay: 140 + math.min(i, 6) * 70, child: AlertCard(alert: reviewed[i], onTap: () => openAlert(context, reviewed[i]))),
              ),
            ),
          );
        }

        return Column(children: [
          const FadeSlide(child: PageHeader(title: 'Review history', subtitle: 'Previously reviewed alerts')),
          if (reviewed.isNotEmpty)
            FadeSlide(
              delay: 80,
              child: Container(
                margin: const EdgeInsets.fromLTRB(20, 0, 20, 14),
                padding: const EdgeInsets.symmetric(vertical: 14),
                decoration: BoxDecoration(color: surfaceOf(context), borderRadius: BorderRadius.circular(22), border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
                child: Row(children: [
                  for (final s in _outcomes)
                    Expanded(
                      child: Column(children: [
                        CountUp(value: c.countOf(s), style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: s.color)),
                        const SizedBox(height: 3),
                        Text(_short(s), style: TextStyle(fontSize: 10, color: subtleOf(context), fontWeight: FontWeight.w600)),
                      ]),
                    ),
                ]),
              ),
            ),
          Expanded(child: body),
        ]);
      },
    );
  }
}

import 'dart:math' as math;
import 'package:flutter/material.dart';

import '../../core/state/alerts_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/alert_model.dart';
import 'alert_detail_page.dart';

/// ALERTS screen. Data: alertsController. Filters + search run on the device.
class AlertsPage extends StatefulWidget {
  const AlertsPage({super.key});
  @override
  State<AlertsPage> createState() => _AlertsPageState();
}

class _AlertsPageState extends State<AlertsPage> {
  String filter = 'All';
  String query = '';

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: alertsController,
      builder: (context, _) {
        final c = alertsController;
        final pendingCount = c.pending.length;
        final counts = {'All': c.alerts.length, 'Pending': pendingCount, 'Reviewed': c.alerts.length - pendingCount};
        final q = query.trim().toLowerCase();
        final filtered = c.alerts.where((a) {
          if (filter == 'Pending' && a.status != AlertStatus.pending) return false;
          if (filter == 'Reviewed' && a.status == AlertStatus.pending) return false;
          if (q.isEmpty) return true;
          return a.name.toLowerCase().contains(q) || a.id.toLowerCase().contains(q) || a.location.toLowerCase().contains(q);
        }).toList();

        Widget body;
        if (c.status == LoadStatus.loading && c.alerts.isEmpty) {
          body = const LoadingState();
        } else if (c.status == LoadStatus.error && c.alerts.isEmpty) {
          body = ErrorState(message: c.errorMessage ?? 'Please try again.', onRetry: c.load);
        } else if (filtered.isEmpty) {
          body = const EmptyState(icon: Icons.inbox_outlined, title: 'No alerts here', message: 'New candidate suggestions will appear here.');
        } else {
          body = RefreshIndicator(
            color: violet,
            onRefresh: c.load,
            child: ListView.builder(
              key: ValueKey('$filter|$q'),
              physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 120),
              itemCount: filtered.length,
              itemBuilder: (_, i) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: FadeSlide(delay: math.min(i, 6) * 70, child: AlertCard(alert: filtered[i], onTap: () => openAlert(context, filtered[i]))),
              ),
            ),
          );
        }

        return Column(children: [
          const FadeSlide(child: PageHeader(title: 'Alerts', subtitle: 'AI-suggested candidates • Human review required')),
          const FadeSlide(delay: 60, child: DemoBanner()),
          FadeSlide(
            delay: 100,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
              child: TextField(
                onChanged: (v) => setState(() => query = v),
                decoration: InputDecoration(
                  hintText: 'Search by name, ID or location',
                  prefixIcon: const Icon(Icons.search_rounded),
                  contentPadding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
                  suffixIcon: query.isEmpty ? null : IconButton(icon: const Icon(Icons.close_rounded), onPressed: () => setState(() => query = '')),
                ),
              ),
            ),
          ),
          FadeSlide(
            delay: 140,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 14),
              child: Row(children: [
                for (final f in ['All', 'Pending', 'Reviewed'])
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: GestureDetector(
                      onTap: () => setState(() => filter = f),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        curve: Curves.easeOut,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
                        decoration: BoxDecoration(
                          gradient: filter == f ? const LinearGradient(colors: [violet, plum]) : null,
                          color: filter == f ? null : surfaceOf(context),
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(color: filter == f ? Colors.transparent : lineOf(context)),
                          boxShadow: filter == f ? [BoxShadow(color: violet.withValues(alpha: .32), blurRadius: 14, offset: const Offset(0, 5))] : [],
                        ),
                        child: Row(mainAxisSize: MainAxisSize.min, children: [
                          Text(f, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5, color: filter == f ? Colors.white : subtleOf(context))),
                          const SizedBox(width: 7),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                            decoration: BoxDecoration(color: filter == f ? Colors.white.withValues(alpha: .22) : tintOf(context), borderRadius: BorderRadius.circular(10)),
                            child: Text('${counts[f]}', style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: filter == f ? Colors.white : accentOf(context))),
                          ),
                        ]),
                      ),
                    ),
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

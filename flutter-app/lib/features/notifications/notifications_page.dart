import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';

/// Simple view model for one notification row.
class NotificationItem {
  const NotificationItem({required this.title, required this.body, required this.time, required this.color, required this.icon, this.unread = false});
  final String title, body, time;
  final Color color;
  final IconData icon;
  final bool unread;
}

/// NOTIFICATIONS screen.
/// INTEGRATION: replace [_sample] with items received from FCM / GET /notifications.
const List<NotificationItem> _sample = [
  NotificationItem(title: 'New possible match', body: 'Candidate A-104 • Main Gate • Zone 02', time: '10:42 AM', color: coral, icon: Icons.warning_amber_rounded, unread: true),
  NotificationItem(title: 'New candidate suggestion', body: 'Candidate B-218 • North Corridor', time: '10:18 AM', color: amber, icon: Icons.person_search_outlined, unread: true),
  NotificationItem(title: 'Review recorded', body: 'Candidate C-032 • Verification saved', time: '09:56 AM', color: green, icon: Icons.task_alt_rounded),
];

class NotificationsPage extends StatelessWidget {
  const NotificationsPage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Notifications')),
        body: SoftBackdrop(
          child: ListView(physics: const BouncingScrollPhysics(), padding: const EdgeInsets.all(20), children: [
            const DemoBanner(margin: EdgeInsets.only(bottom: 16)),
            for (int i = 0; i < _sample.length; i++) ...[
              FadeSlide(delay: 60 + i * 80, child: _NotificationTile(item: _sample[i])),
              const SizedBox(height: 12),
            ],
            const SizedBox(height: 10),
            FadeSlide(
              delay: 320,
              child: Text('Push notifications are represented by sample in-app events. FCM integration will be connected to the backend later.', textAlign: TextAlign.center, style: TextStyle(color: subtleOf(context), fontSize: 11, height: 1.4)),
            ),
          ]),
        ),
      );
}

class _NotificationTile extends StatelessWidget {
  const _NotificationTile({required this.item});
  final NotificationItem item;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(color: surfaceOf(context), borderRadius: BorderRadius.circular(20), border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
        child: Row(children: [
          Container(
            width: 46,
            height: 46,
            decoration: BoxDecoration(color: item.color.withValues(alpha: .14), borderRadius: BorderRadius.circular(15)),
            child: Icon(item.icon, color: item.color, size: 23),
          ),
          const SizedBox(width: 13),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(item.title, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: textOf(context))),
              const SizedBox(height: 3),
              Text(item.body, style: TextStyle(fontSize: 11.5, color: subtleOf(context))),
            ]),
          ),
          const SizedBox(width: 8),
          Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Text(item.time, style: TextStyle(fontSize: 9.5, color: subtleOf(context))),
            const SizedBox(height: 8),
            if (item.unread) Container(width: 8, height: 8, decoration: BoxDecoration(color: item.color, shape: BoxShape.circle)) else const SizedBox(height: 8),
          ]),
        ]),
      );
}

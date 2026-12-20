import 'dart:math' as math;
import 'package:flutter/material.dart';

import '../../core/state/alerts_controller.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/alert_model.dart';
import '../alerts/alert_detail_page.dart';
import '../notifications/notifications_page.dart';

String _greeting() {
  final h = DateTime.now().hour;
  return h < 12 ? 'Good morning' : (h < 17 ? 'Good afternoon' : 'Good evening');
}

String _dateLabel() {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  final d = DateTime.now();
  return '${days[d.weekday - 1]}, ${d.day} ${months[d.month - 1]} ${d.year}';
}

/// HOME screen. Data: alertsController (counts + latest alerts).
class DashboardPage extends StatelessWidget {
  const DashboardPage({super.key, required this.onOpenAlerts});
  final VoidCallback onOpenAlerts;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: alertsController,
      builder: (context, _) {
        final c = alertsController;
        if (c.status == LoadStatus.loading && c.alerts.isEmpty) return const LoadingState();
        if (c.status == LoadStatus.error && c.alerts.isEmpty) {
          return ErrorState(message: c.errorMessage ?? 'Please try again.', onRetry: c.load);
        }
        final pending = c.pending.length;
        final reviewed = c.alerts.length - pending;
        final recent = c.alerts.take(3).toList();

        return RefreshIndicator(
          color: violet,
          onRefresh: c.load,
          child: CustomScrollView(
            physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
            slivers: [
              SliverToBoxAdapter(
                child: FadeSlide(
                  child: PageHeader(
                    leading: Container(
                      width: 48,
                      height: 48,
                      decoration: const BoxDecoration(shape: BoxShape.circle, gradient: LinearGradient(colors: [violet, plum])),
                      child: const Icon(Icons.person, color: Colors.white),
                    ),
                    title: '${_greeting()}, Officer',
                    subtitle: '${_dateLabel()}  •  ${officerSession.zone}',
                    trailing: GestureDetector(
                      onTap: () => Navigator.push(context, smoothRoute(const NotificationsPage())),
                      child: Container(
                        width: 46,
                        height: 46,
                        decoration: BoxDecoration(color: surfaceOf(context), shape: BoxShape.circle, border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
                        child: Stack(alignment: Alignment.center, children: [
                          Icon(Icons.notifications_none_rounded, size: 24, color: textOf(context)),
                          if (pending > 0) const Positioned(right: 6, top: 6, child: PulseDot(color: coral, size: 7)),
                        ]),
                      ),
                    ),
                  ),
                ),
              ),
              const SliverToBoxAdapter(child: FadeSlide(delay: 80, child: DemoBanner())),
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                sliver: SliverToBoxAdapter(child: FadeSlide(delay: 160, child: _HeroCard(pending: pending, total: c.alerts.length, zones: officerSession.assignedZones))),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 22, 20, 8),
                sliver: SliverToBoxAdapter(child: FadeSlide(delay: 240, child: SectionTitle('Overview', action: 'View alerts', onAction: onOpenAlerts))),
              ),
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                sliver: SliverGrid(
                  delegate: SliverChildListDelegate([
                    FadeSlide(delay: 300, child: StatCard(label: 'Pending review', value: pending, icon: Icons.pending_actions, tint: amber)),
                    FadeSlide(delay: 380, child: StatCard(label: 'Reviewed today', value: reviewed, icon: Icons.fact_check_outlined, tint: green)),
                    FadeSlide(delay: 460, child: StatCard(label: 'High priority', value: c.highPriorityCount, icon: Icons.priority_high_rounded, tint: coral)),
                    FadeSlide(delay: 540, child: StatCard(label: 'Assigned zones', value: officerSession.assignedZones, icon: Icons.location_on_outlined, tint: violet)),
                  ]),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2, mainAxisSpacing: 12, crossAxisSpacing: 12, childAspectRatio: 1.35),
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 18, 20, 0),
                sliver: SliverToBoxAdapter(child: FadeSlide(delay: 600, child: const _OutcomeBar())),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 22, 20, 8),
                sliver: SliverToBoxAdapter(child: FadeSlide(delay: 660, child: SectionTitle('Recent alerts', action: 'See all', onAction: onOpenAlerts))),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 0, 20, 120),
                sliver: recent.isEmpty
                    ? const SliverToBoxAdapter(child: EmptyState(icon: Icons.inbox_outlined, title: 'No alerts yet', message: 'New candidate suggestions will appear here.'))
                    : SliverList(
                        delegate: SliverChildBuilderDelegate(
                          (context, i) => Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: FadeSlide(delay: 720 + i * 90, child: AlertCard(alert: recent[i], onTap: () => openAlert(context, recent[i]))),
                          ),
                          childCount: recent.length,
                        ),
                      ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class StatCard extends StatelessWidget {
  const StatCard({super.key, required this.label, required this.value, required this.icon, required this.tint});
  final String label;
  final int value;
  final IconData icon;
  final Color tint;
  @override
  Widget build(BuildContext context) => Container(
        decoration: BoxDecoration(color: surfaceOf(context), borderRadius: BorderRadius.circular(22), border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(22),
          child: Stack(children: [
            Positioned(right: -22, bottom: -26, child: Icon(icon, size: 90, color: tint.withValues(alpha: .08))),
            Padding(
              padding: const EdgeInsets.all(15),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(color: tint.withValues(alpha: .14), borderRadius: BorderRadius.circular(12)),
                  child: Icon(icon, color: tint, size: 19),
                ),
                Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  CountUp(value: value, style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, height: 1, color: textOf(context))),
                  const SizedBox(height: 4),
                  Text(label, style: TextStyle(fontSize: 11, color: subtleOf(context), fontWeight: FontWeight.w600)),
                ]),
              ]),
            ),
          ]),
        ),
      );
}

/// NEW: stacked bar showing how reviewed alerts were classified.
class _OutcomeBar extends StatelessWidget {
  const _OutcomeBar();
  @override
  Widget build(BuildContext context) {
    final c = alertsController;
    const outcomes = [AlertStatus.confirmed, AlertStatus.falseMatch, AlertStatus.inconclusive, AlertStatus.unable];
    final total = outcomes.fold<int>(0, (s, o) => s + c.countOf(o));
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: surfaceOf(context), borderRadius: BorderRadius.circular(22), border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Review outcomes', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: textOf(context))),
        const SizedBox(height: 12),
        if (total == 0)
          Text('No reviews completed yet.', style: TextStyle(fontSize: 12, color: subtleOf(context)))
        else ...[
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: SizedBox(
              height: 10,
              child: Row(children: [
                for (final o in outcomes)
                  if (c.countOf(o) > 0) Expanded(flex: c.countOf(o), child: Container(color: o.color)),
              ]),
            ),
          ),
          const SizedBox(height: 12),
          Wrap(spacing: 14, runSpacing: 6, children: [
            for (final o in outcomes)
              if (c.countOf(o) > 0)
                Row(mainAxisSize: MainAxisSize.min, children: [
                  Container(width: 8, height: 8, decoration: BoxDecoration(color: o.color, shape: BoxShape.circle)),
                  const SizedBox(width: 5),
                  Text('${o.label} ${c.countOf(o)}', style: TextStyle(fontSize: 11, color: subtleOf(context), fontWeight: FontWeight.w600)),
                ]),
          ]),
        ],
      ]),
    );
  }
}

class _HeroCard extends StatelessWidget {
  const _HeroCard({required this.pending, required this.total, required this.zones});
  final int pending, total, zones;

  @override
  Widget build(BuildContext context) => Container(
        decoration: BoxDecoration(
          gradient: const LinearGradient(colors: [violet, plum], begin: Alignment.topLeft, end: Alignment.bottomRight),
          borderRadius: BorderRadius.circular(28),
          boxShadow: [BoxShadow(color: plum.withValues(alpha: .38), blurRadius: 30, offset: const Offset(0, 14))],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(28),
          child: Stack(children: [
            const Positioned(right: -55, top: -55, child: _Radar(size: 200)),
            Positioned(left: -50, bottom: -70, child: Container(width: 160, height: 160, decoration: BoxDecoration(shape: BoxShape.circle, color: Colors.white.withValues(alpha: .06)))),
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  const Icon(Icons.shield_outlined, color: Colors.white70, size: 18),
                  const SizedBox(width: 7),
                  const Text('OFFICER WORKSPACE', style: TextStyle(color: Colors.white70, fontSize: 10, letterSpacing: 1.4, fontWeight: FontWeight.w800)),
                  const Spacer(),
                  Container(
                    padding: const EdgeInsets.fromLTRB(6, 2, 10, 2),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: .16), borderRadius: BorderRadius.circular(20)),
                    child: const Row(mainAxisSize: MainAxisSize.min, children: [
                      PulseDot(color: mint, size: 6),
                      Text('DEMO LIVE', style: TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w800, letterSpacing: .5)),
                    ]),
                  ),
                ]),
                const SizedBox(height: 18),
                const Text('Review with care.', style: TextStyle(color: Colors.white, fontSize: 26, fontWeight: FontWeight.w900, letterSpacing: -.6)),
                const SizedBox(height: 6),
                const Text('AI suggestions are not identity confirmation. Every candidate requires human review.', style: TextStyle(color: Colors.white70, fontSize: 12.5, height: 1.45)),
                const SizedBox(height: 18),
                Container(
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  decoration: BoxDecoration(color: Colors.white.withValues(alpha: .13), borderRadius: BorderRadius.circular(18), border: Border.all(color: Colors.white.withValues(alpha: .14))),
                  child: Row(children: [
                    Expanded(child: HeroMetric(value: pending, label: 'Awaiting review')),
                    Container(width: 1, height: 36, color: Colors.white24),
                    Expanded(child: HeroMetric(value: total, label: 'Total alerts')),
                    Container(width: 1, height: 36, color: Colors.white24),
                    Expanded(child: HeroMetric(value: zones, label: 'Zones assigned')),
                  ]),
                ),
              ]),
            ),
          ]),
        ),
      );
}

class _Radar extends StatefulWidget {
  const _Radar({required this.size});
  final double size;
  @override
  State<_Radar> createState() => _RadarState();
}

class _RadarState extends State<_Radar> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(seconds: 4))..repeat();
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => RepaintBoundary(
        child: AnimatedBuilder(animation: c, builder: (_, __) => CustomPaint(size: Size(widget.size, widget.size), painter: _RadarPainter(c.value))),
      );
}

class _RadarPainter extends CustomPainter {
  _RadarPainter(this.t);
  final double t;
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.width / 2;
    final ring = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = Colors.white.withValues(alpha: .14);
    for (int i = 1; i <= 4; i++) {
      canvas.drawCircle(c, r * i / 4, ring);
    }
    canvas.drawLine(Offset(c.dx - r, c.dy), Offset(c.dx + r, c.dy), ring);
    canvas.drawLine(Offset(c.dx, c.dy - r), Offset(c.dx, c.dy + r), ring);
    canvas.drawCircle(
      c,
      r,
      Paint()
        ..shader = SweepGradient(
          colors: [Colors.transparent, Colors.white.withValues(alpha: .34)],
          stops: const [.72, 1.0],
          transform: GradientRotation(t * 2 * math.pi),
        ).createShader(Rect.fromCircle(center: c, radius: r)),
    );
    const blips = [Offset(.30, -.35), Offset(-.45, .20), Offset(.15, .55), Offset(-.20, -.62)];
    for (int i = 0; i < blips.length; i++) {
      final a = .25 + .55 * (.5 + .5 * math.sin(t * 2 * math.pi + i * 1.7));
      canvas.drawCircle(c + Offset(blips[i].dx * r, blips[i].dy * r), 3, Paint()..color = Colors.white.withValues(alpha: a));
    }
  }

  @override
  bool shouldRepaint(covariant _RadarPainter old) => old.t != t;
}

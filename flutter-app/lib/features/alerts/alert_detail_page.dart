import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/state/alerts_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/alert_model.dart';
import '../../core/storage/secure_storage.dart';
import 'widgets/face_mesh_painter.dart';

void openAlert(BuildContext context, AlertModel a) => Navigator.push(context, smoothRoute(AlertDetailPage(alert: a)));

/// ALERT DETAIL + officer verification.
/// Data in: AlertModel. Data out: alertsController.submitReview(id, outcome, notes).
class AlertDetailPage extends StatefulWidget {
  const AlertDetailPage({super.key, required this.alert});
  final AlertModel alert;
  @override
  State<AlertDetailPage> createState() => _AlertDetailPageState();
}

class _AlertDetailPageState extends State<AlertDetailPage> {
  bool revealed = false;
  bool submitting = false;
  AlertStatus? selected;
  late final TextEditingController notes;

  static const outcomes = [AlertStatus.confirmed, AlertStatus.falseMatch, AlertStatus.inconclusive, AlertStatus.unable];

  @override
  void initState() {
    super.initState();
    selected = const {AlertStatus.confirmed, AlertStatus.falseMatch, AlertStatus.inconclusive, AlertStatus.unable}.contains(widget.alert.status) ? widget.alert.status : null;
    notes = TextEditingController(text: widget.alert.notes);
  }

  @override
  void dispose() {
    notes.dispose();
    super.dispose();
  }

  void _toggleReveal() {
    setState(() => revealed = !revealed);
    if (revealed) {
      // Audit trail: backend records that this officer viewed the images.
      alertsController.logImageReveal(widget.alert.id).catchError((_) {});
    }
  }

  Future<void> _submit() async {
    final outcome = selected;
    if (outcome == null || submitting) return;

    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        icon: Icon(outcome.icon, color: outcome.color, size: 32),
        title: const Text('Submit verification?', textAlign: TextAlign.center),
        content: Text('Outcome: ${outcome.label}\nThis is recorded in the audit trail.', textAlign: TextAlign.center),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
        actionsAlignment: MainAxisAlignment.center,
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Submit')),
        ],
      ),
    );
    if (ok != true || !mounted) return;

    setState(() => submitting = true);
    try {
      await alertsController.submitReview(id: widget.alert.id, outcome: outcome, notes: notes.text.trim());
      if (!mounted) return;
      HapticFeedback.mediumImpact();
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Verification saved.')));
      Navigator.pop(context);
    } catch (e) {
      if (!mounted) return;
      final msg = e.toString().replaceFirst('Exception: ', '');
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Could not save: $msg')));
    } finally {
      if (mounted) setState(() => submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.alert;
    return Scaffold(
      appBar: AppBar(title: Text('Alert ${a.id}')),
      body: SoftBackdrop(
        child: ListView(
          physics: const BouncingScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 6, 20, 32),
          children: [
            FadeSlide(
              child: Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [violet, plum], begin: Alignment.topLeft, end: Alignment.bottomRight),
                  borderRadius: BorderRadius.circular(26),
                  boxShadow: [BoxShadow(color: plum.withValues(alpha: .35), blurRadius: 26, offset: const Offset(0, 12))],
                ),
                child: Row(children: [
                  ScoreRing(score: a.score, size: 84, stroke: 7, light: true),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                        decoration: BoxDecoration(color: Colors.white.withValues(alpha: .18), borderRadius: BorderRadius.circular(20)),
                        child: Text(a.priority.label, style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w800, letterSpacing: .8)),
                      ),
                      const SizedBox(height: 8),
                      Text(a.name, style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w900, letterSpacing: -.4)),
                      const SizedBox(height: 3),
                      const Text('Similarity score • not a probability', style: TextStyle(color: Colors.white70, fontSize: 11.5)),
                    ]),
                  ),
                ]),
              ),
            ),
            const SizedBox(height: 14),
            FadeSlide(
              delay: 100,
              child: Container(
                padding: const EdgeInsets.all(13),
                decoration: BoxDecoration(color: tintOf(context).withValues(alpha: .75), borderRadius: BorderRadius.circular(16)),
                child: Row(children: [
                  Icon(Icons.verified_user_outlined, color: accentOf(context), size: 19),
                  const SizedBox(width: 10),
                  Expanded(child: Text('Possible match only. AI output is a lead, not proof of identity or wrongdoing.', style: TextStyle(color: accentOf(context), fontSize: 11.5, fontWeight: FontWeight.w700, height: 1.35))),
                ]),
              ),
            ),
            const SizedBox(height: 22),
            FadeSlide(delay: 180, child: _Label('PHOTO COMPARISON')),
            const SizedBox(height: 10),
            FadeSlide(
              delay: 220,
              child: Stack(alignment: Alignment.center, children: [
                Row(children: [
                  Expanded(child: _PhotoPanel(label: 'CAPTURED IMAGE', revealed: revealed, imageUrl: a.capturedImageUrl)),
                  const SizedBox(width: 12),
                  Expanded(child: _PhotoPanel(label: 'REFERENCE IMAGE', revealed: revealed, imageUrl: a.referenceImageUrl)),
                ]),
                Container(
                  width: 42,
                  height: 42,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    gradient: const LinearGradient(colors: [violet, plum]),
                    border: Border.all(color: Theme.of(context).scaffoldBackgroundColor, width: 3.5),
                    boxShadow: [BoxShadow(color: violet.withValues(alpha: .4), blurRadius: 12)],
                  ),
                  child: const Icon(Icons.compare_arrows_rounded, color: Colors.white, size: 21),
                ),
              ]),
            ),
            const SizedBox(height: 12),
            FadeSlide(
              delay: 260,
              child: SizedBox(
                height: 48,
                child: OutlinedButton.icon(
                  onPressed: _toggleReveal,
                  icon: AnimatedSwitcher(duration: const Duration(milliseconds: 250), child: Icon(revealed ? Icons.visibility_off_outlined : Icons.visibility_outlined, key: ValueKey(revealed))),
                  label: Text(revealed ? 'Hide images' : 'Reveal images', style: const TextStyle(fontWeight: FontWeight.w800)),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: accentOf(context),
                    side: BorderSide(color: isDarkOf(context) ? Colors.white24 : lavender, width: 1.5),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 22),
            FadeSlide(
              delay: 300,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                decoration: BoxDecoration(color: surfaceOf(context), borderRadius: BorderRadius.circular(22), border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
                child: Column(children: [
                  _DetailRow(icon: Icons.person_search_outlined, label: 'Candidate record', value: a.name),
                  _DetailRow(icon: Icons.insights_outlined, label: 'Similarity score', value: '${(a.score * 100).round()}%  •  Not a probability'),
                  _DetailRow(icon: Icons.place_outlined, label: 'Camera location', value: a.location),
                  _DetailRow(icon: Icons.videocam_outlined, label: 'Camera ID', value: a.camera),
                  _DetailRow(icon: Icons.schedule, label: 'Timestamp', value: a.time),
                  _DetailRow(icon: Icons.folder_special_outlined, label: 'Record classification', value: a.classification, last: true),
                ]),
              ),
            ),
            const SizedBox(height: 16),
            const FadeSlide(delay: 340, child: _ZoneMap()),
            const SizedBox(height: 26),
            FadeSlide(
              delay: 380,
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Officer verification', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w900, letterSpacing: -.3, color: textOf(context))),
                const SizedBox(height: 4),
                Text('Select an outcome based on your independent review.', style: TextStyle(color: subtleOf(context), fontSize: 12)),
              ]),
            ),
            const SizedBox(height: 14),
            for (final s in outcomes)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: _OutcomeTile(
                  status: s,
                  selected: selected == s,
                  onTap: () {
                    HapticFeedback.selectionClick();
                    setState(() => selected = s);
                  },
                ),
              ),
            const SizedBox(height: 4),
            TextField(
              controller: notes,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Officer notes (optional)', hintText: 'Add observations or context...', alignLabelWithHint: true),
            ),
            const SizedBox(height: 16),
            GradientButton(
              label: 'Submit verification',
              icon: Icons.check_rounded,
              loading: submitting,
              onPressed: selected == null || submitting ? null : _submit,
            ),
            const SizedBox(height: 12),
            Text('Your verification is recorded in the audit trail. No enforcement action is taken by this app.', textAlign: TextAlign.center, style: TextStyle(fontSize: 10.5, color: subtleOf(context))),
          ],
        ),
      ),
    );
  }
}

class _Label extends StatelessWidget {
  const _Label(this.text);
  final String text;
  @override
  Widget build(BuildContext context) => Text(text, style: TextStyle(fontSize: 10, letterSpacing: 1.5, fontWeight: FontWeight.w800, color: subtleOf(context)));
}

class _PhotoPanel extends StatelessWidget {
  const _PhotoPanel({required this.label, required this.revealed, this.imageUrl});
  final String label;
  final bool revealed;
  final String? imageUrl;

  @override
  Widget build(BuildContext context) {
    final hasImage = imageUrl != null && imageUrl!.isNotEmpty;
    return Container(
      height: 175,
      decoration: BoxDecoration(
        gradient: LinearGradient(colors: [tintOf(context), tintOf(context).withValues(alpha: .4)], begin: Alignment.topLeft, end: Alignment.bottomRight),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: lineOf(context)),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: Stack(children: [
          Positioned.fill(
            child: TweenAnimationBuilder<double>(
              tween: Tween<double>(end: revealed ? 0 : 9),
              duration: const Duration(milliseconds: 500),
              curve: Curves.easeOut,
              builder: (_, s, child) => s < .05 ? child! : ImageFiltered(imageFilter: ImageFilter.blur(sigmaX: s, sigmaY: s), child: child),
              child: CustomPaint(painter: FaceMeshPainter(.7)),
            ),
          ),
          // INTEGRATION: real image from the backend, shown only after the officer reveals it.
          if (revealed && hasImage)
            Positioned.fill(
              child: FutureBuilder<String?>(
                future: SecureStorage.getToken(),
                builder: (context, snapshot) {
                  final token = snapshot.data;
                  if (snapshot.connectionState != ConnectionState.done) {
                    return const Center(child: CircularProgressIndicator(strokeWidth: 2));
                  }
                  return Image.network(
                    imageUrl!,
                    fit: BoxFit.cover,
                    headers: token == null ? const {} : {'Authorization': 'Bearer $token'},
                    errorBuilder: (_, __, ___) => const Center(
                      child: Icon(Icons.broken_image_outlined, color: Colors.grey, size: 30),
                    ),
                  );
                },
              ),
            ),
          Positioned(
            left: 9,
            top: 9,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
              decoration: BoxDecoration(color: Colors.white.withValues(alpha: .9), borderRadius: BorderRadius.circular(9)),
              child: Text(label, style: const TextStyle(fontSize: 8, color: plum, fontWeight: FontWeight.w800, letterSpacing: .4)),
            ),
          ),
          Positioned.fill(
            child: AnimatedOpacity(
              opacity: revealed ? 0 : 1,
              duration: const Duration(milliseconds: 350),
              child: Center(
                child: Container(
                  width: 46,
                  height: 46,
                  decoration: BoxDecoration(shape: BoxShape.circle, color: Colors.white.withValues(alpha: .85), boxShadow: [BoxShadow(color: violet.withValues(alpha: .25), blurRadius: 14)]),
                  child: const Icon(Icons.lock_outline, color: plum, size: 23),
                ),
              ),
            ),
          ),
          if (!hasImage)
            Positioned(
              left: 0,
              right: 0,
              bottom: 10,
              child: AnimatedOpacity(
                opacity: revealed ? 1 : 0,
                duration: const Duration(milliseconds: 400),
                child: const Text('SYNTHETIC DEMO IMAGE', textAlign: TextAlign.center, style: TextStyle(color: plum, fontSize: 8.5, fontWeight: FontWeight.w800, letterSpacing: 1)),
              ),
            ),
        ]),
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.icon, required this.label, required this.value, this.last = false});
  final IconData icon;
  final String label, value;
  final bool last;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(border: last ? null : Border(bottom: BorderSide(color: lineOf(context)))),
        child: Row(children: [
          Container(
            width: 34,
            height: 34,
            decoration: BoxDecoration(color: tintOf(context), borderRadius: BorderRadius.circular(11)),
            child: Icon(icon, size: 17, color: accentOf(context)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(label, style: TextStyle(color: subtleOf(context), fontSize: 10.5, fontWeight: FontWeight.w600)),
              const SizedBox(height: 2),
              Text(value, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: textOf(context))),
            ]),
          ),
        ]),
      );
}

class _OutcomeTile extends StatelessWidget {
  const _OutcomeTile({required this.status, required this.selected, required this.onTap});
  final AlertStatus status;
  final bool selected;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final c = status.color;
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeOut,
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: selected ? c.withValues(alpha: .12) : surfaceOf(context),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: selected ? c : lineOf(context), width: selected ? 1.6 : 1),
          boxShadow: selected ? [BoxShadow(color: c.withValues(alpha: .20), blurRadius: 16, offset: const Offset(0, 6))] : [],
        ),
        child: Row(children: [
          AnimatedContainer(
            duration: const Duration(milliseconds: 250),
            width: 38,
            height: 38,
            decoration: BoxDecoration(color: selected ? c : c.withValues(alpha: .13), borderRadius: BorderRadius.circular(12)),
            child: Icon(status.icon, color: selected ? Colors.white : c, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(status.label, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: textOf(context))),
              const SizedBox(height: 2),
              Text(status.hint, style: TextStyle(fontSize: 11, color: subtleOf(context))),
            ]),
          ),
          AnimatedScale(
            scale: selected ? 1 : 0,
            duration: const Duration(milliseconds: 250),
            curve: Curves.easeOutBack,
            child: Icon(Icons.check_circle, color: c, size: 22),
          ),
        ]),
      ),
    );
  }
}

class _ZoneMap extends StatefulWidget {
  const _ZoneMap();
  @override
  State<_ZoneMap> createState() => _ZoneMapState();
}

class _ZoneMapState extends State<_ZoneMap> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 2200))..repeat();
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final dark = isDarkOf(context);
    return Container(
      height: 150,
      decoration: BoxDecoration(color: tintOf(context).withValues(alpha: dark ? 1 : .6), borderRadius: BorderRadius.circular(22), border: Border.all(color: lineOf(context))),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(22),
        child: Stack(children: [
          Positioned.fill(child: AnimatedBuilder(animation: c, builder: (_, __) => CustomPaint(painter: _ZoneMapPainter(c.value, dark)))),
          Positioned(
            left: 14,
            top: 12,
            child: Row(children: [
              Icon(Icons.map_outlined, size: 14, color: accentOf(context)),
              const SizedBox(width: 6),
              Text('ZONE MAP', style: TextStyle(fontSize: 9, color: accentOf(context), fontWeight: FontWeight.w800, letterSpacing: 1)),
            ]),
          ),
          Positioned(right: 14, bottom: 11, child: Text('Location is illustrative', style: TextStyle(fontSize: 9, color: subtleOf(context)))),
        ]),
      ),
    );
  }
}

class _ZoneMapPainter extends CustomPainter {
  _ZoneMapPainter(this.t, this.dark);
  final double t;
  final bool dark;
  @override
  void paint(Canvas canvas, Size size) {
    final road = Paint()
      ..color = Colors.white.withValues(alpha: dark ? .08 : .75)
      ..strokeWidth = 9
      ..strokeCap = StrokeCap.round;
    for (int i = 1; i <= 3; i++) {
      canvas.drawLine(Offset(size.width * i / 4, 0), Offset(size.width * i / 4, size.height), road);
    }
    canvas.drawLine(Offset(0, size.height * .35), Offset(size.width, size.height * .35), road);
    canvas.drawLine(Offset(0, size.height * .78), Offset(size.width, size.height * .78), road);
    canvas.drawLine(Offset(0, size.height), Offset(size.width, 0), road..strokeWidth = 6);

    final pin = Offset(size.width * .5, size.height * .52);
    canvas.drawCircle(pin, 10 + 34 * t, Paint()..color = coral.withValues(alpha: (1 - t) * .35));
    canvas.drawCircle(pin, 9, Paint()..color = Colors.white);
    canvas.drawCircle(pin, 6.5, Paint()..color = coral);
  }

  @override
  bool shouldRepaint(covariant _ZoneMapPainter old) => old.t != t || old.dark != dark;
}

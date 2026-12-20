import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';

import '../../data/models/alert_model.dart';
import '../theme/app_colors.dart';

// ------------------------------ NAVIGATION -----------------------------------

Route<T> smoothRoute<T>(Widget page) => PageRouteBuilder<T>(
  transitionDuration: const Duration(milliseconds: 380),
  reverseTransitionDuration: const Duration(milliseconds: 300),
  pageBuilder: (_, __, ___) => page,
  transitionsBuilder: (_, anim, __, child) {
    final curved = CurvedAnimation(parent: anim, curve: Curves.easeOutCubic);
    return FadeTransition(
      opacity: curved,
      child: SlideTransition(
        position: Tween<Offset>(begin: const Offset(0, .05), end: Offset.zero).animate(curved),
        child: child,
      ),
    );
  },
);

// ------------------------------ ANIMATION UTILITIES --------------------------

class FadeSlide extends StatefulWidget {
  const FadeSlide({super.key, required this.child, this.delay = 0});
  final Widget child;
  final int delay;
  @override
  State<FadeSlide> createState() => _FadeSlideState();
}

class _FadeSlideState extends State<FadeSlide> {
  bool show = false;
  Timer? timer;
  @override
  void initState() {
    super.initState();
    timer = Timer(Duration(milliseconds: widget.delay), () {
      if (mounted) setState(() => show = true);
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedOpacity(
    opacity: show ? 1 : 0,
    duration: const Duration(milliseconds: 550),
    curve: Curves.easeOut,
    child: AnimatedSlide(
      offset: show ? Offset.zero : const Offset(0, .12),
      duration: const Duration(milliseconds: 600),
      curve: Curves.easeOutCubic,
      child: widget.child,
    ),
  );
}

class CountUp extends StatelessWidget {
  const CountUp({super.key, required this.value, this.style, this.pad = 2});
  final int value;
  final TextStyle? style;
  final int pad;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
    tween: Tween<double>(begin: 0, end: value.toDouble()),
    duration: const Duration(milliseconds: 900),
    curve: Curves.easeOutCubic,
    builder: (_, v, __) => Text(v.round().toString().padLeft(pad, '0'), style: style),
  );
}

class PulseDot extends StatefulWidget {
  const PulseDot({super.key, required this.color, this.size = 7});
  final Color color;
  final double size;
  @override
  State<PulseDot> createState() => _PulseDotState();
}

class _PulseDotState extends State<PulseDot> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1500))..repeat();
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.size;
    return SizedBox(
      width: s * 2.6,
      height: s * 2.6,
      child: AnimatedBuilder(
        animation: c,
        builder: (_, __) => Stack(alignment: Alignment.center, children: [
          Container(
            width: s + s * 1.6 * c.value,
            height: s + s * 1.6 * c.value,
            decoration: BoxDecoration(shape: BoxShape.circle, color: widget.color.withValues(alpha: (1 - c.value) * .45)),
          ),
          Container(width: s, height: s, decoration: BoxDecoration(shape: BoxShape.circle, color: widget.color)),
        ]),
      ),
    );
  }
}

// ------------------------------ BACKDROP -------------------------------------

class SoftBackdrop extends StatelessWidget {
  const SoftBackdrop({super.key, required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) {
    final dark = isDarkOf(context);
    return Stack(children: [
      Positioned(top: -130, right: -100, child: _Blob(size: 320, color: violet.withValues(alpha: dark ? .30 : .17))),
      Positioned(top: 330, left: -170, child: _Blob(size: 320, color: lightViolet.withValues(alpha: dark ? .16 : .30))),
      Positioned(bottom: -150, right: -120, child: _Blob(size: 300, color: violet.withValues(alpha: dark ? .18 : .10))),
      Positioned.fill(child: child),
    ]);
  }
}

class _Blob extends StatelessWidget {
  const _Blob({required this.size, required this.color});
  final double size;
  final Color color;
  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(colors: [color, color.withValues(alpha: 0)])),
  );
}

// ------------------------------ LAYOUT PIECES --------------------------------

class PageHeader extends StatelessWidget {
  const PageHeader({super.key, required this.title, this.subtitle, this.trailing, this.leading});
  final String title;
  final String? subtitle;
  final Widget? trailing, leading;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(20, 14, 20, 14),
    child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
      if (leading != null) ...[leading!, const SizedBox(width: 12)],
      Expanded(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(title, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w900, letterSpacing: -.6, color: textOf(context))),
          if (subtitle != null) ...[const SizedBox(height: 3), Text(subtitle!, style: TextStyle(color: subtleOf(context), fontSize: 12))],
        ]),
      ),
      if (trailing != null) trailing!,
    ]),
  );
}

class DemoBanner extends StatelessWidget {
  const DemoBanner({super.key, this.margin = const EdgeInsets.fromLTRB(20, 0, 20, 14)});
  final EdgeInsets margin;
  @override
  Widget build(BuildContext context) => Container(
    margin: margin,
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
    decoration: BoxDecoration(
      color: tintOf(context).withValues(alpha: .75),
      borderRadius: BorderRadius.circular(14),
      border: Border.all(color: violet.withValues(alpha: .12)),
    ),
    child: Row(children: [
      Icon(Icons.science_outlined, size: 16, color: accentOf(context)),
      const SizedBox(width: 8),
      Expanded(child: Text('DEMO MODE • Consenting volunteers and synthetic records only', style: TextStyle(color: accentOf(context), fontSize: 10, fontWeight: FontWeight.w700))),
    ]),
  );
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.title, {super.key, this.action, this.onAction});
  final String title;
  final String? action;
  final VoidCallback? onAction;
  @override
  Widget build(BuildContext context) => Row(children: [
    Expanded(child: Text(title, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, letterSpacing: -.3, color: textOf(context)))),
    if (action != null) TextButton(onPressed: onAction, child: Row(mainAxisSize: MainAxisSize.min, children: [Text(action!, style: const TextStyle(fontWeight: FontWeight.w700)), const Icon(Icons.chevron_right, size: 18)])),
  ]);
}

class AppPill extends StatelessWidget {
  const AppPill(this.text, this.color, {super.key, this.icon});
  final String text;
  final Color color;
  final IconData? icon;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
    decoration: BoxDecoration(color: color.withValues(alpha: .13), borderRadius: BorderRadius.circular(20)),
    child: Row(mainAxisSize: MainAxisSize.min, children: [
      if (icon != null) ...[Icon(icon, size: 11, color: color), const SizedBox(width: 4)],
      Text(text, style: TextStyle(color: color, fontSize: 9, fontWeight: FontWeight.w800, letterSpacing: .6)),
    ]),
  );
}

class StatusChip extends StatelessWidget {
  const StatusChip({super.key, required this.status});
  final AlertStatus status;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
    decoration: BoxDecoration(color: status.color.withValues(alpha: .13), borderRadius: BorderRadius.circular(20)),
    child: Row(mainAxisSize: MainAxisSize.min, children: [
      Icon(status.icon, size: 12, color: status.color),
      const SizedBox(width: 5),
      Text(status.label, style: TextStyle(color: status.color, fontSize: 10, fontWeight: FontWeight.w800)),
    ]),
  );
}

class HeroMetric extends StatelessWidget {
  const HeroMetric({super.key, required this.value, required this.label});
  final int value;
  final String label;
  @override
  Widget build(BuildContext context) => Column(children: [
    CountUp(value: value, style: const TextStyle(color: Colors.white, fontSize: 23, fontWeight: FontWeight.w900)),
    const SizedBox(height: 2),
    Text(label, style: const TextStyle(color: Colors.white70, fontSize: 9.5, fontWeight: FontWeight.w600)),
  ]);
}

// ------------------------------ SCORE RING -----------------------------------

class ScoreRing extends StatelessWidget {
  const ScoreRing({
    super.key,
    required this.score,
    this.size = 52,
    this.stroke = 5,
    this.light = false,
  });

  final double score, size, stroke;
  final bool light;

  @override
  Widget build(BuildContext context) {
    // Accept either a 0–1 fraction or a 0–100 percentage from the API.
    final normalizedScore = (score > 1 ? score / 100 : score).clamp(0.0, 1.0);

    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: normalizedScore),
      duration: const Duration(milliseconds: 1200),
      curve: Curves.easeOutCubic,
      builder: (_, v, __) => SizedBox(
        width: size,
        height: size,
        child: CustomPaint(
          painter: _RingPainter(v, stroke, light, isDarkOf(context)),
          child: Center(
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                (v * 100).toStringAsFixed(2),
                style: TextStyle(
                  fontSize: size * .27,
                  fontWeight: FontWeight.w900,
                  color: light ? Colors.white : accentOf(context),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.progress, this.stroke, this.light, this.dark);
  final double progress, stroke;
  final bool light, dark;
  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(stroke / 2);
    canvas.drawArc(
      rect,
      0,
      2 * math.pi,
      false,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = stroke
        ..color = light ? Colors.white.withValues(alpha: .22) : (dark ? Colors.white.withValues(alpha: .10) : lavender),
    );
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.round;
    if (light) {
      p.color = Colors.white;
    } else {
      p.shader = const SweepGradient(
        startAngle: 0,
        endAngle: 2 * math.pi,
        colors: [lightViolet, violet, plum],
        transform: GradientRotation(-math.pi / 2),
      ).createShader(Offset.zero & size);
    }
    canvas.drawArc(rect, -math.pi / 2, 2 * math.pi * progress, false, p);
  }

  @override
  bool shouldRepaint(covariant _RingPainter old) => old.progress != progress || old.light != light || old.dark != dark;
}

// ------------------------------ BUTTON ---------------------------------------

class GradientButton extends StatelessWidget {
  const GradientButton({super.key, required this.label, required this.onPressed, this.icon, this.loading = false});
  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final bool loading;
  @override
  Widget build(BuildContext context) {
    final enabled = onPressed != null || loading;
    return AnimatedOpacity(
      duration: const Duration(milliseconds: 250),
      opacity: enabled ? 1 : .45,
      child: Container(
        height: 54,
        width: double.infinity,
        decoration: BoxDecoration(
          gradient: const LinearGradient(colors: [violet, plum], begin: Alignment.topLeft, end: Alignment.bottomRight),
          borderRadius: BorderRadius.circular(16),
          boxShadow: enabled ? [BoxShadow(color: violet.withValues(alpha: .38), blurRadius: 20, offset: const Offset(0, 8))] : [],
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(16),
            onTap: onPressed,
            child: Center(
              child: loading
                  ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.4, color: Colors.white))
                  : Row(mainAxisSize: MainAxisSize.min, children: [
                Text(label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15)),
                if (icon != null) ...[const SizedBox(width: 8), Icon(icon, color: Colors.white, size: 19)],
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

// ------------------------------ STATES ---------------------------------------

class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.icon, required this.title, required this.message});
  final IconData icon;
  final String title, message;
  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(30),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        TweenAnimationBuilder<double>(
          tween: Tween<double>(begin: .6, end: 1),
          duration: const Duration(milliseconds: 700),
          curve: Curves.elasticOut,
          builder: (_, v, child) => Transform.scale(scale: v, child: child),
          child: Container(
            width: 84,
            height: 84,
            decoration: BoxDecoration(shape: BoxShape.circle, color: tintOf(context), boxShadow: [BoxShadow(color: violet.withValues(alpha: .18), blurRadius: 26)]),
            child: Icon(icon, size: 36, color: accentOf(context)),
          ),
        ),
        const SizedBox(height: 18),
        Text(title, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: textOf(context))),
        const SizedBox(height: 6),
        Text(message, textAlign: TextAlign.center, style: TextStyle(color: subtleOf(context), fontSize: 12.5)),
      ]),
    ),
  );
}

/// Shown when the backend call fails. [onRetry] reloads the data.
class ErrorState extends StatelessWidget {
  const ErrorState({super.key, required this.message, required this.onRetry});
  final String message;
  final VoidCallback onRetry;
  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(30),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        const Icon(Icons.cloud_off_rounded, size: 44, color: coral),
        const SizedBox(height: 14),
        Text('Could not load data', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: textOf(context))),
        const SizedBox(height: 6),
        Text(message, textAlign: TextAlign.center, style: TextStyle(color: subtleOf(context), fontSize: 12.5)),
        const SizedBox(height: 16),
        OutlinedButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh_rounded), label: const Text('Try again')),
      ]),
    ),
  );
}

class LoadingState extends StatelessWidget {
  const LoadingState({super.key});
  @override
  Widget build(BuildContext context) => const Center(child: CircularProgressIndicator(color: violet));
}

// ------------------------------ ALERT CARD -----------------------------------

class AlertCard extends StatelessWidget {
  const AlertCard({super.key, required this.alert, this.onTap});
  final AlertModel alert;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final high = alert.priority == AlertPriority.high;
    return Container(
      decoration: BoxDecoration(
        color: surfaceOf(context),
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: lineOf(context)),
        boxShadow: softShadow(context),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(22),
          onTap: onTap,
          child: Stack(children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 14, 14, 14),
              child: Row(children: [
                Stack(clipBehavior: Clip.none, children: [
                  Container(
                    width: 54,
                    height: 62,
                    decoration: BoxDecoration(
                      gradient: LinearGradient(colors: [tintOf(context), tintOf(context).withValues(alpha: .45)], begin: Alignment.topLeft, end: Alignment.bottomRight),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Icon(Icons.face_retouching_natural, color: violet, size: 28),
                  ),
                  Positioned(
                    right: -3,
                    top: -3,
                    child: Container(
                      width: 13,
                      height: 13,
                      decoration: BoxDecoration(color: alert.priority.color, shape: BoxShape.circle, border: Border.all(color: surfaceOf(context), width: 2.5)),
                    ),
                  ),
                ]),
                const SizedBox(width: 13),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Flexible(child: Text(alert.name, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14.5, color: textOf(context)))),
                      if (high) ...[const SizedBox(width: 6), const AppPill('HIGH', coral)],
                    ]),
                    const SizedBox(height: 5),
                    Row(children: [
                      Icon(Icons.place_outlined, size: 13, color: subtleOf(context)),
                      const SizedBox(width: 3),
                      Expanded(child: Text(alert.location, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, color: subtleOf(context)))),
                    ]),
                    const SizedBox(height: 9),
                    Wrap(
                      spacing: 8,
                      runSpacing: 5,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        StatusChip(status: alert.status),
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.schedule, size: 11, color: subtleOf(context)),
                            const SizedBox(width: 3),
                            ConstrainedBox(
                              constraints: const BoxConstraints(maxWidth: 115),
                              child: Text(
                                alert.time,
                                overflow: TextOverflow.ellipsis,
                                maxLines: 1,
                                style: TextStyle(fontSize: 10, color: subtleOf(context)),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ]),
                ),
                const SizedBox(width: 10),
                ScoreRing(score: alert.score),
              ]),
            ),
            Positioned(
              left: 0,
              top: 18,
              bottom: 18,
              child: Container(
                width: 4,
                decoration: BoxDecoration(color: alert.priority.color, borderRadius: const BorderRadius.horizontal(right: Radius.circular(4))),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}

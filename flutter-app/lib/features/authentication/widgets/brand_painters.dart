import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';

/// Shield + eye emblem.
class EmblemPainter extends CustomPainter {
  EmblemPainter({this.draw = 1, this.eye = 1, this.spin = 0, this.glow = 1});
  final double draw, eye, spin, glow;

  @override
  void paint(Canvas canvas, Size s) {
    final w = s.width, h = s.height;
    final shield = Path()
      ..moveTo(w * .5, h * .03)
      ..lineTo(w * .9, h * .18)
      ..cubicTo(w * .9, h * .52, w * .78, h * .80, w * .5, h * .97)
      ..cubicTo(w * .22, h * .80, w * .10, h * .52, w * .10, h * .18)
      ..close();

    if (glow > 0) {
      canvas.drawPath(
        shield,
        Paint()
          ..color = lightViolet.withValues(alpha: .40 * glow)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 10
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 14),
      );
    }

    final fillA = ((draw - .6) / .4).clamp(0.0, 1.0);
    canvas.drawPath(
      shield,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Colors.white.withValues(alpha: .22 * fillA), Colors.white.withValues(alpha: .04 * fillA)],
        ).createShader(Offset.zero & s),
    );

    final outline = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = w * .024
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    for (final m in shield.computeMetrics()) {
      canvas.drawPath(m.extractPath(0, m.length * draw), outline);
    }

    if (eye <= 0) return;
    final c = Offset(w * .5, h * .50);
    final open = eye.clamp(0.0, 1.2);

    final eyePath = Path()
      ..moveTo(w * .26, h * .5)
      ..quadraticBezierTo(w * .5, h * (.50 - .21 * open), w * .74, h * .5)
      ..quadraticBezierTo(w * .5, h * (.50 + .21 * open), w * .26, h * .5);
    canvas.drawPath(
      eyePath,
      Paint()
        ..color = Colors.white.withValues(alpha: .95)
        ..style = PaintingStyle.stroke
        ..strokeWidth = w * .02
        ..strokeCap = StrokeCap.round,
    );

    final irisR = w * .10 * open + .001;
    canvas.drawCircle(
      c,
      irisR,
      Paint()..shader = const RadialGradient(colors: [Colors.white, lightViolet]).createShader(Rect.fromCircle(center: c, radius: irisR)),
    );
    canvas.drawCircle(c, w * .045 * open, Paint()..color = nightViolet);
    canvas.drawCircle(c + Offset(w * .02, -w * .02), w * .014 * open, Paint()..color = Colors.white);

    final scan = Paint()
      ..color = Colors.white.withValues(alpha: .85 * eye.clamp(0.0, 1.0))
      ..style = PaintingStyle.stroke
      ..strokeWidth = w * .013
      ..strokeCap = StrokeCap.round;
    for (int k = 0; k < 2; k++) {
      canvas.drawArc(Rect.fromCircle(center: c, radius: w * .165), spin + k * math.pi, math.pi * .42, false, scan);
    }
  }

  @override
  bool shouldRepaint(covariant EmblemPainter o) => o.draw != draw || o.eye != eye || o.spin != spin || o.glow != glow;
}

/// Drifting network of nodes joined by faint lines.
class ConstellationPainter extends CustomPainter {
  ConstellationPainter(this.t, {this.appear = 1, this.linkDist = 95});
  final double t, appear, linkDist;
  static final List<List<double>> nodes = List.generate(30, (i) {
    final r = math.Random(i * 11 + 5);
    return [r.nextDouble(), r.nextDouble(), (1 + r.nextInt(2)).toDouble(), r.nextDouble() * 6.28, 1.2 + r.nextDouble() * 1.8];
  });

  @override
  void paint(Canvas canvas, Size size) {
    final pts = <Offset>[
      for (final n in nodes)
        Offset(
          n[0] * size.width + math.sin(t * 2 * math.pi * n[2] + n[3]) * 16,
          n[1] * size.height + math.cos(t * 2 * math.pi * n[2] + n[3] * 1.3) * 16,
        ),
    ];
    final line = Paint()..strokeWidth = 1;
    for (int i = 0; i < pts.length; i++) {
      for (int j = i + 1; j < pts.length; j++) {
        final d = (pts[i] - pts[j]).distance;
        if (d < linkDist) {
          line.color = Colors.white.withValues(alpha: (1 - d / linkDist) * .26 * appear);
          canvas.drawLine(pts[i], pts[j], line);
        }
      }
    }
    for (int i = 0; i < pts.length; i++) {
      canvas.drawCircle(pts[i], nodes[i][4], Paint()..color = Colors.white.withValues(alpha: .55 * appear));
    }
  }

  @override
  bool shouldRepaint(covariant ConstellationPainter o) => o.t != t || o.appear != appear;
}

/// Expanding rings. Each phase is 0..1; values outside (0,1) draw nothing.
class WavePainter extends CustomPainter {
  WavePainter(this.phases, {this.maxScale = 1.5});
  final List<double> phases;
  final double maxScale;
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    for (final q in phases) {
      if (q <= 0 || q >= 1) continue;
      final r = size.width / 2 * (.75 + (maxScale - .75) * q);
      canvas.drawCircle(
        c,
        r,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.4
          ..color = Colors.white.withValues(alpha: (1 - q) * .38),
      );
    }
  }

  @override
  bool shouldRepaint(covariant WavePainter o) => true;
}

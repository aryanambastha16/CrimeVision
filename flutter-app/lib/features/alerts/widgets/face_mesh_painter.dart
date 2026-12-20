import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';

/// Placeholder face artwork used while real images are hidden / unavailable.
class FaceMeshPainter extends CustomPainter {
  FaceMeshPainter(this.progress);
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final center = Offset(w * 0.51, h * 0.49);
    final sx = w * 0.40;
    final sy = h * 0.44;

    canvas.drawCircle(
      center,
      w * 0.48,
      Paint()..shader = RadialGradient(colors: [lightViolet.withValues(alpha: 0.24), Colors.transparent]).createShader(Rect.fromCircle(center: center, radius: w * 0.48)),
    );

    final face = Path()
      ..moveTo(center.dx - sx * 0.12, center.dy - sy)
      ..cubicTo(center.dx + sx * 0.58, center.dy - sy * 1.04, center.dx + sx * 0.98, center.dy - sy * 0.38, center.dx + sx * 0.82, center.dy + sy * 0.22)
      ..cubicTo(center.dx + sx * 0.72, center.dy + sy * 0.65, center.dx + sx * 0.30, center.dy + sy * 1.02, center.dx + sx * 0.04, center.dy + sy * 1.02)
      ..cubicTo(center.dx - sx * 0.30, center.dy + sy * 0.95, center.dx - sx * 0.72, center.dy + sy * 0.55, center.dx - sx * 0.82, center.dy + sy * 0.10)
      ..cubicTo(center.dx - sx * 1.02, center.dy - sy * 0.50, center.dx - sx * 0.65, center.dy - sy * 0.94, center.dx - sx * 0.12, center.dy - sy)
      ..close();

    canvas.drawShadow(face, violet.withValues(alpha: 0.15), 12, false);
    canvas.drawPath(
      face,
      Paint()
        ..color = violet.withValues(alpha: 0.85)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.7,
    );

    canvas.save();
    canvas.clipPath(face);

    final meshPaint = Paint()
      ..color = lightViolet.withValues(alpha: 0.75)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 0.9;
    for (int i = -3; i <= 3; i++) {
      final y = center.dy + i * sy * 0.22;
      canvas.drawPath(
        Path()
          ..moveTo(center.dx - sx, y)
          ..quadraticBezierTo(center.dx, y + sy * 0.13, center.dx + sx, y - sy * 0.04),
        meshPaint,
      );
    }
    for (int i = -3; i <= 3; i++) {
      final x = center.dx + i * sx * 0.24;
      canvas.drawPath(
        Path()
          ..moveTo(x, center.dy - sy)
          ..cubicTo(x + sx * 0.10, center.dy - sy * 0.35, x - sx * 0.12, center.dy + sy * 0.35, x, center.dy + sy),
        meshPaint,
      );
    }

    final eyePaint = Paint()
      ..color = plum.withValues(alpha: 0.85)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8;
    canvas.drawPath(
      Path()
        ..moveTo(center.dx - sx * 0.60, center.dy - sy * 0.19)
        ..quadraticBezierTo(center.dx - sx * 0.37, center.dy - sy * 0.37, center.dx - sx * 0.12, center.dy - sy * 0.19),
      eyePaint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(center.dx + sx * 0.12, center.dy - sy * 0.19)
        ..quadraticBezierTo(center.dx + sx * 0.39, center.dy - sy * 0.37, center.dx + sx * 0.62, center.dy - sy * 0.19),
      eyePaint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(center.dx, center.dy - sy * 0.19)
        ..quadraticBezierTo(center.dx + sx * 0.08, center.dy + sy * 0.08, center.dx + sx * 0.13, center.dy + sy * 0.20)
        ..quadraticBezierTo(center.dx, center.dy + sy * 0.29, center.dx - sx * 0.12, center.dy + sy * 0.20),
      eyePaint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(center.dx - sx * 0.22, center.dy + sy * 0.46)
        ..quadraticBezierTo(center.dx - sx * 0.10, center.dy + sy * 0.37, center.dx, center.dy + sy * 0.43)
        ..quadraticBezierTo(center.dx + sx * 0.12, center.dy + sy * 0.37, center.dx + sx * 0.22, center.dy + sy * 0.46),
      eyePaint,
    );

    final landmarks = [
      Offset(center.dx - sx * 0.37, center.dy - sy * 0.19),
      Offset(center.dx + sx * 0.38, center.dy - sy * 0.19),
      Offset(center.dx, center.dy + sy * 0.20),
      Offset(center.dx, center.dy - sy * 0.19),
      Offset(center.dx - sx * 0.22, center.dy + sy * 0.46),
      Offset(center.dx + sx * 0.22, center.dy + sy * 0.46),
      Offset(center.dx, center.dy + sy * 0.70),
    ];
    for (final point in landmarks) {
      canvas.drawCircle(point, 3, Paint()..color = violet);
      canvas.drawCircle(point, 6, Paint()..color = lightViolet.withValues(alpha: 0.22));
    }

    final scanY = center.dy - sy + (2 * sy * progress);
    canvas.drawRect(
      Rect.fromLTWH(0, scanY - 2, w, 4),
      Paint()
        ..shader = LinearGradient(
          colors: [Colors.transparent, violet.withValues(alpha: 0.20), violet.withValues(alpha: 0.75), violet.withValues(alpha: 0.20), Colors.transparent],
        ).createShader(Rect.fromLTWH(0, scanY - 5, w, 10)),
    );
    canvas.drawRect(
      Rect.fromLTWH(0, scanY - 26, w, 26),
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Colors.transparent, violet.withValues(alpha: 0.14)],
        ).createShader(Rect.fromLTWH(0, scanY - 26, w, 26)),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant FaceMeshPainter old) => old.progress != progress;
}

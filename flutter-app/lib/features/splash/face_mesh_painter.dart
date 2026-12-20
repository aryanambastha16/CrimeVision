// ignore_for_file: deprecated_member_use

// ignore: unused_import
import 'dart:math' as math;
import 'package:flutter/material.dart';
class FaceMeshPainter extends CustomPainter {
  final double progress;

  FaceMeshPainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);

    final paint = Paint()
      ..color = const Color(0xFF7655A6)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round;

    final face = Path();

    face.moveTo(center.dx, center.dy - size.height * 0.42);

    face.cubicTo(
      center.dx + size.width * 0.38,
      center.dy - size.height * 0.42,
      center.dx + size.width * 0.42,
      center.dy + size.height * 0.12,
      center.dx,
      center.dy + size.height * 0.43,
    );

    face.cubicTo(
      center.dx - size.width * 0.42,
      center.dy + size.height * 0.12,
      center.dx - size.width * 0.38,
      center.dy - size.height * 0.42,
      center.dx,
      center.dy - size.height * 0.42,
    );

    canvas.drawPath(face, paint);
    // Facial mesh points
final points = <Offset>[
  Offset(center.dx, center.dy - size.height * 0.30),
  Offset(center.dx - size.width * 0.20, center.dy - size.height * 0.18),
  Offset(center.dx + size.width * 0.20, center.dy - size.height * 0.18),
  Offset(center.dx - size.width * 0.23, center.dy),
  Offset(center.dx + size.width * 0.23, center.dy),
  Offset(center.dx, center.dy + size.height * 0.05),
  Offset(center.dx - size.width * 0.15, center.dy + size.height * 0.23),
  Offset(center.dx + size.width * 0.15, center.dy + size.height * 0.23),
  Offset(center.dx, center.dy + size.height * 0.34),
];

// Draw mesh points
final pointPaint = Paint()
  ..color = const Color(0xFFB7A6C9)
  ..style = PaintingStyle.fill;

for (final point in points) {
  canvas.drawCircle(point, 2.5, pointPaint);
  // Connect facial landmarks
final meshPaint = Paint()
  ..color = const Color(0x667655A6)
  ..style = PaintingStyle.stroke
  ..strokeWidth = 1.0;

final connections = [
  [0, 1], [0, 2],
  [1, 2], [1, 3], [2, 4],
  [3, 4], [3, 5], [4, 5],
  [3, 6], [4, 7],
  [5, 6], [5, 7],
  [6, 7], [6, 8], [7, 8],
];

for (final connection in connections) {
  canvas.drawLine(
    points[connection[0]],
    points[connection[1]],
    meshPaint,
  );
}
}
}

  @override
  bool shouldRepaint(covariant FaceMeshPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}
import 'package:flutter/material.dart';

// ------------------------------ PALETTE --------------------------------------
const violet = Color(0xFF7655A6);
const plum = Color(0xFF5E477B);
const lavender = Color(0xFFEAE2F1);
const lightViolet = Color(0xFFB7A6C9);
const ivory = Color(0xFFFAF8F6);
const ink = Color(0xFF29242F);
const muted = Color(0xFF817A89);
const amber = Color(0xFFD99A27);
const coral = Color(0xFFD95757);
const green = Color(0xFF27966B);
const deepViolet = Color(0xFF2E2144);
const nightViolet = Color(0xFF3B2B55);
const mint = Color(0xFF6BE3B0);

// ------------------------------ THEME HELPERS --------------------------------
bool isDarkOf(BuildContext c) => Theme.of(c).brightness == Brightness.dark;
Color surfaceOf(BuildContext c) => isDarkOf(c) ? const Color(0xFF2B2631) : Colors.white;
Color lineOf(BuildContext c) => isDarkOf(c) ? Colors.white.withValues(alpha: .08) : const Color(0xFFEDE6F3);
Color textOf(BuildContext c) => isDarkOf(c) ? const Color(0xFFF3EFF7) : ink;
Color subtleOf(BuildContext c) => isDarkOf(c) ? const Color(0xFFA9A1B3) : muted;
Color tintOf(BuildContext c) => isDarkOf(c) ? violet.withValues(alpha: .28) : lavender;
Color accentOf(BuildContext c) => isDarkOf(c) ? const Color(0xFFD9C9EE) : plum;
List<BoxShadow> softShadow(BuildContext c) => isDarkOf(c)
    ? []
    : [BoxShadow(color: violet.withValues(alpha: .10), blurRadius: 24, offset: const Offset(0, 10))];

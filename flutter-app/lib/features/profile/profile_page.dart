import 'package:flutter/material.dart';

import '../../core/state/alerts_controller.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../authentication/auth_repository.dart';
import '../authentication/login_screen.dart';

/// PROFILE screen. Data: officerSession (identity) + alertsController (counts).
class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  Future<void> _logout(BuildContext context) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Log out?'),
        content: const Text('You will need to sign in again to review alerts.'),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Log out')),
        ],
      ),
    );
    if (ok != true) return;
    try {
      await AuthRepository().logout();
    } catch (_) {
      // Even if the server call fails, clear the local session.
    }
    alertsController.reset();
    officerSession.clear();
    if (!context.mounted) return;
    Navigator.of(context).pushAndRemoveUntil(smoothRoute(const LoginScreen()), (_) => false);
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: alertsController,
      builder: (context, _) {
        final reviewed = alertsController.reviewed.length;
        final pending = alertsController.pending.length;
        return ListView(physics: const BouncingScrollPhysics(), padding: const EdgeInsets.only(bottom: 120), children: [
          const FadeSlide(child: PageHeader(title: 'Profile', subtitle: 'Officer account and app preferences')),
          const FadeSlide(delay: 60, child: DemoBanner()),
          FadeSlide(
            delay: 120,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [violet, plum], begin: Alignment.topLeft, end: Alignment.bottomRight),
                  borderRadius: BorderRadius.circular(26),
                  boxShadow: [BoxShadow(color: plum.withValues(alpha: .35), blurRadius: 26, offset: const Offset(0, 12))],
                ),
                child: Column(children: [
                  Row(children: [
                    Container(
                      padding: const EdgeInsets.all(3),
                      decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white38, width: 2)),
                      child: const CircleAvatar(radius: 28, backgroundColor: Colors.white24, child: Icon(Icons.person, color: Colors.white, size: 32)),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(officerSession.name, style: const TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.w900, letterSpacing: -.3)),
                        const SizedBox(height: 4),
                        Text('OFFICER ID: ${officerSession.officerId}', style: const TextStyle(color: Colors.white70, fontSize: 10, letterSpacing: 1)),
                        const SizedBox(height: 3),
                        Text('Assigned zone: ${officerSession.zone}', style: const TextStyle(color: Colors.white70, fontSize: 11.5)),
                      ]),
                    ),
                  ]),
                  const SizedBox(height: 18),
                  Container(
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: .13), borderRadius: BorderRadius.circular(16)),
                    child: Row(children: [
                      Expanded(child: HeroMetric(value: reviewed, label: 'Reviewed')),
                      Container(width: 1, height: 32, color: Colors.white24),
                      Expanded(child: HeroMetric(value: pending, label: 'Pending')),
                      Container(width: 1, height: 32, color: Colors.white24),
                      Expanded(child: HeroMetric(value: officerSession.assignedZones, label: 'Zones')),
                    ]),
                  ),
                ]),
              ),
            ),
          ),
          const _SectionLabel('PREFERENCES'),
          FadeSlide(
            delay: 200,
            child: _GroupCard(children: [
              ValueListenableBuilder<ThemeMode>(
                valueListenable: themeMode,
                builder: (_, mode, __) => SwitchListTile(
                  value: mode == ThemeMode.dark,
                  onChanged: (v) => themeMode.value = v ? ThemeMode.dark : ThemeMode.light,
                  secondary: _IconBox(mode == ThemeMode.dark ? Icons.dark_mode : Icons.light_mode_outlined),
                  title: Text('Dark appearance', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: textOf(context))),
                  subtitle: const Text('Switch between light and dark themes', style: TextStyle(fontSize: 11)),
                  activeThumbColor: Colors.white,
                  activeTrackColor: violet,
                ),
              ),
            ]),
          ),
          const _SectionLabel('SECURITY & ABOUT'),
          FadeSlide(
            delay: 280,
            child: _GroupCard(children: [
              const _InfoTile(icon: Icons.fingerprint, title: 'Biometric unlock', subtitle: 'Placeholder • secure storage integration pending'),
              Divider(height: 1, indent: 70, color: lineOf(context)),
              const _InfoTile(icon: Icons.fact_check_outlined, title: 'Audit trail', subtitle: 'Image reveal and verification audit will be API-backed'),
              Divider(height: 1, indent: 70, color: lineOf(context)),
              const _InfoTile(icon: Icons.info_outline, title: 'CrimeVision Officer 2.0', subtitle: 'A New Beginning • MetaMorph'),
            ]),
          ),
          FadeSlide(
            delay: 360,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: OutlinedButton.icon(
                onPressed: () => _logout(context),
                icon: const Icon(Icons.logout),
                label: const Text('Log out', style: TextStyle(fontWeight: FontWeight.w800)),
                style: OutlinedButton.styleFrom(
                  foregroundColor: coral,
                  side: const BorderSide(color: Color(0x44D95757), width: 1.5),
                  minimumSize: const Size.fromHeight(52),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
              ),
            ),
          ),
        ]);
      },
    );
  }
}

class _GroupCard extends StatelessWidget {
  const _GroupCard({required this.children});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.symmetric(horizontal: 20),
        decoration: BoxDecoration(color: surfaceOf(context), borderRadius: BorderRadius.circular(22), border: Border.all(color: lineOf(context)), boxShadow: softShadow(context)),
        child: ClipRRect(borderRadius: BorderRadius.circular(22), child: Column(children: children)),
      );
}

class _IconBox extends StatelessWidget {
  const _IconBox(this.icon);
  final IconData icon;
  @override
  Widget build(BuildContext context) => Container(
        width: 40,
        height: 40,
        decoration: BoxDecoration(color: tintOf(context), borderRadius: BorderRadius.circular(13)),
        child: Icon(icon, size: 20, color: accentOf(context)),
      );
}

class _InfoTile extends StatelessWidget {
  const _InfoTile({required this.icon, required this.title, required this.subtitle});
  final IconData icon;
  final String title, subtitle;
  @override
  Widget build(BuildContext context) => ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        leading: _IconBox(icon),
        title: Text(title, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: textOf(context))),
        subtitle: Text(subtitle, style: TextStyle(fontSize: 10.5, color: subtleOf(context))),
      );
}

class _SectionLabel extends StatelessWidget {
  const _SectionLabel(this.text);
  final String text;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 24, 20, 10),
        child: Text(text, style: TextStyle(color: subtleOf(context), fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.5)),
      );
}


import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/state/app_state.dart';
import '../../core/state/notification_navigation.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../shell/main_shell.dart';
import 'auth_repository.dart';
import 'widgets/brand_painters.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen>
    with SingleTickerProviderStateMixin {
  final _id = TextEditingController();
  final _password = TextEditingController();
  final _passwordFocus = FocusNode();

  bool _obscure = true;
  bool _loading = false;

  late final AnimationController _anim = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 24),
  )..repeat();

  @override
  void dispose() {
    _id.dispose();
    _password.dispose();
    _passwordFocus.dispose();
    _anim.dispose();
    super.dispose();
  }

  Future<void> _showError(String title, String message) async {
    if (!mounted) return;

    HapticFeedback.mediumImpact();

    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        icon: const Icon(
          Icons.error_outline_rounded,
          color: coral,
          size: 32,
        ),
        title: Text(title, textAlign: TextAlign.center),
        content: Text(message, textAlign: TextAlign.center),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(22),
        ),
        actionsAlignment: MainAxisAlignment.center,
        actions: [
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  Future<void> _submit() async {
    if (_loading) return;

    final officerId = _id.text.trim();
    final pass = _password.text;

    if (officerId.isEmpty && pass.isEmpty) {
      await _showError(
        'Details required',
        'Officer ID and password cannot be empty.',
      );
      return;
    }

    if (officerId.isEmpty) {
      await _showError(
        'Officer ID required',
        'Officer ID cannot be empty.',
      );
      return;
    }

    if (pass.isEmpty) {
      await _showError(
        'Password required',
        'Password cannot be empty.',
      );
      return;
    }

    FocusScope.of(context).unfocus();
    setState(() => _loading = true);

    try {
      final loginData = await AuthRepository().login(
        officerId: officerId,
        password: pass,
      );

      final user = loginData['user'];

      if (user is Map) {
        officerSession.officerId =
            (user['officer_id'] ?? user['username'] ?? officerId)
                .toString();

        officerSession.name =
            (user['full_name'] ?? user['name'] ?? officerId)
                .toString();

        officerSession.zone =
            (user['zone'] ?? 'Unassigned').toString();
      } else {
        officerSession.officerId = officerId;
      }

      if (!mounted) return;

      // Check whether login was triggered by an FCM notification.
      final openAlerts =
          NotificationNavigation.openAlertsAfterLogin;

      // Reset the pending notification navigation flag.
      NotificationNavigation.openAlertsAfterLogin = false;

      // Open Alerts tab if notification was tapped.
      // Otherwise open the normal Dashboard tab.
      Navigator.of(context).pushReplacement(
        smoothRoute(
          MainShell(
            initialIndex: openAlerts ? 1 : 0,
          ),
        ),
      );
    } catch (error) {
      if (!mounted) return;

      final message = error
          .toString()
          .replaceFirst('Exception: ', '')
          .trim();

      await _showError(
        'Sign-in failed',
        message.isEmpty
            ? 'Incorrect Officer ID or password. Please try again.'
            : message,
      );
    } finally {
      if (mounted) {
        setState(() => _loading = false);
      }
    }
  }

  Widget _hero(double heroH, double top) {
    return SizedBox(
      height: heroH,
      child: Stack(
        children: [
          const Positioned.fill(
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    deepViolet,
                    nightViolet,
                    plum,
                  ],
                  stops: [0, .55, 1],
                ),
              ),
            ),
          ),
          Positioned.fill(
            child: RepaintBoundary(
              child: AnimatedBuilder(
                animation: _anim,
                builder: (_, __) => CustomPaint(
                  painter: ConstellationPainter(_anim.value * 3),
                ),
              ),
            ),
          ),
          Positioned.fill(
            child: Padding(
              padding: EdgeInsets.only(
                top: top + 6,
                bottom: 34,
              ),
              child: Center(
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: FadeSlide(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        SizedBox(
                          width: 128,
                          height: 128,
                          child: Stack(
                            alignment: Alignment.center,
                            clipBehavior: Clip.none,
                            children: [
                              Positioned.fill(
                                child: AnimatedBuilder(
                                  animation: _anim,
                                  builder: (_, __) {
                                    final l = (_anim.value * 6) % 1.0;

                                    return CustomPaint(
                                      painter: WavePainter([
                                        l,
                                        (l + .33) % 1.0,
                                        (l + .66) % 1.0,
                                      ]),
                                    );
                                  },
                                ),
                              ),
                              SizedBox(
                                width: 108,
                                height: 108,
                                child: AnimatedBuilder(
                                  animation: _anim,
                                  builder: (_, __) => CustomPaint(
                                    painter: EmblemPainter(
                                      spin: _anim.value *
                                          2 *
                                          math.pi *
                                          12,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 10),
                        const Text(
                          'CrimeVision 2.0',
                          style: TextStyle(
                            fontSize: 29,
                            fontWeight: FontWeight.w900,
                            color: Colors.white,
                            letterSpacing: -.6,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: .14),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: const Text(
                            'OFFICER APPLICATION',
                            style: TextStyle(
                              fontSize: 10,
                              color: Colors.white,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 2,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.sizeOf(context);
    final top = MediaQuery.paddingOf(context).top;
    final bottom = MediaQuery.paddingOf(context).bottom;

    final heroH =
        (size.height * .34).clamp(250.0, 320.0) + top;

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: plum,
        body: LayoutBuilder(
          builder: (context, cons) => SingleChildScrollView(
            physics: const ClampingScrollPhysics(),
            keyboardDismissBehavior:
            ScrollViewKeyboardDismissBehavior.onDrag,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _hero(heroH, top),
                ColoredBox(
                  color: plum,
                  child: FadeSlide(
                    delay: 250,
                    child: Container(
                      constraints: BoxConstraints(
                        minHeight: math.max(
                          0.0,
                          cons.maxHeight - heroH,
                        ),
                      ),
                      padding: EdgeInsets.fromLTRB(
                        24,
                        26,
                        24,
                        22 + bottom,
                      ),
                      decoration: BoxDecoration(
                        color: Theme.of(context)
                            .scaffoldBackgroundColor,
                        borderRadius: const BorderRadius.vertical(
                          top: Radius.circular(34),
                        ),
                      ),
                      child: Center(
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(
                            maxWidth: 440,
                          ),
                          child: AutofillGroup(
                            child: Column(
                              crossAxisAlignment:
                              CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Welcome back',
                                  style: Theme.of(context)
                                      .textTheme
                                      .headlineSmall
                                      ?.copyWith(
                                    fontWeight: FontWeight.w900,
                                    letterSpacing: -.5,
                                    color: textOf(context),
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  'Sign in to your secure officer workspace.',
                                  style: TextStyle(
                                    color: subtleOf(context),
                                    fontSize: 13,
                                  ),
                                ),
                                const SizedBox(height: 22),
                                TextField(
                                  controller: _id,
                                  textInputAction: TextInputAction.next,
                                  autofillHints: const [
                                    AutofillHints.username,
                                  ],
                                  autocorrect: false,
                                  enableSuggestions: false,
                                  onSubmitted: (_) =>
                                      _passwordFocus.requestFocus(),
                                  decoration: const InputDecoration(
                                    labelText: 'Officer ID',
                                    hintText: 'Enter your officer ID',
                                    prefixIcon: Icon(Icons.badge_outlined),
                                  ),
                                ),
                                const SizedBox(height: 14),
                                TextField(
                                  controller: _password,
                                  focusNode: _passwordFocus,
                                  obscureText: _obscure,
                                  autofillHints: const [
                                    AutofillHints.password,
                                  ],
                                  textInputAction: TextInputAction.done,
                                  onSubmitted: (_) => _submit(),
                                  decoration: InputDecoration(
                                    labelText: 'Password',
                                    hintText: 'Enter your password',
                                    prefixIcon:
                                    const Icon(Icons.lock_outline),
                                    suffixIcon: IconButton(
                                      tooltip: _obscure
                                          ? 'Show password'
                                          : 'Hide password',
                                      icon: Icon(
                                        _obscure
                                            ? Icons.visibility_outlined
                                            : Icons.visibility_off_outlined,
                                      ),
                                      onPressed: () => setState(
                                            () => _obscure = !_obscure,
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 22),
                                GradientButton(
                                  label: 'Sign in',
                                  icon: Icons.arrow_forward_rounded,
                                  loading: _loading,
                                  onPressed: _loading ? null : _submit,
                                ),
                                const SizedBox(height: 10),
                                Center(
                                  child: Text(
                                    'Forgot your password? Contact your station administrator.',
                                    textAlign: TextAlign.center,
                                    style: TextStyle(
                                      fontSize: 11.5,
                                      color: subtleOf(context),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 16),
                                const Row(
                                  children: [
                                    Expanded(
                                      child: _TrustChip(
                                        Icons.enhanced_encryption_outlined,
                                        'Encrypted\nsession',
                                      ),
                                    ),
                                    SizedBox(width: 10),
                                    Expanded(
                                      child: _TrustChip(
                                        Icons.receipt_long_outlined,
                                        'Audit\nlogged',
                                      ),
                                    ),
                                    SizedBox(width: 10),
                                    Expanded(
                                      child: _TrustChip(
                                        Icons.how_to_reg_outlined,
                                        'Human\nreview',
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 20),
                                Center(
                                  child: Text(
                                    'Demo: consenting volunteers and synthetic records only.',
                                    textAlign: TextAlign.center,
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: subtleOf(context),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 12),
                                const Center(
                                  child: Text(
                                    'POWERED BY METAMORPH',
                                    style: TextStyle(
                                      fontSize: 10,
                                      color: lightViolet,
                                      letterSpacing: 2.2,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _TrustChip extends StatelessWidget {
  const _TrustChip(this.icon, this.label);

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(vertical: 12),
    decoration: BoxDecoration(
      color: tintOf(context).withValues(alpha: .7),
      borderRadius: BorderRadius.circular(16),
    ),
    child: Column(
      children: [
        Icon(icon, size: 20, color: accentOf(context)),
        const SizedBox(height: 6),
        Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 9.5,
            height: 1.25,
            fontWeight: FontWeight.w700,
            color: accentOf(context),
          ),
        ),
      ],
    ),
  );
}

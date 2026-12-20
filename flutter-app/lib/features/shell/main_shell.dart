
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/state/alerts_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/common_widgets.dart';
import '../alerts/alerts_page.dart';
import '../history/history_page.dart';
import '../home/dashboard_page.dart';
import '../profile/profile_page.dart';

// Bottom-navigation container for the 4 main screens.
class MainShell extends StatefulWidget {
  const MainShell({
    super.key,
    this.initialIndex = 0,
  });

  final int initialIndex;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  late int index;

  @override
  void initState() {
    super.initState();

    index = widget.initialIndex;
    alertsController.load();
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      DashboardPage(onOpenAlerts: () => setState(() => index = 1)),
      const AlertsPage(),
      const HistoryPage(),
      const ProfilePage(),
    ];

    return Scaffold(
      extendBody: true,
      body: SoftBackdrop(
        child: SafeArea(
          bottom: false,
          child: IndexedStack(
            index: index,
            children: pages,
          ),
        ),
      ),
      bottomNavigationBar: _FloatingNav(
        index: index,
        onTap: (v) {
          HapticFeedback.selectionClick();
          setState(() => index = v);
        },
      ),
    );
  }
}

class _FloatingNav extends StatelessWidget {
  const _FloatingNav({
    required this.index,
    required this.onTap,
  });

  final int index;
  final ValueChanged<int> onTap;

  static const items = [
    (
    Icons.grid_view_outlined,
    Icons.grid_view_rounded,
    'Home'
    ),
    (
    Icons.notifications_none_rounded,
    Icons.notifications_active,
    'Alerts'
    ),
    (
    Icons.history_rounded,
    Icons.history,
    'History'
    ),
    (
    Icons.person_outline_rounded,
    Icons.person,
    'Profile'
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(18, 0, 18, 12),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(28),
          child: BackdropFilter(
            filter: ImageFilter.blur(
              sigmaX: 14,
              sigmaY: 14,
            ),
            child: Container(
              height: 68,
              decoration: BoxDecoration(
                color: surfaceOf(context).withValues(alpha: .92),
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: lineOf(context)),
                boxShadow: [
                  BoxShadow(
                    color: plum.withValues(alpha: .18),
                    blurRadius: 28,
                    offset: const Offset(0, 10),
                  ),
                ],
              ),
              child: ListenableBuilder(
                listenable: alertsController,
                builder: (_, __) {
                  final pending = alertsController.pending.length;

                  return Row(
                    mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                    children: [
                      for (int i = 0; i < items.length; i++)
                        GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: () => onTap(i),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 320),
                            curve: Curves.easeOutCubic,
                            width: i == index ? 112 : 56,
                            height: 48,
                            decoration: BoxDecoration(
                              color: i == index
                                  ? tintOf(context)
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Badge(
                                  backgroundColor: coral,
                                  isLabelVisible: i == 1 && pending > 0,
                                  label: Text(
                                    '$pending',
                                    style: const TextStyle(
                                      fontSize: 9,
                                      color: Colors.white,
                                    ),
                                  ),
                                  child: Icon(
                                    i == index
                                        ? items[i].$2
                                        : items[i].$1,
                                    size: 24,
                                    color: i == index
                                        ? accentOf(context)
                                        : subtleOf(context),
                                  ),
                                ),
                                if (i == index)
                                  Flexible(
                                    child: Padding(
                                      padding: const EdgeInsets.only(left: 7),
                                      child: Text(
                                        items[i].$3,
                                        maxLines: 1,
                                        softWrap: false,
                                        overflow: TextOverflow.fade,
                                        style: TextStyle(
                                          fontWeight: FontWeight.w800,
                                          fontSize: 12.5,
                                          color: accentOf(context),
                                        ),
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        ),
                    ],
                  );
                },
              ),
            ),
          ),
        ),
      ),
    );
  }
}

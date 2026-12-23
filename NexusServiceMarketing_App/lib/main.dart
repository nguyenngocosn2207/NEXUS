import 'package:flutter/material.dart';
import 'screens/home_screen.dart';
import 'screens/login_screen.dart';
import 'services/api_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final loggedIn = await ApiService.instance.restoreSession();
  runApp(NexusMarketingApp(initialLoggedIn: loggedIn));
}

class NexusMarketingApp extends StatelessWidget {
  final bool initialLoggedIn;
  const NexusMarketingApp({super.key, this.initialLoggedIn = false});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Nexus Service Marketing',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0284C7)),
        useMaterial3: true,
      ),
      home: initialLoggedIn ? const HomeScreen() : const LoginScreen(),
    );
  }
}

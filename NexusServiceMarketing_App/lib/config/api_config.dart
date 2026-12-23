import 'package:flutter/foundation.dart';

/// Manages the Backend REST API base URL across platforms:
/// - Android Emulator uses 10.0.2.2 to reach host localhost:5000
/// - Web / Windows / iOS Simulator uses localhost:5000
class ApiConfig {
  static String _customBaseUrl = '';

  static String get baseUrl {
    if (_customBaseUrl.isNotEmpty) return _customBaseUrl;
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:5000/api';
    }
    return 'http://localhost:5000/api';
  }

  static void setCustomBaseUrl(String url) {
    _customBaseUrl = url.trim().replaceAll(RegExp(r'/+$'), '');
  }
}

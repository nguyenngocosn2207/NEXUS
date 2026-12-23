import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_service_marketing_app/main.dart';

void main() {
  testWidgets('Nexus app renders login screen cleanly', (WidgetTester tester) async {
    await tester.pumpWidget(const NexusMarketingApp(initialLoggedIn: false));
    expect(find.text('Đăng nhập Nexus App'), findsOneWidget);
  });
}

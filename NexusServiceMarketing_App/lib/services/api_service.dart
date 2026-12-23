import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../config/api_config.dart';

/// Authenticated HTTP client talking to NexusServiceMarketing_BE.
class ApiService {
  ApiService._();
  static final ApiService instance = ApiService._();

  String? token;
  Map<String, dynamic>? currentUser;

  /// Restores saved JWT session from local storage.
  Future<bool> restoreSession() async {
    final prefs = await SharedPreferences.getInstance();
    token = prefs.getString('nexus_token');
    final userRaw = prefs.getString('nexus_user');
    if (token != null && userRaw != null) {
      currentUser = jsonDecode(userRaw) as Map<String, dynamic>;
      return true;
    }
    return false;
  }

  Map<String, String> _headers({bool auth = true}) {
    final map = <String, String>{'Content-Type': 'application/json'};
    if (auth && token != null) {
      map['Authorization'] = 'Bearer $token';
    }
    return map;
  }

  dynamic _handleResponse(http.Response res) {
    final body = res.body.isNotEmpty ? jsonDecode(res.body) : null;
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return body;
    }
    final msg = (body is Map && body['message'] != null)
        ? body['message'].toString()
        : 'Lỗi API (${res.statusCode})';
    throw Exception(msg);
  }

  Future<Map<String, dynamic>> login(String username, String password) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/auth/login'),
      headers: _headers(auth: false),
      body: jsonEncode({'username': username, 'password': password}),
    );
    final data = _handleResponse(res) as Map<String, dynamic>;
    token = data['token'] as String;
    currentUser = data;

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('nexus_token', token!);
    await prefs.setString('nexus_user', jsonEncode(data));
    return data;
  }

  Future<void> logout() async {
    token = null;
    currentUser = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('nexus_token');
    await prefs.remove('nexus_user');
  }

  Future<List<dynamic>> getPlans({String? typeCode}) async {
    final uri = Uri.parse('${ApiConfig.baseUrl}/plans').replace(
      queryParameters: typeCode != null && typeCode.isNotEmpty ? {'typeCode': typeCode} : null,
    );
    final res = await http.get(uri, headers: _headers(auth: false));
    return _handleResponse(res) as List<dynamic>;
  }

  Future<List<dynamic>> getCustomers() async {
    final res = await http.get(Uri.parse('${ApiConfig.baseUrl}/customers'), headers: _headers());
    return _handleResponse(res) as List<dynamic>;
  }

  Future<List<dynamic>> getConnections() async {
    final res = await http.get(Uri.parse('${ApiConfig.baseUrl}/connections'), headers: _headers());
    return _handleResponse(res) as List<dynamic>;
  }

  Future<Map<String, dynamic>> trackOrder(String orderId) async {
    final res = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/orders/track/${orderId.trim()}'),
      headers: _headers(auth: false),
    );
    return _handleResponse(res) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> trackConnection(String accountId) async {
    final res = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/connections/track/${accountId.trim()}'),
      headers: _headers(auth: false),
    );
    return _handleResponse(res) as Map<String, dynamic>;
  }

  Future<List<dynamic>> getOrders() async {
    final res = await http.get(Uri.parse('${ApiConfig.baseUrl}/orders'), headers: _headers());
    return _handleResponse(res) as List<dynamic>;
  }

  Future<Map<String, dynamic>> createOrder({
    required int customerId,
    required int planId,
    required int quantity,
    String? existingLandlineId,
  }) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/orders'),
      headers: _headers(),
      body: jsonEncode({
        'customerId': customerId,
        'planId': planId,
        'quantity': quantity,
        'existingLandlineId': existingLandlineId,
      }),
    );
    return _handleResponse(res) as Map<String, dynamic>;
  }

  Future<void> updateFeasibility(String orderId, bool landlineOk, bool internetOk, String remarks) async {
    final res = await http.put(
      Uri.parse('${ApiConfig.baseUrl}/orders/$orderId/feasibility'),
      headers: _headers(),
      body: jsonEncode({
        'landlineFeasible': landlineOk,
        'internetFeasible': internetOk,
        'remarks': remarks,
      }),
    );
    _handleResponse(res);
  }

  Future<Map<String, dynamic>> activateConnection({
    required String orderId,
    String? landlineAccountId,
  }) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/connections/activate'),
      headers: _headers(),
      body: jsonEncode({
        'orderId': orderId,
        'landlineAccountId': (landlineAccountId != null && landlineAccountId.trim().isNotEmpty)
            ? landlineAccountId.trim()
            : null,
      }),
    );
    return _handleResponse(res) as Map<String, dynamic>;
  }

  Future<void> updateConnectionStatus(String accountId, String status) async {
    final res = await http.put(
      Uri.parse('${ApiConfig.baseUrl}/connections/$accountId/status'),
      headers: _headers(),
      body: jsonEncode({'status': status}),
    );
    _handleResponse(res);
  }

  Future<List<dynamic>> getBills() async {
    final res = await http.get(Uri.parse('${ApiConfig.baseUrl}/billing/bills'), headers: _headers());
    return _handleResponse(res) as List<dynamic>;
  }

  Future<Map<String, dynamic>> generateBill({
    required String accountId,
    double callUsageAmount = 0,
    double equipmentCharge = 0,
    bool includeSecurityDeposit = false,
  }) async {
    final now = DateTime.now();
    final start = now.subtract(const Duration(days: 30));
    final due = now.add(const Duration(days: 10));
    final res = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/billing/bills'),
      headers: _headers(),
      body: jsonEncode({
        'accountId': accountId,
        'billingPeriodStart': start.toIso8601String(),
        'billingPeriodEnd': now.toIso8601String(),
        'callUsageAmount': callUsageAmount,
        'equipmentCharge': equipmentCharge,
        'includeSecurityDeposit': includeSecurityDeposit,
        'dueDate': due.toIso8601String(),
      }),
    );
    return _handleResponse(res) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> recordPayment({
    required int billId,
    required double amountPaid,
    String paymentMethod = 'Cash',
  }) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/billing/payments'),
      headers: _headers(),
      body: jsonEncode({
        'billId': billId,
        'amountPaid': amountPaid,
        'paymentMethod': paymentMethod,
      }),
    );
    return _handleResponse(res) as Map<String, dynamic>;
  }

  Future<List<dynamic>> getFeedbacks() async {
    final res = await http.get(Uri.parse('${ApiConfig.baseUrl}/feedbacks'), headers: _headers());
    return _handleResponse(res) as List<dynamic>;
  }

  Future<void> submitFeedback({String? accountId, required int rating, required String comments}) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/feedbacks'),
      headers: _headers(),
      body: jsonEncode({
        'accountId': accountId?.isEmpty == true ? null : accountId,
        'rating': rating,
        'comments': comments,
      }),
    );
    _handleResponse(res);
  }
}

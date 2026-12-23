import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'login_screen.dart';
import 'tracker_screen.dart';

class _TabSpec {
  final String title;
  final String label;
  final IconData icon;
  final Widget widget;
  const _TabSpec(this.title, this.label, this.icon, this.widget);
}

/// Role-tailored Mobile App Shell for Admin, Retail, Technical, Accounts, and Customer.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _tab = 0;

  Color _roleColor(String role) {
    switch (role) {
      case 'Retail':
        return Colors.blue.shade700;
      case 'Technical':
        return Colors.teal.shade700;
      case 'Accounts':
        return Colors.amber.shade800;
      case 'Customer':
        return Colors.lightBlue.shade700;
      default:
        return Colors.deepPurple.shade700;
    }
  }

  List<_TabSpec> _tabsForRole(String role) {
    switch (role) {
      case 'Technical':
        return const [
          _TabSpec('Khảo sát & Kích hoạt (Tech)', 'Khảo sát', Icons.engineering, _OrdersTab()),
          _TabSpec('Quản lý Đường truyền (Tech)', 'Kết nối', Icons.router, _ConnectionsTab()),
          _TabSpec('Tra cứu Kỹ thuật (ID)', 'Tra cứu', Icons.search, TrackerScreen()),
          _TabSpec('Thông số Gói cước', 'Gói cước', Icons.wifi, _PlansTab()),
          _TabSpec('Hồ sơ Kỹ thuật', 'Tài khoản', Icons.person, _FeedbackProfileTab()),
        ];
      case 'Retail':
        return const [
          _TabSpec('Lập Đơn & Gói cước (Retail)', 'Đặt gói', Icons.storefront, _PlansTab()),
          _TabSpec('Danh sách Đơn hàng', 'Đơn hàng', Icons.assignment, _OrdersTab()),
          _TabSpec('Thu tiền tại Quầy', 'Thu tiền', Icons.point_of_sale, _BillsTab()),
          _TabSpec('Danh bạ Khách hàng', 'Khách hàng', Icons.people, _CustomersTab()),
          _TabSpec('Tài khoản & Phản hồi', 'Cá nhân', Icons.person, _FeedbackProfileTab()),
        ];
      case 'Accounts':
        return const [
          _TabSpec('Hóa đơn & Thuế 12.24%', 'Hóa đơn', Icons.receipt_long, _BillsTab()),
          _TabSpec('Công nợ theo Kết nối', 'Kết nối', Icons.wifi, _ConnectionsTab()),
          _TabSpec('Tra cứu Công nợ (ID)', 'Tra cứu', Icons.search, TrackerScreen()),
          _TabSpec('Biểu phí Dịch vụ', 'Biểu phí', Icons.list_alt, _PlansTab()),
          _TabSpec('Tài khoản Kế toán', 'Cá nhân', Icons.person, _FeedbackProfileTab()),
        ];
      case 'Customer':
        return const [
          _TabSpec('Tra cứu Order / Account ID', 'Tra cứu', Icons.search, TrackerScreen()),
          _TabSpec('Gói cước & Đặt mới', 'Gói cước', Icons.wifi, _PlansTab()),
          _TabSpec('Đơn đăng ký của tôi', 'Đơn hàng', Icons.assignment, _OrdersTab()),
          _TabSpec('Hóa đơn của tôi', 'Hóa đơn', Icons.receipt_long, _BillsTab()),
          _TabSpec('Phản hồi & Cá nhân', 'Cá nhân', Icons.feedback, _FeedbackProfileTab()),
        ];
      default: // Admin
        return const [
          _TabSpec('Quản trị Đơn hàng', 'Đơn hàng', Icons.assignment, _OrdersTab()),
          _TabSpec('Kết nối (16 ký tự)', 'Kết nối', Icons.router, _ConnectionsTab()),
          _TabSpec('Hóa đơn & Thu tiền', 'Hóa đơn', Icons.receipt_long, _BillsTab()),
          _TabSpec('Danh mục Gói cước', 'Gói cước', Icons.wifi, _PlansTab()),
          _TabSpec('Quản trị & Tài khoản', 'Cá nhân', Icons.admin_panel_settings, _FeedbackProfileTab()),
        ];
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = ApiService.instance.currentUser;
    final role = user?['role']?.toString() ?? 'Customer';
    final tabs = _tabsForRole(role);
    final safeIdx = _tab.clamp(0, tabs.length - 1);
    final accent = _roleColor(role);

    return Scaffold(
      appBar: AppBar(
        backgroundColor: accent,
        foregroundColor: Colors.white,
        title: Text(tabs[safeIdx].title, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: Chip(
              backgroundColor: Colors.white,
              label: Text(role, style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: accent)),
            ),
          ),
        ],
      ),
      body: IndexedStack(
        index: safeIdx,
        children: tabs.map((t) => t.widget).toList(),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: safeIdx,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: tabs
            .map((t) => NavigationDestination(icon: Icon(t.icon), label: t.label))
            .toList(),
      ),
    );
  }
}

class _PlansTab extends StatefulWidget {
  const _PlansTab();

  @override
  State<_PlansTab> createState() => _PlansTabState();
}

class _PlansTabState extends State<_PlansTab> {
  String _filter = '';
  List<dynamic> _plans = [];
  List<dynamic> _customers = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.instance.getPlans(typeCode: _filter);
      final role = ApiService.instance.currentUser?['role']?.toString() ?? '';
      if (role == 'Retail' || role == 'Admin') {
        _customers = await ApiService.instance.getCustomers();
      }
      if (mounted) setState(() => _plans = data);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _quickOrder(Map<String, dynamic> plan) async {
    final user = ApiService.instance.currentUser;
    final role = user?['role']?.toString() ?? '';
    final qtyCtrl = TextEditingController(text: '1');
    int selectedCustomerId = role == 'Customer'
        ? ((user?['userId'] as int?) ?? 1)
        : (_customers.isNotEmpty ? (_customers.first['customerId'] as int) : 1);

    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDlgState) => AlertDialog(
          title: Text('Đặt gói ${plan['planName']}'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if ((role == 'Retail' || role == 'Admin') && _customers.isNotEmpty) ...[
                DropdownButtonFormField<int>(
                  initialValue: selectedCustomerId,
                  decoration: const InputDecoration(labelText: 'Chọn khách hàng', border: OutlineInputBorder()),
                  items: _customers
                      .map((c) => DropdownMenuItem<int>(
                            value: c['customerId'] as int,
                            child: Text('${c['fullName']} (${c['contactNumber']})'),
                          ))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setDlgState(() => selectedCustomerId = v);
                  },
                ),
                const SizedBox(height: 10),
              ],
              TextField(
                controller: qtyCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: 'Số lượng kết nối (≥10 giảm 25%–100%)',
                  border: OutlineInputBorder(),
                ),
              ),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Hủy')),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Đặt đơn')),
          ],
        ),
      ),
    );
    if (ok != true || !mounted) return;
    try {
      final res = await ApiService.instance.createOrder(
        customerId: selectedCustomerId,
        planId: plan['planId'] as int,
        quantity: int.tryParse(qtyCtrl.text) ?? 1,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(res['message'].toString())));
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final role = ApiService.instance.currentUser?['role']?.toString() ?? '';
    final canOrder = role == 'Retail' || role == 'Customer' || role == 'Admin';

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 10, 12, 4),
          child: Wrap(
            spacing: 8,
            children: [('', 'Tất cả'), ('D', 'Dial-Up'), ('B', 'Broadband'), ('T', 'Landline')]
                .map((e) => ChoiceChip(
                      label: Text(e.$2),
                      selected: _filter == e.$1,
                      onSelected: (_) {
                        setState(() => _filter = e.$1);
                        _load();
                      },
                    ))
                .toList(),
          ),
        ),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(12),
                    itemCount: _plans.length,
                    itemBuilder: (_, i) {
                      final p = _plans[i] as Map<String, dynamic>;
                      return Card(
                        child: ListTile(
                          leading: CircleAvatar(child: Text(p['typeCode'].toString())),
                          title: Text(p['planName'].toString(), style: const TextStyle(fontWeight: FontWeight.bold)),
                          subtitle: Text(
                            '${p['description'] ?? ''}\nCọc: \$${p['securityDeposit']} • Hiệu lực: ${p['validityMonths']} tháng',
                          ),
                          isThreeLine: true,
                          trailing: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text('\$${p['rentalCharge']}', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.green)),
                              if (canOrder)
                                TextButton(
                                  style: TextButton.styleFrom(padding: EdgeInsets.zero, minimumSize: const Size(48, 24)),
                                  onPressed: () => _quickOrder(p),
                                  child: const Text('Đặt', style: TextStyle(fontSize: 12)),
                                ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
        ),
      ],
    );
  }
}

class _OrdersTab extends StatefulWidget {
  const _OrdersTab();

  @override
  State<_OrdersTab> createState() => _OrdersTabState();
}

class _OrdersTabState extends State<_OrdersTab> {
  List<dynamic> _orders = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.instance.getOrders();
      if (mounted) setState(() => _orders = data);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _approveFeasibility(String orderId) async {
    final remarksCtrl = TextEditingController(text: 'Đã khảo sát đạt yêu cầu qua Mobile App.');
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('Khảo sát đơn $orderId'),
        content: TextField(
          controller: remarksCtrl,
          maxLines: 2,
          decoration: const InputDecoration(labelText: 'Ghi chú khảo sát', border: OutlineInputBorder()),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Hủy')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Duyệt Đạt (Feasible)')),
        ],
      ),
    );
    if (ok != true || !mounted) return;
    try {
      await ApiService.instance.updateFeasibility(orderId, true, true, remarksCtrl.text.trim());
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Đã duyệt khảo sát đơn $orderId')));
      _load();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  Future<void> _activateOrder(Map<String, dynamic> order) async {
    final landlineCtrl = TextEditingController(
      text: order['typeCode'] == 'D' ? (order['existingLandlineId']?.toString() ?? 'T001000000000001') : '',
    );
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('Kích hoạt đơn ${order['orderId']}'),
        content: order['typeCode'] == 'D'
            ? TextField(
                controller: landlineCtrl,
                decoration: const InputDecoration(
                  labelText: 'Account ID Landline gốc (bắt buộc Dial-Up)',
                  border: OutlineInputBorder(),
                ),
              )
            : Text('Xác nhận cấp Account ID 16 ký tự cho khách ${order['customerName']}?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Hủy')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Kích hoạt')),
        ],
      ),
    );
    if (ok != true || !mounted) return;
    try {
      final res = await ApiService.instance.activateConnection(
        orderId: order['orderId'].toString(),
        landlineAccountId: order['typeCode'] == 'D' ? landlineCtrl.text : null,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(res['message'].toString())));
      _load();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final role = ApiService.instance.currentUser?['role']?.toString() ?? '';
    final isTech = role == 'Technical' || role == 'Admin';

    if (_loading) return const Center(child: CircularProgressIndicator());
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: _orders.length,
        itemBuilder: (_, i) {
          final o = _orders[i] as Map<String, dynamic>;
          final feas = o['feasibilityStatus']?.toString() ?? '';
          final st = o['orderStatus']?.toString() ?? '';
          return Card(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(o['orderId'].toString(), style: const TextStyle(fontWeight: FontWeight.bold, fontFamily: 'monospace')),
                      Chip(label: Text('$st • $feas', style: const TextStyle(fontSize: 11))),
                    ],
                  ),
                  Text('[${o['typeCode']}] ${o['planName']}', style: const TextStyle(fontWeight: FontWeight.w600)),
                  Text('KH: ${o['customerName']} • SL: ${o['quantity']} (Giảm ${o['discountPercent']}%)', style: const TextStyle(fontSize: 12, color: Colors.black54)),
                  if (isTech && st != 'Connected') ...[
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [
                        if (feas != 'Feasible')
                          FilledButton.tonalIcon(
                            onPressed: () => _approveFeasibility(o['orderId'].toString()),
                            icon: const Icon(Icons.check_circle_outline, size: 16),
                            label: const Text('Duyệt Khảo sát'),
                          ),
                        if (feas == 'Feasible')
                          FilledButton.icon(
                            onPressed: () => _activateOrder(o),
                            icon: const Icon(Icons.flash_on, size: 16),
                            label: const Text('Kích hoạt Account ID'),
                          ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _ConnectionsTab extends StatefulWidget {
  const _ConnectionsTab();

  @override
  State<_ConnectionsTab> createState() => _ConnectionsTabState();
}

class _ConnectionsTabState extends State<_ConnectionsTab> {
  List<dynamic> _list = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.instance.getConnections();
      if (mounted) setState(() => _list = data);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _setStatus(String accountId, String status) async {
    try {
      await ApiService.instance.updateConnectionStatus(accountId, status);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Đã đổi $accountId → $status')));
      _load();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final role = ApiService.instance.currentUser?['role']?.toString() ?? '';
    final isTech = role == 'Technical' || role == 'Admin';

    if (_loading) return const Center(child: CircularProgressIndicator());
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: _list.length,
        itemBuilder: (_, i) {
          final c = _list[i] as Map<String, dynamic>;
          final accId = c['accountId'].toString();
          return Card(
            child: ListTile(
              title: Text(accId, style: const TextStyle(fontWeight: FontWeight.bold, fontFamily: 'monospace')),
              subtitle: Text(
                '${c['customerName']} • [${c['typeCode']}] ${c['planName']}\n'
                'Trạng thái: ${c['status']} • Công nợ: \$${c['dueAmount']}',
              ),
              isThreeLine: true,
              trailing: isTech
                  ? PopupMenuButton<String>(
                      onSelected: (st) => _setStatus(accId, st),
                      itemBuilder: (_) => const [
                        PopupMenuItem(value: 'Active', child: Text('Active')),
                        PopupMenuItem(value: 'TemporarilyInactive', child: Text('TemporarilyInactive')),
                        PopupMenuItem(value: 'PermanentlyInactive', child: Text('PermanentlyInactive')),
                      ],
                    )
                  : null,
            ),
          );
        },
      ),
    );
  }
}

class _CustomersTab extends StatefulWidget {
  const _CustomersTab();

  @override
  State<_CustomersTab> createState() => _CustomersTabState();
}

class _CustomersTabState extends State<_CustomersTab> {
  List<dynamic> _customers = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.instance.getCustomers();
      if (mounted) setState(() => _customers = data);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: _customers.length,
        itemBuilder: (_, i) {
          final c = _customers[i] as Map<String, dynamic>;
          return Card(
            child: ListTile(
              leading: CircleAvatar(child: Text(c['cityCode'].toString())),
              title: Text('${c['fullName']} (${c['customerType']})', style: const TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('${c['contactNumber']} • ${c['cityName']}\n${c['address']}'),
              isThreeLine: true,
            ),
          );
        },
      ),
    );
  }
}

class _BillsTab extends StatefulWidget {
  const _BillsTab();

  @override
  State<_BillsTab> createState() => _BillsTabState();
}

class _BillsTabState extends State<_BillsTab> {
  List<dynamic> _bills = [];
  List<dynamic> _connections = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.instance.getBills();
      final role = ApiService.instance.currentUser?['role']?.toString() ?? '';
      if (role == 'Accounts' || role == 'Admin') {
        _connections = await ApiService.instance.getConnections();
      }
      if (mounted) setState(() => _bills = data);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _collectPayment(Map<String, dynamic> bill) async {
    final amtCtrl = TextEditingController(text: bill['dueAmount'].toString());
    String method = 'Cash';
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDlg) => AlertDialog(
          title: Text('Thu tiền HĐ #${bill['billId']}'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: amtCtrl,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(labelText: 'Số tiền thu (\$)', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: method,
                decoration: const InputDecoration(labelText: 'Phương thức', border: OutlineInputBorder()),
                items: const [
                  DropdownMenuItem(value: 'Cash', child: Text('Tiền mặt (Cash)')),
                  DropdownMenuItem(value: 'Card', child: Text('Thẻ (Card)')),
                  DropdownMenuItem(value: 'BankTransfer', child: Text('Chuyển khoản')),
                ],
                onChanged: (v) {
                  if (v != null) setDlg(() => method = v);
                },
              ),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Hủy')),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Xác nhận thu')),
          ],
        ),
      ),
    );
    if (ok != true || !mounted) return;
    try {
      final res = await ApiService.instance.recordPayment(
        billId: bill['billId'] as int,
        amountPaid: double.tryParse(amtCtrl.text) ?? 0,
        paymentMethod: method,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Biên lai: ${res['receiptNumber']}')));
      _load();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  Future<void> _generateNewBill() async {
    if (_connections.isEmpty) return;
    String selectedAcc = _connections.first['accountId'].toString();
    final callCtrl = TextEditingController(text: '0');
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDlg) => AlertDialog(
          title: const Text('Xuất Hóa đơn mới (Thuế 12.24%)'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                initialValue: selectedAcc,
                isExpanded: true,
                decoration: const InputDecoration(labelText: 'Account ID', border: OutlineInputBorder()),
                items: _connections
                    .map((c) => DropdownMenuItem<String>(
                          value: c['accountId'].toString(),
                          child: Text('${c['accountId']} (${c['customerName']})', overflow: TextOverflow.ellipsis),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setDlg(() => selectedAcc = v);
                },
              ),
              const SizedBox(height: 10),
              TextField(
                controller: callCtrl,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(labelText: 'Cước phút gọi thêm (\$)', border: OutlineInputBorder()),
              ),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Hủy')),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Phát hành')),
          ],
        ),
      ),
    );
    if (ok != true || !mounted) return;
    try {
      final res = await ApiService.instance.generateBill(
        accountId: selectedAcc,
        callUsageAmount: double.tryParse(callCtrl.text) ?? 0,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Đã xuất HĐ #${res['billId']} — Tổng: \$${res['totalAmount']}')),
      );
      _load();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final role = ApiService.instance.currentUser?['role']?.toString() ?? '';
    final canCollect = role == 'Retail' || role == 'Accounts' || role == 'Admin';
    final canGen = role == 'Accounts' || role == 'Admin';

    if (_loading) return const Center(child: CircularProgressIndicator());
    return Scaffold(
      floatingActionButton: canGen
          ? FloatingActionButton.extended(
              onPressed: _generateNewBill,
              icon: const Icon(Icons.add),
              label: const Text('Xuất HĐ'),
            )
          : null,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView.builder(
          padding: const EdgeInsets.all(12),
          itemCount: _bills.length,
          itemBuilder: (_, i) {
            final b = _bills[i] as Map<String, dynamic>;
            final due = (b['dueAmount'] as num?)?.toDouble() ?? 0;
            return Card(
              child: ListTile(
                title: Text('Hóa đơn #${b['billId']} — ${b['accountId']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                subtitle: Text(
                  '${b['customerName']} • Thuế 12.24%: \$${b['serviceTaxAmount']}\n'
                  'Tổng: \$${b['totalAmount']} | Đã trả: \$${b['paidAmount']} | Còn nợ: \$${b['dueAmount']}',
                ),
                isThreeLine: true,
                trailing: canCollect && due > 0
                    ? FilledButton.tonal(
                        onPressed: () => _collectPayment(b),
                        child: const Text('Thu tiền'),
                      )
                    : Chip(label: Text(b['billStatus'].toString())),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _FeedbackProfileTab extends StatefulWidget {
  const _FeedbackProfileTab();

  @override
  State<_FeedbackProfileTab> createState() => _FeedbackProfileTabState();
}

class _FeedbackProfileTabState extends State<_FeedbackProfileTab> {
  final _commentCtrl = TextEditingController();
  int _rating = 5;
  List<dynamic> _feedbacks = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final data = await ApiService.instance.getFeedbacks();
      if (mounted) setState(() => _feedbacks = data);
    } catch (_) {}
  }

  Future<void> _send() async {
    if (_commentCtrl.text.trim().isEmpty) return;
    try {
      await ApiService.instance.submitFeedback(rating: _rating, comments: _commentCtrl.text.trim());
      _commentCtrl.clear();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Đã gửi phản hồi thành công!')));
      _load();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = ApiService.instance.currentUser;
    final isCustomer = user?['role'] == 'Customer';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: ListTile(
            leading: const CircleAvatar(child: Icon(Icons.person)),
            title: Text(user?['fullName']?.toString() ?? ''),
            subtitle: Text('@${user?['username']} • Vai trò: ${user?['role']}'),
            trailing: IconButton(
              icon: const Icon(Icons.logout, color: Colors.red),
              onPressed: () async {
                await ApiService.instance.logout();
                if (!context.mounted) return;
                Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => const LoginScreen()));
              },
            ),
          ),
        ),
        if (isCustomer) ...[
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text('Gửi phản hồi dịch vụ', style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  DropdownButtonFormField<int>(
                    initialValue: _rating,
                    decoration: const InputDecoration(labelText: 'Đánh giá sao', border: OutlineInputBorder()),
                    items: [5, 4, 3, 2, 1].map((n) => DropdownMenuItem(value: n, child: Text('$n sao'))).toList(),
                    onChanged: (v) => setState(() => _rating = v ?? 5),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _commentCtrl,
                    maxLines: 3,
                    decoration: const InputDecoration(labelText: 'Nội dung góp ý', border: OutlineInputBorder()),
                  ),
                  const SizedBox(height: 10),
                  FilledButton(onPressed: _send, child: const Text('Gửi phản hồi')),
                ],
              ),
            ),
          ),
        ],
        const SizedBox(height: 12),
        const Text('Phản hồi gần đây', style: TextStyle(fontWeight: FontWeight.bold)),
        ..._feedbacks.map((f) => Card(
              child: ListTile(
                title: Text('${f['customerName']} (${f['rating']} ★)'),
                subtitle: Text(f['comments'].toString()),
              ),
            )),
      ],
    );
  }
}

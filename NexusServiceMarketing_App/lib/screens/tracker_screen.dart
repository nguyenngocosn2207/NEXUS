import 'package:flutter/material.dart';
import '../services/api_service.dart';

/// Public & Authenticated lookup for 11-char Order ID and 16-char Account ID.
class TrackerScreen extends StatefulWidget {
  final bool standalone;
  const TrackerScreen({super.key, this.standalone = false});

  @override
  State<TrackerScreen> createState() => _TrackerScreenState();
}

class _TrackerScreenState extends State<TrackerScreen> {
  bool _isOrderMode = true;
  final _idCtrl = TextEditingController(text: 'B0000000001');
  Map<String, dynamic>? _result;
  String? _error;
  bool _loading = false;

  Future<void> _lookup() async {
    setState(() {
      _loading = true;
      _error = null;
      _result = null;
    });
    try {
      final data = _isOrderMode
          ? await ApiService.instance.trackOrder(_idCtrl.text)
          : await ApiService.instance.trackConnection(_idCtrl.text);
      setState(() => _result = data);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final content = ListView(
      padding: const EdgeInsets.all(16),
      children: [
        SegmentedButton<bool>(
          segments: const [
            ButtonSegment(value: true, label: Text('Order ID (11 ký tự)')),
            ButtonSegment(value: false, label: Text('Account ID (16 ký tự)')),
          ],
          selected: {_isOrderMode},
          onSelectionChanged: (s) {
            setState(() {
              _isOrderMode = s.first;
              _idCtrl.text = _isOrderMode ? 'B0000000001' : 'B001000000000001';
              _result = null;
              _error = null;
            });
          },
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _idCtrl,
                decoration: InputDecoration(
                  labelText: _isOrderMode ? 'Nhập Order ID' : 'Nhập Account ID',
                  border: const OutlineInputBorder(),
                ),
              ),
            ),
            const SizedBox(width: 8),
            FilledButton.icon(
              onPressed: _loading ? null : _lookup,
              icon: const Icon(Icons.search),
              label: const Text('Tìm'),
            ),
          ],
        ),
        if (_error != null)
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
          ),
        if (_result != null) ...[
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: _isOrderMode ? _buildOrderCard(_result!) : _buildAccountCard(_result!),
            ),
          ),
        ],
      ],
    );

    if (!widget.standalone) return content;
    return Scaffold(appBar: AppBar(title: const Text('Tra cứu Nexus ID')), body: content);
  }

  Widget _buildOrderCard(Map<String, dynamic> d) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Order ID: ${d['orderId']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
        const Divider(),
        Text('Khách hàng: ${d['customerName'] ?? '-'} (${d['contactNumber'] ?? '-'})'),
        Text('Gói dịch vụ: [${d['typeCode']}] ${d['planName'] ?? '-'}'),
        Text('Số lượng: ${d['quantity']} kết nối • Chiết khấu: ${d['discountPercent']}%'),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          children: [
            Chip(label: Text('Trạng thái: ${d['orderStatus']}')),
            Chip(label: Text('Khảo sát: ${d['feasibilityStatus']}')),
          ],
        ),
        if (d['feasibilityRemarks'] != null) Text('Ghi chú KT: ${d['feasibilityRemarks']}'),
      ],
    );
  }

  Widget _buildAccountCard(Map<String, dynamic> d) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Account ID: ${d['accountId']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
        const Divider(),
        Text('Khách hàng: ${d['customerName'] ?? '-'}'),
        Text('Gói cước: ${d['planName'] ?? '-'}'),
        Text('Trạng thái kết nối: ${d['status']}', style: const TextStyle(fontWeight: FontWeight.w600)),
        const SizedBox(height: 8),
        Text('Tổng hóa đơn: \$${(d['totalBilled'] ?? 0).toString()}'),
        Text('Đã thanh toán: \$${(d['totalPaid'] ?? 0).toString()}', style: const TextStyle(color: Colors.green)),
        Text('Còn nợ (Due): \$${(d['dueAmount'] ?? 0).toString()}', style: const TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
      ],
    );
  }
}

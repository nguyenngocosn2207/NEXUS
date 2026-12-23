import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, CreditCard, Search } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BillingPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const isAccounts = ['Admin', 'Accounts'].includes(user?.role);
  const canCollect = ['Admin', 'Retail', 'Accounts'].includes(user?.role);

  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [connections, setConnections] = useState([]);
  const [showGen, setShowGen] = useState(searchParams.get('new') === '1');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchAcc, setSearchAcc] = useState('');
  const [payModal, setPayModal] = useState(null);
  const [msg, setMsg] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const in10Days = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);

  const [billForm, setBillForm] = useState({
    accountId: searchParams.get('accountId') || '',
    billingPeriodStart: monthAgo,
    billingPeriodEnd: today,
    callUsageAmount: 0,
    equipmentCharge: 0,
    includeSecurityDeposit: false,
    dueDate: in10Days
  });
  const [payForm, setPayForm] = useState({ amountPaid: 0, paymentMethod: 'Cash' });

  const load = () => {
    api.get('/billing/bills').then((r) => setBills(r.data));
    api.get('/billing/payments').then((r) => setPayments(r.data));
    api.get('/connections').then((r) => setConnections(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  // Auto-suggest spoiled equipment replacement fee when selecting an Account ID
  const handleSelectAccount = (accountId) => {
    const conn = connections.find((c) => c.accountId === accountId);
    const spoiledFee = conn?.equipments
      ?.filter((e) => e.conditionStatus === 'Spoiled')
      .reduce((s, e) => s + Number(e.replacementFee || 0), 0) || 0;
    setBillForm({ ...billForm, accountId, equipmentCharge: spoiledFee });
  };

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      if (statusFilter && b.billStatus !== statusFilter) return false;
      if (searchAcc.trim() && !b.accountId.toLowerCase().includes(searchAcc.trim().toLowerCase()) && !b.customerName.toLowerCase().includes(searchAcc.trim().toLowerCase())) return false;
      return true;
    });
  }, [bills, statusFilter, searchAcc]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const { data } = await api.post('/billing/bills', {
        ...billForm,
        callUsageAmount: Number(billForm.callUsageAmount),
        equipmentCharge: Number(billForm.equipmentCharge)
      });
      setMsg(`Đã xuất hóa đơn #${data.billId} (Thuế 12.24%: $${data.serviceTaxAmount}, Tổng: $${data.totalAmount})`);
      setShowGen(false);
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Lỗi xuất hóa đơn');
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/billing/payments', {
        billId: payModal.billId,
        amountPaid: Number(payForm.amountPaid),
        paymentMethod: payForm.paymentMethod,
        shopId: user?.shopId || null
      });
      setPayModal(null);
      setMsg(`Thu tiền thành công! Biên lai: ${data.receiptNumber} — Còn nợ: $${Number(data.remainingDue).toFixed(2)}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi ghi nhận thanh toán');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === 'Retail'
              ? 'Thu tiền Hóa đơn & Biên lai tại Quầy'
              : user?.role === 'Accounts'
                ? 'Phát hành Hóa đơn (Thuế 12.24%) & Quản lý Công nợ'
                : 'Hóa đơn Trả sau & Thanh toán'}
          </h1>
          <p className="text-sm text-slate-500">
            {user?.role === 'Retail'
              ? 'Tra cứu hóa đơn của khách hàng, ghi nhận thanh toán Cash/Card/Chuyển khoản và xuất số biên lai.'
              : 'Kế toán độc quyền xuất hóa đơn trả sau (tự cộng thuế 12.24%); Cửa hàng & Kế toán ghi nhận thanh toán.'}
          </p>
        </div>
        {isAccounts && (
          <button onClick={() => setShowGen(!showGen)} className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> {showGen ? 'Đóng form xuất HĐ' : 'Xuất hóa đơn mới (Accounts)'}
          </button>
        )}
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">{msg}</div>}

      {showGen && isAccounts && (
        <form onSubmit={handleGenerate} className="bg-white rounded-xl border border-amber-200 p-5 shadow-sm grid sm:grid-cols-3 gap-3 text-sm">
          <select required value={billForm.accountId} onChange={(e) => handleSelectAccount(e.target.value)} className="border rounded-lg px-3 py-2 sm:col-span-2">
            <option value="">-- Chọn kết nối (Account ID) --</option>
            {connections.map((c) => <option key={c.accountId} value={c.accountId}>{c.accountId} — {c.customerName} ({c.planName} - ${c.rentalCharge})</option>)}
          </select>
          <input type="date" value={billForm.dueDate} onChange={(e) => setBillForm({ ...billForm, dueDate: e.target.value })} className="border rounded-lg px-3 py-2" title="Hạn thanh toán" />
          <div>
            <label className="text-[11px] text-slate-500">Cước phút gọi Landline ($)</label>
            <input type="number" step="0.01" min="0" value={billForm.callUsageAmount} onChange={(e) => setBillForm({ ...billForm, callUsageAmount: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Phí đền bù thiết bị hỏng ($)</label>
            <input type="number" step="0.01" min="0" value={billForm.equipmentCharge} onChange={(e) => setBillForm({ ...billForm, equipmentCharge: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <label className="flex items-center gap-2 text-xs px-2 pt-4">
            <input type="checkbox" checked={billForm.includeSecurityDeposit} onChange={(e) => setBillForm({ ...billForm, includeSecurityDeposit: e.target.checked })} />
            <span>Kèm tiền cọc (Security Deposit) &amp; chiết khấu nhóm</span>
          </label>
          <button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold py-2 sm:col-span-3">
            Tính thuế 12.24% &amp; Phát hành hóa đơn
          </button>
        </form>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap gap-2.5 items-center text-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            placeholder="Tìm theo Account ID hoặc Tên khách hàng..."
            value={searchAcc}
            onChange={(e) => setSearchAcc(e.target.value)}
            className="w-full border rounded-lg pl-9 pr-3 py-1.5 text-xs"
          />
        </div>
        {['', 'Unpaid', 'Partial', 'Paid'].map((st) => (
          <button
            key={st || 'ALL'}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {st || 'Tất cả'}
          </button>
        ))}
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b font-bold text-slate-800 text-sm">Danh sách Hóa đơn ({filteredBills.length})</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3">HĐ #</th>
              <th className="p-3">Account ID / Khách</th>
              <th className="p-3">Chi tiết cước</th>
              <th className="p-3">Thuế (12.24%)</th>
              <th className="p-3">Tổng tiền</th>
              <th className="p-3">Đã trả / Còn nợ</th>
              <th className="p-3">Trạng thái</th>
              {canCollect && <th className="p-3 text-right">Thu tiền</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBills.map((b) => (
              <tr key={b.billId} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-bold">#{b.billId}</td>
                <td className="p-3">
                  <div className="font-mono text-xs font-bold text-emerald-700">{b.accountId}</div>
                  <div className="text-xs text-slate-600">{b.customerName} • {b.planName}</div>
                </td>
                <td className="p-3 text-xs space-y-0.5">
                  <div>Thuê bao: ${Number(b.rentalAmount).toFixed(2)}</div>
                  {b.callUsageAmount > 0 && <div>Cước gọi: +${Number(b.callUsageAmount).toFixed(2)}</div>}
                  {b.equipmentCharge > 0 && <div className="text-rose-700">Đền bù TB: +${Number(b.equipmentCharge).toFixed(2)}</div>}
                  {b.securityDepositAmt > 0 && <div>Tiền cọc: +${Number(b.securityDepositAmt).toFixed(2)}</div>}
                  {b.discountAmount > 0 && <div className="text-emerald-700">Chiết khấu: -${Number(b.discountAmount).toFixed(2)}</div>}
                  {b.previousDueAmount > 0 && <div className="text-amber-700">Nợ cũ: +${Number(b.previousDueAmount).toFixed(2)}</div>}
                </td>
                <td className="p-3 text-xs">${Number(b.serviceTaxAmount).toFixed(2)}</td>
                <td className="p-3 font-bold">${Number(b.totalAmount).toFixed(2)}</td>
                <td className="p-3 text-xs">
                  <div className="text-emerald-700">Đã trả: ${Number(b.paidAmount).toFixed(2)}</div>
                  <div className="text-rose-700 font-semibold">Còn nợ: ${Number(b.dueAmount).toFixed(2)}</div>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                    b.billStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' :
                    b.billStatus === 'Partial' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>{b.billStatus}</span>
                </td>
                {canCollect && (
                  <td className="p-3 text-right">
                    {b.dueAmount > 0 && (
                      <button
                        onClick={() => { setPayModal(b); setPayForm({ amountPaid: Number(b.dueAmount).toFixed(2), paymentMethod: 'Cash' }); }}
                        className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Thu tiền
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payments History */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b font-bold text-slate-800 text-sm">Lịch sử Biên lai Thanh toán ({payments.length})</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3">Số biên lai</th>
              <th className="p-3">HĐ # / Account ID</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Nơi thu &amp; NV thu</th>
              <th className="p-3">Số đã nộp</th>
              <th className="p-3">Còn nợ sau thu</th>
              <th className="p-3">Phương thức</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p.paymentId}>
                <td className="p-3 font-mono font-semibold text-sky-700">{p.receiptNumber}</td>
                <td className="p-3 font-mono text-xs">#{p.billId} • {p.accountId}</td>
                <td className="p-3">{p.customerName}</td>
                <td className="p-3 text-xs">{p.shopName} ({p.receivedBy})</td>
                <td className="p-3 font-bold text-emerald-700">${Number(p.amountPaid).toFixed(2)}</td>
                <td className="p-3 text-rose-700">${Number(p.remainingDue).toFixed(2)}</td>
                <td className="p-3 text-xs">{p.paymentMethod}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handlePay} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl space-y-4 text-sm">
            <h3 className="text-lg font-bold">Ghi nhận thanh toán — HĐ #{payModal.billId}</h3>
            <div className="text-xs text-slate-600">
              Khách hàng: <strong>{payModal.customerName}</strong><br />
              Còn nợ hiện tại: <strong className="text-rose-700">${Number(payModal.dueAmount).toFixed(2)}</strong>
            </div>
            <input type="number" step="0.01" min="0.01" required value={payForm.amountPaid} onChange={(e) => setPayForm({ ...payForm, amountPaid: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Số tiền thu ($)" />
            <select value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })} className="w-full border rounded-lg px-3 py-2">
              <option value="Cash">Tiền mặt (Cash)</option>
              <option value="Card">Thẻ ngân hàng (Card)</option>
              <option value="BankTransfer">Chuyển khoản</option>
              <option value="Cheque">Séc (Cheque)</option>
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPayModal(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Xác nhận thu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

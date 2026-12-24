import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wifi, DollarSign, AlertTriangle, Calculator, Plus, Receipt
} from 'lucide-react';
import api from '../../api/client';
import StatCard from './StatCard';

export default function AccountsDashboard({ user }) {
  const [bills, setBills] = useState([]);
  const [connections, setConnections] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/billing/bills'),
      api.get('/connections'),
      api.get('/billing/payments')
    ]).then(([b, c, p]) => {
      setBills(b.data);
      setConnections(c.data);
      setPayments(p.data);
    }).catch(() => {});
  }, []);

  const totalBilled = bills.reduce((s, b) => s + Number(b.totalAmount), 0);
  const totalPaid = payments.reduce((s, p) => s + Number(p.amountPaid), 0);
  const unpaidBills = bills.filter((b) => b.dueAmount > 0);
  const totalDue = unpaidBills.reduce((s, b) => s + Number(b.dueAmount), 0);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
            <Calculator className="w-3.5 h-3.5" /> Phòng Kế toán &amp; Xuất hóa đơn (Accounts Dept)
          </div>
          <h1 className="text-2xl font-bold mt-2">Xin chào, {user?.fullName}</h1>
          <p className="text-sm text-amber-100 mt-1">
            Độc quyền phát hành hóa đơn trả sau (tự cộng thuế dịch vụ 12.24% &amp; chiết khấu doanh nghiệp), theo dõi công nợ và biên lai thu tiền.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/billing?new=1" className="px-4 py-2 rounded-lg bg-white text-amber-700 hover:bg-amber-50 text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> Xuất Hóa đơn mới (12.24%)
          </Link>
          <Link to="/connections" className="px-4 py-2 rounded-lg bg-amber-900/40 hover:bg-amber-900/60 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <Wifi className="w-4 h-4" /> Công nợ theo Kết nối
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Tổng đã xuất hóa đơn" val={`$${totalBilled.toFixed(2)}`} sub={`${bills.length} hóa đơn`} icon={Receipt} color="text-amber-600 bg-amber-50" />
        <StatCard label="Tổng thực thu" val={`$${totalPaid.toFixed(2)}`} sub={`${payments.length} biên lai`} icon={DollarSign} color="text-emerald-600 bg-emerald-50" />
        <StatCard label="Tổng công nợ chưa thu" val={`$${totalDue.toFixed(2)}`} sub={`${unpaidBills.length} hóa đơn chưa xong`} icon={AlertTriangle} color="text-rose-600 bg-rose-50" />
        <StatCard label="Kết nối đang tính cước" val={connections.filter((c) => c.status === 'Active').length} sub={`Trên tổng ${connections.length} kết nối`} icon={Wifi} color="text-sky-600 bg-sky-50" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b bg-amber-50/60 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm">Hóa đơn chưa thanh toán đủ ({unpaidBills.length})</h2>
            <Link to="/billing" className="text-xs font-semibold text-amber-700 hover:underline">Xử lý ngay →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {unpaidBills.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">Tất cả hóa đơn đã được thanh toán đủ.</div>
            ) : unpaidBills.map((b) => (
              <div key={b.billId} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <div className="font-bold">HĐ #{b.billId} — {b.customerName}</div>
                  <div className="text-xs text-slate-500 font-mono">{b.accountId} • Thuế: ${Number(b.serviceTaxAmount).toFixed(2)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-rose-700">Còn nợ ${Number(b.dueAmount).toFixed(2)}</div>
                  <span className="text-xs text-amber-700 font-semibold">{b.billStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="font-bold text-slate-900 text-sm">Kết nối Active sẵn sàng lập hóa đơn kỳ mới</h2>
          <div className="space-y-2">
            {connections.filter((c) => c.status === 'Active').map((c) => {
              const spoiled = c.equipments?.filter((e) => e.conditionStatus === 'Spoiled') || [];
              return (
                <div key={c.accountId} className="p-3 rounded-lg bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-mono font-bold text-emerald-700">{c.accountId}</div>
                    <div className="font-medium text-slate-800">{c.customerName} — {c.planName} (${Number(c.rentalCharge).toFixed(2)})</div>
                    {spoiled.length > 0 && (
                      <div className="text-rose-600 font-semibold mt-0.5">Có {spoiled.length} thiết bị báo hỏng cần cộng phí đền bù!</div>
                    )}
                  </div>
                  <Link to={`/billing?new=1&accountId=${c.accountId}`} className="px-2.5 py-1.5 rounded bg-amber-600 text-white font-semibold hover:bg-amber-700 shrink-0">
                    Xuất HĐ
                  </Link>
                </div>
              );
            })}
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Công thức hóa đơn SRS:</strong> Tổng trước thuế = (Thuê bao + Cước gọi + Đền bù TB + Tiền cọc − Chiết khấu nhóm) → Cộng <strong>Thuế dịch vụ 12.24%</strong> + Nợ kỳ trước.
          </div>
        </div>
      </div>
    </div>
  );
}

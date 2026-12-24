import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, ClipboardList, DollarSign, Store, Plus, ArrowRight, Receipt
} from 'lucide-react';
import api from '../../api/client';
import StatCard from './StatCard';

export default function RetailDashboard({ user }) {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bills, setBills] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [connTypes, setConnTypes] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/customers'),
      api.get('/orders'),
      api.get('/billing/bills'),
      api.get('/master/discount-schemes'),
      api.get('/master/connection-types')
    ]).then(([c, o, b, d, ct]) => {
      setCustomers(c.data);
      setOrders(o.data);
      setBills(b.data);
      setDiscounts(d.data);
      setConnTypes(ct.data);
    }).catch(() => {});
  }, []);

  const unpaidBills = bills.filter((b) => b.dueAmount > 0);
  const totalDue = unpaidBills.reduce((s, b) => s + Number(b.dueAmount), 0);

  return (
    <div className="space-y-6">
      {/* Retail Hero Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-sky-600 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
            <Store className="w-3.5 h-3.5" /> Quầy giao dịch bán hàng (Retail Outlet)
          </div>
          <h1 className="text-2xl font-bold mt-2">Xin chào, {user?.fullName}</h1>
          <p className="text-sm text-blue-100 mt-1">
            Tiếp nhận hồ sơ khách hàng, lập đơn đăng ký (sinh Order ID 11 ký tự), đổi gói cước và thu tiền tại quầy.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/organization" className="px-4 py-2 rounded-lg bg-white text-blue-700 hover:bg-blue-50 text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> Thêm Khách hàng
          </Link>
          <Link to="/orders?new=1" className="px-4 py-2 rounded-lg bg-blue-900/50 hover:bg-blue-900/70 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4" /> Lập Đơn mới
          </Link>
          <Link to="/billing" className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <Receipt className="w-4 h-4" /> Thu tiền quầy
          </Link>
        </div>
      </div>

      {/* Retail KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Khách hàng đang quản lý" val={customers.length} sub="Cá nhân & Doanh nghiệp" icon={Users} color="text-blue-600 bg-blue-50" />
        <StatCard label="Tổng đơn đã tiếp nhận" val={orders.length} sub={`${orders.filter((o) => o.orderStatus === 'Pending').length} đơn chờ khảo sát`} icon={ClipboardList} color="text-indigo-600 bg-indigo-50" />
        <StatCard label="Hóa đơn chờ thu tại quầy" val={unpaidBills.length} sub="Chưa thanh toán đủ" icon={Receipt} color="text-amber-600 bg-amber-50" />
        <StatCard label="Công nợ cần thu" val={`$${totalDue.toFixed(2)}`} sub="Hỗ trợ Cash / Card / CK" icon={DollarSign} color="text-rose-600 bg-rose-50" />
      </div>

      {/* Main Retail Action Panels */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Unpaid Bills ready to collect */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b flex items-center justify-between bg-blue-50/50">
            <h2 className="font-bold text-slate-900 text-sm">Hóa đơn còn nợ — Sẵn sàng thu tiền tại quầy</h2>
            <Link to="/billing" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
              Mở trang Thu tiền <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {unpaidBills.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">Không có hóa đơn nào còn nợ.</div>
            ) : unpaidBills.slice(0, 5).map((b) => (
              <div key={b.billId} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50">
                <div>
                  <div className="text-sm font-bold text-slate-900">HĐ #{b.billId} — {b.customerName}</div>
                  <div className="text-xs text-slate-500 font-mono">{b.accountId} • {b.planName}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-rose-700">Nợ ${Number(b.dueAmount).toFixed(2)}</div>
                  <Link to="/billing" className="text-xs font-semibold text-blue-600 hover:underline">Thu tiền →</Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders & Sales Quick Quote */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">Đơn đăng ký gần đây</h2>
              <Link to="/orders" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
                Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {orders.slice(0, 4).map((o) => (
                <div key={o.orderId} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-mono font-bold text-blue-700 mr-2">{o.orderId}</span>
                    <span className="font-medium text-slate-800">{o.customerName}</span>
                    <div className="text-xs text-slate-500">[{o.typeCode}] {o.planName} × {o.quantity}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-semibold">{o.orderStatus}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Sales Reference */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <h3 className="font-bold text-slate-900 text-sm mb-2.5">Bảng tư vấn nhanh: Tiền cọc &amp; Chiết khấu Doanh nghiệp</h3>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {connTypes.map((ct) => (
                <div key={ct.typeCode} className="p-2.5 rounded-lg bg-blue-50/70 text-center">
                  <div className="text-xs font-bold text-blue-800">[{ct.typeCode}] {ct.typeName.split(' ')[0]}</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">Cọc ${Number(ct.securityDeposit).toFixed(0)}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {discounts.map((d) => (
                <div key={d.schemeId} className="flex justify-between p-2 rounded bg-slate-50 border border-slate-100">
                  <span className="text-slate-600">{d.minConnections}{d.maxConnections ? `–${d.maxConnections}` : '+'} kết nối</span>
                  <span className="font-bold text-emerald-700">Giảm {d.discountPercent}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

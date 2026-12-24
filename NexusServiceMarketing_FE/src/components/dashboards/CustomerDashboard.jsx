import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList, Wifi, DollarSign, MessageSquare, UserCircle2, Package
} from 'lucide-react';
import api from '../../api/client';
import StatCard from './StatCard';

export default function CustomerDashboard({ user }) {
  const [orders, setOrders] = useState([]);
  const [connections, setConnections] = useState([]);
  const [bills, setBills] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/orders'),
      api.get('/connections'),
      api.get('/billing/bills'),
      api.get('/feedbacks')
    ]).then(([o, c, b, f]) => {
      setOrders(o.data);
      setConnections(c.data);
      setBills(b.data);
      setFeedbacks(f.data);
    }).catch(() => {});
  }, []);

  const totalDue = bills.reduce((s, b) => s + Number(b.dueAmount), 0);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-sky-700 to-cyan-600 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
            <UserCircle2 className="w-3.5 h-3.5" /> Cổng Dịch Vụ Khách Hàng Nexus
          </div>
          <h1 className="text-2xl font-bold mt-2">Xin chào, {user?.fullName}</h1>
          <p className="text-sm text-sky-100 mt-1">
            Theo dõi trạng thái đơn đăng ký, quản lý đường truyền Internet/Landline, kiểm tra hóa đơn công nợ và gửi phản hồi chất lượng.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/plans" className="px-4 py-2 rounded-lg bg-white text-sky-700 hover:bg-sky-50 text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm">
            <Package className="w-4 h-4" /> Đăng ký Gói mới
          </Link>
          <Link to="/tracker" className="px-4 py-2 rounded-lg bg-sky-900/40 hover:bg-sky-900/60 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            Tra cứu Order / Account ID
          </Link>
          <Link to="/feedback" className="px-4 py-2 rounded-lg bg-cyan-900/40 hover:bg-cyan-900/60 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4" /> Gửi đánh giá
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Đơn đăng ký của tôi" val={orders.length} sub={`${orders.filter((o) => o.orderStatus === 'Pending').length} đơn đang xử lý`} icon={ClipboardList} color="text-sky-600 bg-sky-50" />
        <StatCard label="Kết nối đang sử dụng" val={connections.filter((c) => c.status === 'Active').length} sub={`Tổng ${connections.length} tài khoản`} icon={Wifi} color="text-emerald-600 bg-emerald-50" />
        <StatCard label="Công nợ cần thanh toán" val={`$${totalDue.toFixed(2)}`} sub={`${bills.filter((b) => b.dueAmount > 0).length} hóa đơn còn nợ`} icon={DollarSign} color="text-rose-600 bg-rose-50" />
        <StatCard label="Phản hồi đã gửi" val={feedbacks.length} sub="Đánh giá dịch vụ Nexus" icon={MessageSquare} color="text-purple-600 bg-purple-50" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm">Kết nối của tôi (Account ID 16 ký tự)</h2>
            <Link to="/connections" className="text-xs font-semibold text-sky-700 hover:underline">Đổi gói / Chi tiết →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {connections.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">Bạn chưa có kết nối nào được kích hoạt.</div>
            ) : connections.map((c) => (
              <div key={c.accountId} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <div className="font-mono font-bold text-emerald-700">{c.accountId}</div>
                  <div className="font-medium text-slate-800">[{c.typeCode}] {c.planName}</div>
                  <div className="text-xs text-slate-500">
                    Thiết bị: {c.equipments?.length ? c.equipments.map((e) => e.productName).join(', ') : 'Không có'}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">{c.status}</span>
                  <div className="text-xs text-rose-700 font-semibold mt-1">Nợ: ${Number(c.dueAmount).toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm">Đơn đăng ký &amp; Hóa đơn gần đây</h2>
            <Link to="/billing" className="text-xs font-semibold text-sky-700 hover:underline">Xem hóa đơn →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {orders.slice(0, 4).map((o) => (
              <div key={o.orderId} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <div className="font-mono font-bold text-sky-700">{o.orderId}</div>
                  <div className="text-xs text-slate-600">[{o.typeCode}] {o.planName} • SL: {o.quantity}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-semibold">
                  {o.orderStatus} ({o.feasibilityStatus})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

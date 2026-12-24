import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, ClipboardList, Wifi, DollarSign, AlertTriangle, MessageSquare,
  ShieldCheck, Package, Warehouse, Building2
} from 'lucide-react';
import api from '../../api/client';
import StatCard from './StatCard';

export default function AdminDashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [discounts, setDiscounts] = useState([]);
  const [connTypes, setConnTypes] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/master/dashboard'),
      api.get('/master/discount-schemes'),
      api.get('/master/connection-types')
    ]).then(([s, d, c]) => {
      setStats(s.data);
      setDiscounts(d.data);
      setConnTypes(c.data);
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Bảng Điều Khiển Quản Trị Toàn Hệ Thống (Admin)
          </div>
          <h1 className="text-2xl font-bold mt-2">Xin chào, {user?.fullName}</h1>
          <p className="text-sm text-purple-100 mt-1">
            Quản lý danh mục gói cước, hệ thống cửa hàng bán lẻ, 4 nhóm nhân viên, nhà cung cấp, tồn kho và giám sát toàn bộ doanh thu.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/plans" className="px-3.5 py-2 rounded-lg bg-white text-purple-800 hover:bg-purple-50 text-xs font-bold inline-flex items-center gap-1.5">
            <Package className="w-4 h-4" /> Gói cước ({stats?.totalPlans ?? '-'})
          </Link>
          <Link to="/organization" className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Building2 className="w-4 h-4" /> Cửa hàng &amp; NV ({stats?.totalShops ?? '-'} / {stats?.totalEmployees ?? '-'})
          </Link>
          <Link to="/inventory" className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Warehouse className="w-4 h-4" /> Kho &amp; NCC
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Tổng khách hàng" val={stats?.totalCustomers ?? '-'} sub={`${stats?.totalShops ?? '-'} cửa hàng bán lẻ`} icon={Users} color="text-sky-600 bg-sky-50" />
        <StatCard label="Đơn đăng ký" val={stats ? `${stats.totalOrders} đơn` : '-'} sub={stats ? `${stats.pendingOrders} chờ KS • ${stats.approvedOrders ?? 0} chờ kích hoạt` : ''} icon={ClipboardList} color="text-indigo-600 bg-indigo-50" />
        <StatCard label="Kết nối Active" val={stats?.activeConnections ?? '-'} sub={`${stats?.inactiveConnections ?? 0} tạm ngưng / hủy`} icon={Wifi} color="text-emerald-600 bg-emerald-50" />
        <StatCard label="Đã thu / Công nợ" val={stats ? `$${Number(stats.totalCollected).toFixed(2)} / $${Number(stats.outstandingDue).toFixed(2)}` : '-'} sub={`${stats?.unpaidBills ?? 0} hóa đơn chưa thu đủ`} icon={DollarSign} color="text-amber-600 bg-amber-50" />
        <StatCard label="Cảnh báo Thiết bị" val={`${stats?.lowStockProducts ?? 0} kho thấp`} sub={`${stats?.spoiledEquipments ?? 0} thiết bị báo hỏng`} icon={AlertTriangle} color="text-rose-600 bg-rose-50" />
        <StatCard label="Phản hồi Khách hàng" val={stats?.totalFeedbacks ?? '-'} sub="Đánh giá chất lượng dịch vụ" icon={MessageSquare} color="text-purple-600 bg-purple-50" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Tiền đặt cọc hoàn trả (Security Deposit) &amp; Thuế</h2>
          <div className="space-y-2.5 text-sm">
            {connTypes.map((ct) => (
              <div key={ct.typeCode} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                <div>
                  <span className="font-mono font-bold text-purple-700 mr-2">[{ct.typeCode}]</span>
                  <span className="font-medium text-slate-800">{ct.typeName}</span>
                </div>
                <span className="font-bold text-emerald-700">${Number(ct.securityDeposit).toFixed(2)}</span>
              </div>
            ))}
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <strong>Thuế dịch vụ (Service Tax):</strong> 12.24% tự động cộng vào tổng hóa đơn trả sau do Bộ phận Kế toán xuất.
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Chính sách chiết khấu Doanh nghiệp (Bulk Schemes)</h2>
          <div className="space-y-2 text-sm">
            {discounts.map((d) => (
              <div key={d.schemeId} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                <div>
                  <div className="font-medium text-slate-800">{d.schemeName}</div>
                  <div className="text-xs text-slate-500">
                    Từ {d.minConnections} {d.maxConnections ? `đến ${d.maxConnections}` : 'trở lên'} kết nối
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                  Giảm {d.discountPercent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

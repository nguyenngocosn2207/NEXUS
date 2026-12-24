import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList, Wifi, AlertTriangle, Wrench, ArrowRight, CheckCircle2, Zap, Warehouse
} from 'lucide-react';
import api from '../../api/client';
import StatCard from './StatCard';

export default function TechnicalDashboard({ user }) {
  const [orders, setOrders] = useState([]);
  const [connections, setConnections] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/orders'),
      api.get('/connections'),
      api.get('/inventory/products')
    ]).then(([o, c, p]) => {
      setOrders(o.data);
      setConnections(c.data);
      setProducts(p.data);
    }).catch(() => {});
  }, []);

  const pendingFeas = orders.filter((o) => o.feasibilityStatus === 'Pending');
  const readyToActivate = orders.filter((o) => o.feasibilityStatus === 'Feasible' && o.orderStatus !== 'Connected');
  const actionQueue = [...pendingFeas, ...readyToActivate];
  const activeConns = connections.filter((c) => c.status === 'Active').length;
  const inactiveConns = connections.length - activeConns;
  const spoiledCount = connections.reduce((sum, c) => sum + (c.equipments?.filter((e) => e.conditionStatus === 'Spoiled').length || 0), 0);

  return (
    <div className="space-y-6">
      {/* Technical Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full">
            <Wrench className="w-3.5 h-3.5" /> Trung tâm Điều hành Kỹ thuật (Technical Dept)
          </div>
          <h1 className="text-2xl font-bold mt-2">Xin chào, {user?.fullName}</h1>
          <p className="text-sm text-emerald-100 mt-1">
            Khảo sát khả thi (Feasibility Check), kích hoạt Account ID 16 ký tự, cấp/báo hỏng thiết bị và quản lý trạng thái đường truyền.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/orders?tab=pending" className="px-4 py-2 rounded-lg bg-white text-emerald-800 hover:bg-emerald-50 text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm">
            <CheckCircle2 className="w-4 h-4" /> Khảo sát &amp; Kích hoạt ({actionQueue.length})
          </Link>
          <Link to="/connections" className="px-4 py-2 rounded-lg bg-emerald-900/50 hover:bg-emerald-900/70 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <Wifi className="w-4 h-4" /> Quản lý Kết nối
          </Link>
          <Link to="/inventory" className="px-4 py-2 rounded-lg bg-teal-900/50 hover:bg-teal-900/70 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <Warehouse className="w-4 h-4" /> Kho Thiết bị
          </Link>
        </div>
      </div>

      {/* Technical KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Đơn chờ khảo sát (Pending)" val={pendingFeas.length} sub="Cần kiểm tra khoảng cách & cổng" icon={ClipboardList} color="text-amber-600 bg-amber-50" />
        <StatCard label="Đạt KS — Chờ kích hoạt" val={readyToActivate.length} sub="Sẵn sàng cấp Account ID 16 ký tự" icon={Zap} color="text-emerald-600 bg-emerald-50" />
        <StatCard label="Kết nối Active / Ngưng" val={`${activeConns} / ${inactiveConns}`} sub={`Tổng ${connections.length} đường truyền`} icon={Wifi} color="text-sky-600 bg-sky-50" />
        <StatCard label="Thiết bị báo hỏng (Spoiled)" val={spoiledCount} sub={`${products.filter((p) => p.stockQuantity < 15).length} loại sắp hết kho`} icon={AlertTriangle} color="text-rose-600 bg-rose-50" />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Technical Action Queue */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b bg-emerald-50/60 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm">Hàng đợi Việc cần xử lý của Kỹ thuật ({actionQueue.length})</h2>
            <Link to="/orders" className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1">
              Mở danh sách Đơn <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {actionQueue.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Tuyệt vời! Hiện không còn đơn nào đang chờ khảo sát hoặc chờ kích hoạt.
              </div>
            ) : actionQueue.map((o) => (
              <div key={o.orderId} className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-700">{o.orderId}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      o.feasibilityStatus === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {o.feasibilityStatus === 'Pending' ? 'Bước 1: Chờ khảo sát' : 'Bước 2: Chờ kích hoạt'}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-800 mt-1">
                    {o.customerName} — [{o.typeCode}] {o.planName} (SL: {o.quantity})
                  </div>
                  <div className="text-xs text-slate-500">{o.cityName} • SĐT: {o.contactNumber}</div>
                </div>
                <Link
                  to={`/orders?orderId=${o.orderId}`}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold text-white inline-flex items-center gap-1.5 ${
                    o.feasibilityStatus === 'Pending' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {o.feasibilityStatus === 'Pending' ? <><CheckCircle2 className="w-3.5 h-3.5" /> Khảo sát ngay</> : <><Zap className="w-3.5 h-3.5" /> Kích hoạt ngay</>}
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Equipment Stock & Technical Rules */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-slate-900 text-sm">Tồn kho Thiết bị lắp đặt</h2>
              <Link to="/inventory" className="text-xs font-semibold text-emerald-700 hover:underline">Cập nhật kho →</Link>
            </div>
            <div className="space-y-2">
              {products.map((p) => (
                <div key={p.productId} className="p-3 rounded-lg bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-800">{p.productName}</div>
                    <div className="text-slate-500">{p.category} • Phí đền hỏng: ${Number(p.replacementCost).toFixed(0)}</div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-bold ${
                    p.stockQuantity < 15 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    Tồn: {p.stockQuantity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 space-y-1.5">
            <div className="font-bold text-sm text-emerald-900">Quy chuẩn Kỹ thuật theo SRS</div>
            <div>• <strong>Dial-Up (D):</strong> Bắt buộc có kết nối Landline (<strong>T</strong>) Active của Nexus (VD mẫu: <code className="font-mono bg-white px-1 rounded">T001000000000001</code>).</div>
            <div>• <strong>Account ID (16 ký tự):</strong> Tự sinh dạng <code className="font-mono bg-white px-1 rounded">[D/B/T] + [Mã TP 3 số] + [12 số]</code>.</div>
            <div>• <strong>Thiết bị hỏng (Spoiled):</strong> Báo hỏng tại trang Kết nối để tự ghi nhận phí đền bù cho Kế toán.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, ClipboardList, Wifi, DollarSign, AlertTriangle, MessageSquare,
  Store, Wrench, Calculator, ShieldCheck, UserCircle2, Plus, ArrowRight,
  CheckCircle2, Zap, Receipt, Package, Warehouse, Building2
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

function StatCard({ label, val, sub, icon: Icon, color }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-xl shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-slate-500 font-medium truncate">{label}</div>
        <div className="text-xl font-bold text-slate-900 mt-0.5 truncate">{val}</div>
        {sub && <div className="text-[11px] text-slate-400 mt-0.5 truncate">{sub}</div>}
      </div>
    </div>
  );
}

/* ============================================================================
   1. RETAIL OUTLET DASHBOARD (Bán hàng)
   ============================================================================ */
function RetailDashboard({ user }) {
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

/* ============================================================================
   2. TECHNICAL OPERATIONS DASHBOARD (Kỹ thuật)
   ============================================================================ */
function TechnicalDashboard({ user }) {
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

/* ============================================================================
   3. ACCOUNTS & BILLING DASHBOARD (Kế toán)
   ============================================================================ */
function AccountsDashboard({ user }) {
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

/* ============================================================================
   4. CUSTOMER PORTAL DASHBOARD (Khách hàng — chỉ xem dữ liệu của chính mình)
   ============================================================================ */
function CustomerDashboard({ user }) {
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

/* ============================================================================
   5. ADMIN EXECUTIVE DASHBOARD (Quản trị viên)
   ============================================================================ */
function AdminDashboard({ user }) {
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

export default function DashboardPage() {
  const { user } = useAuth();
  switch (user?.role) {
    case 'Retail':
      return <RetailDashboard user={user} />;
    case 'Technical':
      return <TechnicalDashboard user={user} />;
    case 'Accounts':
      return <AccountsDashboard user={user} />;
    case 'Customer':
      return <CustomerDashboard user={user} />;
    default:
      return <AdminDashboard user={user} />;
  }
}

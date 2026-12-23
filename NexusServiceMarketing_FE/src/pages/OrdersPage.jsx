import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, CheckCircle2, Zap, Search } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function OrdersPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const canPlace = ['Admin', 'Retail', 'Customer'].includes(user?.role);
  const canTech = ['Admin', 'Technical'].includes(user?.role);

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [landlines, setLandlines] = useState([]);
  const [quickTab, setQuickTab] = useState(searchParams.get('tab') || 'all');
  const [filters, setFilters] = useState({
    orderId: searchParams.get('orderId') || '',
    customerName: '',
    contactNumber: '',
    typeCode: ''
  });

  const [showCreate, setShowCreate] = useState(searchParams.get('new') === '1' || Boolean(searchParams.get('planId')));
  const [orderForm, setOrderForm] = useState({
    customerId: '',
    shopId: user?.shopId ? String(user.shopId) : '',
    planId: searchParams.get('planId') || '',
    quantity: 1,
    existingLandlineId: ''
  });
  const [techModal, setTechModal] = useState(null); // { mode: 'feasibility' | 'activate', order }
  const [feasForm, setFeasForm] = useState({ landlineFeasible: true, internetFeasible: true, remarks: '' });
  const [actForm, setActForm] = useState({ landlineAccountId: '', productId: '', serialNumber: '' });
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const loadOrders = (customFilters = filters) => {
    api.get('/orders', { params: customFilters }).then((r) => setOrders(r.data));
  };

  useEffect(() => {
    loadOrders();
    api.get('/plans').then((r) => setPlans(r.data));
    api.get('/master/shops').then((r) => setShops(r.data));
    api.get('/customers').then((r) => setCustomers(r.data)).catch(() => {});
    api.get('/inventory/products').then((r) => setProducts(r.data)).catch(() => {});
    api.get('/connections', { params: { typeCode: 'T', status: 'Active' } }).then((r) => setLandlines(r.data)).catch(() => {});
  }, []);

  const getDiscountPreview = (qty) => {
    const q = Number(qty);
    if (q > 50) return 100;
    if (q >= 26) return 75;
    if (q >= 16) return 50;
    if (q >= 10) return 25;
    return 0;
  };

  const selectedPlan = useMemo(
    () => plans.find((p) => String(p.planId) === String(orderForm.planId)),
    [plans, orderForm.planId]
  );

  const visibleOrders = useMemo(() => {
    if (quickTab === 'pending') return orders.filter((o) => o.feasibilityStatus === 'Pending');
    if (quickTab === 'approved') return orders.filter((o) => o.feasibilityStatus === 'Feasible' && o.orderStatus !== 'Connected');
    if (quickTab === 'connected') return orders.filter((o) => o.orderStatus === 'Connected');
    if (quickTab === 'rejected') return orders.filter((o) => o.feasibilityStatus === 'NotFeasible');
    return orders;
  }, [orders, quickTab]);

  const counts = useMemo(() => ({
    all: orders.length,
    pending: orders.filter((o) => o.feasibilityStatus === 'Pending').length,
    approved: orders.filter((o) => o.feasibilityStatus === 'Feasible' && o.orderStatus !== 'Connected').length,
    connected: orders.filter((o) => o.orderStatus === 'Connected').length,
    rejected: orders.filter((o) => o.feasibilityStatus === 'NotFeasible').length
  }), [orders]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    try {
      const { data } = await api.post('/orders', {
        customerId: user.role === 'Customer' ? user.userId : Number(orderForm.customerId),
        shopId: orderForm.shopId ? Number(orderForm.shopId) : null,
        planId: Number(orderForm.planId),
        quantity: Number(orderForm.quantity),
        existingLandlineId: orderForm.existingLandlineId || null
      });
      setMsg(data.message);
      setShowCreate(false);
      setOrderForm({ customerId: '', shopId: user?.shopId ? String(user.shopId) : '', planId: '', quantity: 1, existingLandlineId: '' });
      loadOrders();
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Lỗi tạo đơn hàng');
    }
  };

  const handleFeasibility = async (e) => {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    try {
      await api.put(`/orders/${techModal.order.orderId}/feasibility`, feasForm);
      setMsg(`Đã cập nhật khảo sát khả thi cho đơn ${techModal.order.orderId}`);
      setTechModal(null);
      loadOrders();
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Lỗi cập nhật khảo sát');
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    try {
      const { data } = await api.post('/connections/activate', {
        orderId: techModal.order.orderId,
        landlineAccountId: actForm.landlineAccountId || null,
        productId: actForm.productId ? Number(actForm.productId) : null,
        serialNumber: actForm.serialNumber || null
      });
      setTechModal(null);
      setMsg(data.message);
      loadOrders();
      api.get('/inventory/products').then((r) => setProducts(r.data)).catch(() => {});
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể kích hoạt kết nối');
    }
  };

  const headerInfo = {
    Retail: {
      title: 'Tiếp nhận & Lập Đơn Đăng Ký (Order ID 11 ký tự)',
      sub: 'Lập đơn đăng ký tại quầy cho khách hàng cá nhân/doanh nghiệp, tự động áp dụng chiết khấu Bulk 25%–100%.'
    },
    Technical: {
      title: 'Khảo sát Khả thi & Kích hoạt Đường truyền',
      sub: 'Bước 1: Duyệt khả thi (Landline / Internet) → Bước 2: Kích hoạt sinh Account ID 16 ký tự & cấp Modem/Router.'
    },
    Customer: {
      title: 'Đơn Đăng Ký Dịch Vụ Của Tôi',
      sub: 'Theo dõi tiến độ khảo sát, kích hoạt và đặt thêm đơn đăng ký kết nối mới.'
    }
  }[user?.role] || {
    title: 'Quản lý Đơn đăng ký (Order ID 11 ký tự)',
    sub: 'Đặt đơn, áp dụng chiết khấu Bulk/Corporate, khảo sát khả thi & kích hoạt Account ID 16 ký tự.'
  };

  const discountPct = getDiscountPreview(orderForm.quantity);
  const estSubtotal = selectedPlan ? (Number(selectedPlan.rentalCharge) + Number(selectedPlan.securityDeposit || 0)) * Number(orderForm.quantity || 1) : 0;
  const estDiscount = estSubtotal * (discountPct / 100);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{headerInfo.title}</h1>
          <p className="text-sm text-slate-500">{headerInfo.sub}</p>
        </div>
        {canPlace && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> {showCreate ? 'Đóng form tạo đơn' : 'Tạo đơn đăng ký mới'}
          </button>
        )}
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">{msg}</div>}
      {errMsg && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">{errMsg}</div>}

      {/* Create Order Form */}
      {showCreate && canPlace && (
        <form onSubmit={handleCreateOrder} className="bg-white rounded-xl border border-blue-200 p-5 shadow-sm space-y-4 text-sm">
          <div className="font-bold text-slate-900">Lập Đơn Đăng Ký Dịch Vụ Mới</div>
          <div className="grid sm:grid-cols-3 gap-3">
            {user.role !== 'Customer' && (
              <select required value={orderForm.customerId} onChange={(e) => setOrderForm({ ...orderForm, customerId: e.target.value })} className="border rounded-lg px-3 py-2">
                <option value="">-- Chọn khách hàng --</option>
                {customers.map((c) => <option key={c.customerId} value={c.customerId}>{c.fullName} ({c.contactNumber} - {c.cityCode})</option>)}
              </select>
            )}
            <select required value={orderForm.planId} onChange={(e) => setOrderForm({ ...orderForm, planId: e.target.value })} className="border rounded-lg px-3 py-2">
              <option value="">-- Chọn gói cước --</option>
              {plans.map((p) => <option key={p.planId} value={p.planId}>[{p.typeCode}] {p.planName} (${p.rentalCharge})</option>)}
            </select>
            <select value={orderForm.shopId} onChange={(e) => setOrderForm({ ...orderForm, shopId: e.target.value })} className="border rounded-lg px-3 py-2">
              <option value="">-- Cửa hàng tiếp nhận (tùy chọn) --</option>
              {shops.map((s) => <option key={s.shopId} value={s.shopId}>{s.shopName}</option>)}
            </select>
            <div>
              <input type="number" min="1" value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Số lượng kết nối" />
              <div className="text-xs text-emerald-700 mt-1">
                Chiết khấu doanh nghiệp tự động: <strong>{discountPct}%</strong>
              </div>
            </div>
            <input
              value={orderForm.existingLandlineId}
              onChange={(e) => setOrderForm({ ...orderForm, existingLandlineId: e.target.value })}
              className="border rounded-lg px-3 py-2 font-mono"
              placeholder="Account ID Landline (nếu Dial-Up đã có)"
            />
            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold py-2 self-start">
              Xác nhận đặt đơn
            </button>
          </div>

          {selectedPlan && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap gap-4 text-xs">
              <span>Thuê bao: <strong>${Number(selectedPlan.rentalCharge).toFixed(2)}</strong> × {orderForm.quantity}</span>
              <span>Tiền cọc: <strong>${Number(selectedPlan.securityDeposit || 0).toFixed(2)}</strong> × {orderForm.quantity}</span>
              {discountPct > 0 && <span className="text-emerald-700 font-bold">Chiết khấu {discountPct}%: -${estDiscount.toFixed(2)}</span>}
              <span className="font-bold text-blue-700">Ước tính trước thuế: ${(estSubtotal - estDiscount).toFixed(2)}</span>
              {selectedPlan.typeCode === 'D' && (
                <span className="text-amber-700">Lưu ý: Dial-Up yêu cầu có kết nối Landline (T) của Nexus khi kích hoạt.</span>
              )}
            </div>
          )}
        </form>
      )}

      {/* Quick Workflow Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `Tất cả (${counts.all})` },
          { key: 'pending', label: `Chờ khảo sát (${counts.pending})` },
          { key: 'approved', label: `Đạt KS — Chờ kích hoạt (${counts.approved})` },
          { key: 'connected', label: `Đã kết nối (${counts.connected})` },
          { key: 'rejected', label: `Từ chối (${counts.rejected})` }
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setQuickTab(t.key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              quickTab === t.key ? 'bg-slate-900 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Advanced Search Bar per SRS */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap gap-2.5 items-center text-sm">
        <input placeholder="Order ID (11 ký tự)" value={filters.orderId} onChange={(e) => setFilters({ ...filters, orderId: e.target.value })} className="border rounded-lg px-3 py-1.5 font-mono text-xs" />
        <input placeholder="Tên khách hàng" value={filters.customerName} onChange={(e) => setFilters({ ...filters, customerName: e.target.value })} className="border rounded-lg px-3 py-1.5 text-xs" />
        <input placeholder="Số điện thoại" value={filters.contactNumber} onChange={(e) => setFilters({ ...filters, contactNumber: e.target.value })} className="border rounded-lg px-3 py-1.5 text-xs" />
        <select value={filters.typeCode} onChange={(e) => setFilters({ ...filters, typeCode: e.target.value })} className="border rounded-lg px-3 py-1.5 text-xs">
          <option value="">Tất cả loại</option>
          <option value="D">Dial-Up (D)</option>
          <option value="B">Broadband (B)</option>
          <option value="T">Landline (T)</option>
        </select>
        <button onClick={() => loadOrders(filters)} className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1">
          <Search className="w-3.5 h-3.5" /> Tìm nâng cao
        </button>
        {(filters.orderId || filters.customerName || filters.contactNumber || filters.typeCode) && (
          <button
            onClick={() => {
              const empty = { orderId: '', customerName: '', contactNumber: '', typeCode: '' };
              setFilters(empty);
              loadOrders(empty);
            }}
            className="px-2.5 py-1.5 rounded-lg border text-xs text-slate-600 hover:bg-slate-50"
          >
            Xóa lọc
          </button>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3">Order ID</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Dịch vụ / Gói</th>
              <th className="p-3">SL &amp; Ưu đãi</th>
              <th className="p-3">Khảo sát (Feasibility)</th>
              <th className="p-3">Trạng thái</th>
              {canTech && <th className="p-3 text-right">Thao tác Kỹ thuật</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleOrders.length === 0 ? (
              <tr><td colSpan={canTech ? 7 : 6} className="p-8 text-center text-slate-500">Không có đơn đăng ký nào phù hợp.</td></tr>
            ) : visibleOrders.map((o) => (
              <tr key={o.orderId} className="hover:bg-slate-50">
                <td className="p-3">
                  <div className="font-mono font-bold text-sky-700">{o.orderId}</div>
                  <div className="text-[11px] text-slate-400">{o.applicationFormRef}</div>
                </td>
                <td className="p-3">
                  <div className="font-semibold">{o.customerName}</div>
                  <div className="text-xs text-slate-500">{o.contactNumber} • {o.cityName}</div>
                </td>
                <td className="p-3">
                  <div className="font-medium">[{o.typeCode}] {o.planName}</div>
                  <div className="text-xs text-slate-500">Cửa hàng: {o.shopName}</div>
                </td>
                <td className="p-3 text-xs">
                  <div><strong>{o.quantity}</strong> kết nối</div>
                  {o.discountPercent > 0 && <span className="text-emerald-700 font-semibold">Giảm {o.discountPercent}%</span>}
                </td>
                <td className="p-3 text-xs">
                  <span className={`px-2 py-0.5 rounded font-semibold ${
                    o.feasibilityStatus === 'Feasible' ? 'bg-emerald-100 text-emerald-800' :
                    o.feasibilityStatus === 'NotFeasible' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>{o.feasibilityStatus}</span>
                  {o.feasibilityRemarks && <div className="text-slate-500 mt-1 max-w-[220px] truncate" title={o.feasibilityRemarks}>{o.feasibilityRemarks}</div>}
                </td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-semibold">{o.orderStatus}</span></td>
                {canTech && (
                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                    {o.orderStatus !== 'Connected' && (
                      <button
                        onClick={() => { setTechModal({ mode: 'feasibility', order: o }); setFeasForm({ landlineFeasible: true, internetFeasible: true, remarks: o.feasibilityRemarks || '' }); }}
                        className="px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Khảo sát
                      </button>
                    )}
                    {o.feasibilityStatus === 'Feasible' && o.orderStatus !== 'Connected' && (
                      <button
                        onClick={() => {
                          setTechModal({ mode: 'activate', order: o });
                          setActForm({
                            landlineAccountId: o.existingLandlineId || landlines[0]?.accountId || '',
                            productId: products.find((p) => p.stockQuantity > 0)?.productId || '',
                            serialNumber: ''
                          });
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Zap className="w-3.5 h-3.5" /> Kích hoạt
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Technical Modal */}
      {techModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold">
              {techModal.mode === 'feasibility' ? `Khảo sát khả thi — ${techModal.order.orderId}` : `Kích hoạt kết nối — ${techModal.order.orderId}`}
            </h3>
            <div className="text-xs text-slate-500">
              Khách hàng: <strong>{techModal.order.customerName}</strong> • [{techModal.order.typeCode}] {techModal.order.planName}
            </div>
            {techModal.mode === 'feasibility' ? (
              <form onSubmit={handleFeasibility} className="space-y-3 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={feasForm.landlineFeasible} onChange={(e) => setFeasForm({ ...feasForm, landlineFeasible: e.target.checked })} />
                  <span>Đạt khả thi đường dây Landline</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={feasForm.internetFeasible} onChange={(e) => setFeasForm({ ...feasForm, internetFeasible: e.target.checked })} />
                  <span>Đạt khả thi Internet (khoảng cách &amp; server)</span>
                </label>
                <textarea rows="3" placeholder="Ghi chú khảo sát (khoảng cách cáp, cổng kết nối)..." value={feasForm.remarks} onChange={(e) => setFeasForm({ ...feasForm, remarks: e.target.value })} className="w-full border rounded-lg p-2.5" />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setTechModal(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Lưu kết quả khảo sát</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleActivate} className="space-y-3 text-sm">
                {techModal.order.typeCode === 'D' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Account ID Landline Nexus (bắt buộc cho Dial-Up):</label>
                    <input
                      required
                      placeholder="VD: T001000000000001"
                      value={actForm.landlineAccountId}
                      onChange={(e) => setActForm({ ...actForm, landlineAccountId: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 font-mono"
                    />
                    {landlines.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {landlines.map((ll) => (
                          <button
                            type="button"
                            key={ll.accountId}
                            onClick={() => setActForm({ ...actForm, landlineAccountId: ll.accountId })}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                          >
                            Dùng {ll.accountId} ({ll.customerName})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <select value={actForm.productId} onChange={(e) => setActForm({ ...actForm, productId: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                  <option value="">-- Không cấp thiết bị --</option>
                  {products.map((p) => <option key={p.productId} value={p.productId}>{p.productName} (Tồn: {p.stockQuantity})</option>)}
                </select>
                <input placeholder="Serial Number thiết bị (tự sinh nếu trống)" value={actForm.serialNumber} onChange={(e) => setActForm({ ...actForm, serialNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 font-mono" />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setTechModal(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Cấp Account ID (16 ký tự)</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

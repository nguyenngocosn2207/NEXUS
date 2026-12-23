import React, { useEffect, useState } from 'react';
import { Search, Plus, ArrowLeftRight } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ConnectionsPage() {
  const { user } = useAuth();
  const canTech = ['Admin', 'Technical'].includes(user?.role);
  const canChangePlan = ['Admin', 'Retail', 'Customer'].includes(user?.role);

  const [list, setList] = useState([]);
  const [products, setProducts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [filters, setFilters] = useState({ accountId: '', customerName: '', status: '' });
  const [msg, setMsg] = useState('');

  const [equipModal, setEquipModal] = useState(null); // connection object
  const [equipForm, setEquipForm] = useState({ productId: '', serialNumber: '' });

  const [planModal, setPlanModal] = useState(null); // connection object
  const [newPlanId, setNewPlanId] = useState('');

  const load = (customFilters = filters) => {
    api.get('/connections', { params: customFilters }).then((r) => setList(r.data));
  };

  useEffect(() => {
    load();
    api.get('/plans').then((r) => setPlans(r.data)).catch(() => {});
    if (canTech) api.get('/inventory/products').then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  const changeStatus = async (accountId, status) => {
    await api.put(`/connections/${accountId}/status`, { status });
    setMsg(`Đã đổi trạng thái kết nối ${accountId} sang ${status}.`);
    load();
  };

  const updateEquipmentCondition = async (connEquipId, conditionStatus) => {
    await api.put(`/connections/equipment/${connEquipId}/condition`, { conditionStatus });
    setMsg(`Đã cập nhật tình trạng thiết bị sang ${conditionStatus}.`);
    load();
  };

  const handleAssignEquipment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/connections/${equipModal.accountId}/equipment`, {
        productId: Number(equipForm.productId),
        serialNumber: equipForm.serialNumber.trim() || `NX-${equipForm.productId}-${Date.now().toString().slice(-5)}`
      });
      setMsg(`Đã cấp thiết bị mới cho tài khoản ${equipModal.accountId} (đã trừ tồn kho).`);
      setEquipModal(null);
      load();
      api.get('/inventory/products').then((r) => setProducts(r.data)).catch(() => {});
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cấp thiết bị');
    }
  };

  const handleChangePlan = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/connections/${planModal.accountId}/plan`, { newPlanId: Number(newPlanId) });
      setMsg(`Đã đổi gói cước tài khoản ${planModal.accountId} sang ${data.planName}.`);
      setPlanModal(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể đổi gói cước');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {user?.role === 'Technical'
            ? 'Quản lý Đường truyền & Thiết bị Khách hàng'
            : user?.role === 'Customer'
              ? 'Kết nối & Gói dịch vụ của tôi'
              : 'Quản lý Kết nối (Account ID 16 ký tự)'}
        </h1>
        <p className="text-sm text-slate-500">
          {canTech
            ? 'Đổi trạng thái Active / Tạm ngưng / Hủy vĩnh viễn, cấp thêm Modem/Router và báo hỏng thiết bị (tính phí thay thế).'
            : 'Theo dõi trạng thái đường truyền, thiết bị đã cấp, công nợ và chuyển đổi gói cước cùng loại.'}
        </p>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">{msg}</div>}

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap gap-2.5 items-center">
        <input placeholder="Account ID (16 ký tự)" value={filters.accountId} onChange={(e) => setFilters({ ...filters, accountId: e.target.value })} className="border rounded-lg px-3 py-1.5 font-mono text-xs" />
        <input placeholder="Tên khách hàng" value={filters.customerName} onChange={(e) => setFilters({ ...filters, customerName: e.target.value })} className="border rounded-lg px-3 py-1.5 text-xs" />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="border rounded-lg px-3 py-1.5 text-xs">
          <option value="">Tất cả trạng thái</option>
          <option value="Active">Active</option>
          <option value="TemporarilyInactive">TemporarilyInactive</option>
          <option value="PermanentlyInactive">PermanentlyInactive</option>
        </select>
        <button onClick={() => load(filters)} className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1">
          <Search className="w-3.5 h-3.5" /> Lọc
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3">Account ID (16 ký tự)</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Gói cước</th>
              <th className="p-3">Thiết bị đã cấp</th>
              <th className="p-3">Công nợ (Due)</th>
              <th className="p-3">Trạng thái</th>
              {(canTech || canChangePlan) && <th className="p-3 text-right">Thao tác</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((c) => (
              <tr key={c.accountId} className="hover:bg-slate-50">
                <td className="p-3">
                  <div className="font-mono font-bold text-emerald-700">{c.accountId}</div>
                  <div className="text-xs text-slate-400 font-mono">Đơn: {c.orderId}</div>
                  {c.landlineAccountId && <div className="text-[11px] text-sky-700 font-mono">Line gốc: {c.landlineAccountId}</div>}
                </td>
                <td className="p-3">
                  <div className="font-semibold">{c.customerName}</div>
                  <div className="text-xs text-slate-500">{c.contactNumber} • {c.cityName}</div>
                </td>
                <td className="p-3 text-xs">
                  <div className="font-semibold">[{c.typeCode}] {c.planName}</div>
                  <div className="text-slate-500">${Number(c.rentalCharge).toFixed(2)}</div>
                </td>
                <td className="p-3 text-xs space-y-1.5">
                  {c.equipments?.length === 0 ? (
                    <span className="text-slate-400">Chưa cấp</span>
                  ) : c.equipments.map((eq) => (
                    <div key={eq.connEquipId} className="flex flex-wrap items-center gap-1.5 bg-slate-50 px-2 py-1 rounded">
                      <span>{eq.productName} (<span className="font-mono">{eq.serialNumber}</span>)</span>
                      {canTech ? (
                        <select
                          value={eq.conditionStatus}
                          onChange={(e) => updateEquipmentCondition(eq.connEquipId, e.target.value)}
                          className={`border rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            eq.conditionStatus === 'Spoiled' ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-white'
                          }`}
                        >
                          <option value="Active">Active</option>
                          <option value="Spoiled">Spoiled (Hỏng - tính phí)</option>
                          <option value="Replaced">Replaced (Đã đổi)</option>
                          <option value="Returned">Returned (Đã thu hồi)</option>
                        </select>
                      ) : (
                        <strong className={eq.conditionStatus === 'Spoiled' ? 'text-rose-600' : 'text-emerald-700'}>
                          {eq.conditionStatus}
                        </strong>
                      )}
                      {eq.replacementFee > 0 && <span className="text-rose-600 font-semibold">(+${Number(eq.replacementFee).toFixed(0)})</span>}
                    </div>
                  ))}
                </td>
                <td className="p-3 font-bold text-rose-700">${Number(c.dueAmount).toFixed(2)}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                    c.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                    c.status === 'TemporarilyInactive' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                  }`}>{c.status}</span>
                </td>
                {(canTech || canChangePlan) && (
                  <td className="p-3 text-right space-y-1.5 whitespace-nowrap">
                    {canTech && (
                      <div className="flex justify-end items-center gap-1.5">
                        <select
                          value={c.status}
                          onChange={(e) => changeStatus(c.accountId, e.target.value)}
                          className="border rounded px-2 py-1 text-xs"
                        >
                          <option value="Active">Active</option>
                          <option value="TemporarilyInactive">TemporarilyInactive</option>
                          <option value="PermanentlyInactive">PermanentlyInactive</option>
                        </select>
                        <button
                          onClick={() => {
                            setEquipModal(c);
                            setEquipForm({ productId: products.find((p) => p.stockQuantity > 0)?.productId || '', serialNumber: '' });
                          }}
                          className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Cấp TB
                        </button>
                      </div>
                    )}
                    {canChangePlan && c.status === 'Active' && (
                      <div className="flex justify-end">
                        <button
                          onClick={() => { setPlanModal(c); setNewPlanId(String(c.planId)); }}
                          className="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <ArrowLeftRight className="w-3 h-3" /> Đổi gói cước
                        </button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Assign Equipment Modal (Technical / Admin) */}
      {equipModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAssignEquipment} className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-4 text-sm">
            <h3 className="text-lg font-bold">Cấp thêm thiết bị — {equipModal.accountId}</h3>
            <div className="text-xs text-slate-500">Khách hàng: <strong>{equipModal.customerName}</strong></div>
            <select required value={equipForm.productId} onChange={(e) => setEquipForm({ ...equipForm, productId: e.target.value })} className="w-full border rounded-lg px-3 py-2">
              <option value="">-- Chọn thiết bị trong kho --</option>
              {products.map((p) => (
                <option key={p.productId} value={p.productId} disabled={p.stockQuantity <= 0}>
                  {p.productName} (Tồn kho: {p.stockQuantity})
                </option>
              ))}
            </select>
            <input
              placeholder="Serial Number (bỏ trống sẽ tự sinh)"
              value={equipForm.serialNumber}
              onChange={(e) => setEquipForm({ ...equipForm, serialNumber: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 font-mono"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEquipModal(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Xác nhận cấp &amp; Trừ kho</button>
            </div>
          </form>
        </div>
      )}

      {/* Change Plan Modal (Retail / Customer / Admin) */}
      {planModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleChangePlan} className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-4 text-sm">
            <h3 className="text-lg font-bold">Đổi gói cước — {planModal.accountId}</h3>
            <div className="text-xs text-slate-500">
              Gói hiện tại: <strong>[{planModal.typeCode}] {planModal.planName}</strong> (${Number(planModal.rentalCharge).toFixed(2)})
            </div>
            <select required value={newPlanId} onChange={(e) => setNewPlanId(e.target.value)} className="w-full border rounded-lg px-3 py-2">
              {plans.filter((p) => p.typeCode === planModal.typeCode).map((p) => (
                <option key={p.planId} value={p.planId}>
                  {p.planName} — ${Number(p.rentalCharge).toFixed(2)} ({p.validityMonths} tháng)
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPlanModal(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold">Lưu gói cước mới</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

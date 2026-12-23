import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Pencil, Search, ShoppingCart } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const EMPTY_PLAN = {
  typeCode: 'B', planName: '', planCategory: 'Unlimited', speedKbps: 128,
  includedHours: '', validityMonths: 1, rentalCharge: 250,
  localCallRate: '', stdCallRate: '', mobileMsgRate: '', description: ''
};

export default function PlansPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'Admin';
  const canOrder = ['Retail', 'Customer', 'Admin'].includes(user?.role);

  const [plans, setPlans] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_PLAN);
  const [editPlan, setEditPlan] = useState(null);
  const [msg, setMsg] = useState('');

  const load = (customSearch = search) => {
    api.get('/plans', {
      params: {
        typeCode: filterType || undefined,
        search: customSearch.trim() || undefined
      }
    }).then((res) => setPlans(res.data));
  };

  useEffect(() => { load(); }, [filterType]);

  const toPayload = (f) => ({
    typeCode: f.typeCode,
    planName: f.planName,
    planCategory: f.planCategory,
    speedKbps: f.speedKbps !== '' && f.speedKbps !== null ? Number(f.speedKbps) : null,
    includedHours: f.includedHours !== '' && f.includedHours !== null ? Number(f.includedHours) : null,
    validityMonths: Number(f.validityMonths),
    rentalCharge: Number(f.rentalCharge),
    localCallRate: f.localCallRate !== '' && f.localCallRate !== null ? Number(f.localCallRate) : null,
    stdCallRate: f.stdCallRate !== '' && f.stdCallRate !== null ? Number(f.stdCallRate) : null,
    mobileMsgRate: f.mobileMsgRate !== '' && f.mobileMsgRate !== null ? Number(f.mobileMsgRate) : null,
    description: f.description || null,
    isActive: true
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/plans', toPayload(form));
    setShowForm(false);
    setForm(EMPTY_PLAN);
    setMsg('Đã thêm gói cước mới thành công.');
    load();
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await api.put(`/plans/${editPlan.planId}`, toPayload(editPlan));
    setEditPlan(null);
    setMsg('Đã cập nhật thông tin gói cước.');
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Vô hiệu hóa gói cước này?')) return;
    await api.delete(`/plans/${id}`);
    setMsg('Đã vô hiệu hóa gói cước.');
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Danh mục Gói cước &amp; Biểu phí</h1>
          <p className="text-sm text-slate-500">Toàn bộ gói Dial-Up, Broadband và Landline theo đặc tả SRS</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['', 'D', 'B', 'T'].map((code) => (
            <button
              key={code || 'ALL'}
              onClick={() => setFilterType(code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                filterType === code ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {code === '' ? 'Tất cả' : code === 'D' ? 'Dial-Up (D)' : code === 'B' ? 'Broadband (B)' : 'Landline (T)'}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Thêm gói cước
            </button>
          )}
        </div>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">{msg}</div>}

      {/* Search bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm flex gap-2 items-center">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(search)}
          placeholder="Tìm gói cước theo tên hoặc mô tả..."
          className="flex-1 text-sm outline-none"
        />
        <button onClick={() => load(search)} className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">Tìm</button>
      </div>

      {showForm && isAdmin && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-purple-200 p-5 shadow-sm grid sm:grid-cols-3 gap-3 text-sm">
          <select value={form.typeCode} onChange={(e) => setForm({ ...form, typeCode: e.target.value })} className="border rounded-lg px-3 py-2">
            <option value="D">Dial-Up (D)</option>
            <option value="B">Broadband (B)</option>
            <option value="T">Landline (T)</option>
          </select>
          <input required placeholder="Tên gói cước" value={form.planName} onChange={(e) => setForm({ ...form, planName: e.target.value })} className="border rounded-lg px-3 py-2" />
          <select value={form.planCategory} onChange={(e) => setForm({ ...form, planCategory: e.target.value })} className="border rounded-lg px-3 py-2">
            <option value="Hourly">Hourly</option>
            <option value="Unlimited">Unlimited</option>
            <option value="Local">Local</option>
            <option value="STD">STD</option>
          </select>
          <input type="number" placeholder="Tốc độ (Kbps)" value={form.speedKbps} onChange={(e) => setForm({ ...form, speedKbps: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input type="number" placeholder="Số giờ giới hạn (nếu Hourly)" value={form.includedHours} onChange={(e) => setForm({ ...form, includedHours: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input type="number" placeholder="Hiệu lực (tháng)" value={form.validityMonths} onChange={(e) => setForm({ ...form, validityMonths: e.target.value })} className="border rounded-lg px-3 py-2" required />
          <input type="number" step="0.01" placeholder="Giá thuê bao ($)" value={form.rentalCharge} onChange={(e) => setForm({ ...form, rentalCharge: e.target.value })} className="border rounded-lg px-3 py-2" required />
          <input placeholder="Mô tả chi tiết" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
          <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold py-2 sm:col-span-3">Lưu gói cước</button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3">Loại</th>
              <th className="p-3">Tên gói cước</th>
              <th className="p-3">Nhóm</th>
              <th className="p-3">Thông số / Cước gọi</th>
              <th className="p-3">Hiệu lực</th>
              <th className="p-3">Giá thuê bao</th>
              <th className="p-3">Tiền cọc</th>
              {(isAdmin || canOrder) && <th className="p-3 text-right">Thao tác</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {plans.map((p) => (
              <tr key={p.planId} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-bold text-sky-700">{p.typeCode}</td>
                <td className="p-3">
                  <div className="font-semibold text-slate-900">{p.planName}</div>
                  <div className="text-xs text-slate-500">{p.description}</div>
                </td>
                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs">{p.planCategory}</span></td>
                <td className="p-3 text-xs text-slate-600">
                  {p.speedKbps && <div>Tốc độ: {p.speedKbps} Kbps</div>}
                  {p.includedHours && <div>Giới hạn: {p.includedHours} giờ</div>}
                  {p.localCallRate && <div>Local: ${p.localCallRate}/phút</div>}
                  {p.stdCallRate && <div>STD: ${p.stdCallRate}/phút • SMS: ${p.mobileMsgRate}</div>}
                </td>
                <td className="p-3">{p.validityMonths} tháng</td>
                <td className="p-3 font-bold text-emerald-700">${Number(p.rentalCharge).toFixed(2)}</td>
                <td className="p-3 text-slate-600">${Number(p.securityDeposit).toFixed(2)}</td>
                {(isAdmin || canOrder) && (
                  <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                    {canOrder && !isAdmin && (
                      <button
                        onClick={() => navigate(`/orders?new=1&planId=${p.planId}`)}
                        className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <ShoppingCart className="w-3 h-3" /> Đặt gói
                      </button>
                    )}
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => setEditPlan({
                            ...p,
                            speedKbps: p.speedKbps ?? '',
                            includedHours: p.includedHours ?? '',
                            localCallRate: p.localCallRate ?? '',
                            stdCallRate: p.stdCallRate ?? '',
                            mobileMsgRate: p.mobileMsgRate ?? '',
                            description: p.description ?? ''
                          })}
                          className="text-slate-600 hover:text-purple-700 p-1"
                          title="Sửa gói cước"
                        >
                          <Pencil className="w-4 h-4 inline" />
                        </button>
                        <button onClick={() => handleDelete(p.planId)} className="text-rose-600 hover:text-rose-800 p-1" title="Vô hiệu hóa">
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Plan Modal (Admin) */}
      {editPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleUpdate} className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-3 text-sm">
            <h3 className="text-lg font-bold">Sửa Gói cước #{editPlan.planId}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <select value={editPlan.typeCode} onChange={(e) => setEditPlan({ ...editPlan, typeCode: e.target.value })} className="border rounded-lg px-3 py-2">
                <option value="D">Dial-Up (D)</option>
                <option value="B">Broadband (B)</option>
                <option value="T">Landline (T)</option>
              </select>
              <select value={editPlan.planCategory} onChange={(e) => setEditPlan({ ...editPlan, planCategory: e.target.value })} className="border rounded-lg px-3 py-2">
                <option value="Hourly">Hourly</option>
                <option value="Unlimited">Unlimited</option>
                <option value="Local">Local</option>
                <option value="STD">STD</option>
              </select>
              <input required value={editPlan.planName} onChange={(e) => setEditPlan({ ...editPlan, planName: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" placeholder="Tên gói" />
              <div>
                <label className="text-[11px] text-slate-500">Giá thuê bao ($)</label>
                <input type="number" step="0.01" required value={editPlan.rentalCharge} onChange={(e) => setEditPlan({ ...editPlan, rentalCharge: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Hiệu lực (tháng)</label>
                <input type="number" required value={editPlan.validityMonths} onChange={(e) => setEditPlan({ ...editPlan, validityMonths: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Tốc độ (Kbps)</label>
                <input type="number" value={editPlan.speedKbps} onChange={(e) => setEditPlan({ ...editPlan, speedKbps: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Số giờ giới hạn</label>
                <input type="number" value={editPlan.includedHours} onChange={(e) => setEditPlan({ ...editPlan, includedHours: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
              <input value={editPlan.description} onChange={(e) => setEditPlan({ ...editPlan, description: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" placeholder="Mô tả" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditPlan(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 text-white font-semibold">Lưu thay đổi</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

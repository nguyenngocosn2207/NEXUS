import React, { useEffect, useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function InventoryPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const canManageProducts = ['Admin', 'Technical'].includes(user?.role);

  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [msg, setMsg] = useState('');

  const [showPurchase, setShowPurchase] = useState(false);
  const [pForm, setPForm] = useState({ vendorId: '', productId: '', quantity: 10, paymentStatus: 'Paid' });

  const [showProdForm, setShowProdForm] = useState(false);
  const [prodForm, setProdForm] = useState({
    vendorId: '', productName: '', category: 'Router', unitPrice: 50, replacementCost: 70, stockQuantity: 20, description: ''
  });
  const [editProd, setEditProd] = useState(null);

  const [showVendorForm, setShowVendorForm] = useState(false);
  const [vendorForm, setVendorForm] = useState({ vendorName: '', contactPerson: '', phone: '', email: '', address: '' });
  const [editVendor, setEditVendor] = useState(null);

  const load = () => {
    api.get('/inventory/vendors').then((r) => setVendors(r.data));
    api.get('/inventory/products').then((r) => setProducts(r.data));
    api.get('/inventory/purchases').then((r) => setPurchases(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handlePurchase = async (e) => {
    e.preventDefault();
    await api.post('/inventory/purchases', {
      vendorId: Number(pForm.vendorId),
      productId: Number(pForm.productId),
      quantity: Number(pForm.quantity),
      paymentStatus: pForm.paymentStatus
    });
    setShowPurchase(false);
    setMsg('Đã tạo phiếu nhập kho và cộng tồn kho thành công.');
    load();
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    await api.post('/inventory/products', {
      vendorId: Number(prodForm.vendorId),
      productName: prodForm.productName,
      category: prodForm.category,
      unitPrice: Number(prodForm.unitPrice),
      replacementCost: Number(prodForm.replacementCost),
      stockQuantity: Number(prodForm.stockQuantity),
      description: prodForm.description || null
    });
    setShowProdForm(false);
    setProdForm({ vendorId: '', productName: '', category: 'Router', unitPrice: 50, replacementCost: 70, stockQuantity: 20, description: '' });
    setMsg('Đã thêm thiết bị mới vào kho.');
    load();
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    await api.put(`/inventory/products/${editProd.productId}`, {
      productName: editProd.productName,
      category: editProd.category,
      unitPrice: Number(editProd.unitPrice),
      replacementCost: Number(editProd.replacementCost),
      stockQuantity: Number(editProd.stockQuantity),
      description: editProd.description || null
    });
    setEditProd(null);
    setMsg('Đã cập nhật thông tin & số lượng tồn kho thiết bị.');
    load();
  };

  const handleCreateVendor = async (e) => {
    e.preventDefault();
    await api.post('/inventory/vendors', vendorForm);
    setShowVendorForm(false);
    setVendorForm({ vendorName: '', contactPerson: '', phone: '', email: '', address: '' });
    setMsg('Đã thêm nhà cung cấp mới.');
    load();
  };

  const handleUpdateVendor = async (e) => {
    e.preventDefault();
    await api.put(`/inventory/vendors/${editVendor.vendorId}`, {
      vendorName: editVendor.vendorName,
      contactPerson: editVendor.contactPerson,
      phone: editVendor.phone,
      email: editVendor.email,
      address: editVendor.address
    });
    setEditVendor(null);
    setMsg('Đã cập nhật thông tin nhà cung cấp.');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === 'Technical' ? 'Kho Modem / Router & Vật tư Kỹ thuật' : 'Kho Thiết bị & Nhà cung cấp'}
          </h1>
          <p className="text-sm text-slate-500">
            {user?.role === 'Technical'
              ? 'Kỹ thuật quản lý danh mục Modem, Router, Telephone, kiểm kê và cập nhật số lượng tồn kho phục vụ lắp đặt.'
              : 'Quản lý Modem, Router, Điện thoại, nhà sản xuất (Vendors) & phiếu nhập hàng từ nhà cung cấp.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canManageProducts && (
            <button onClick={() => setShowProdForm(!showProdForm)} className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Thêm thiết bị
            </button>
          )}
          {isAdmin && (
            <>
              <button onClick={() => setShowVendorForm(!showVendorForm)} className="px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Thêm NCC
              </button>
              <button onClick={() => setShowPurchase(!showPurchase)} className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Nhập kho từ NCC
              </button>
            </>
          )}
        </div>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">{msg}</div>}

      {/* Add Equipment Product (Admin & Technical) */}
      {showProdForm && canManageProducts && (
        <form onSubmit={handleCreateProduct} className="bg-white rounded-xl border border-emerald-200 p-5 shadow-sm grid sm:grid-cols-3 gap-3 text-sm">
          <div className="sm:col-span-3 font-bold text-slate-800">Thêm Thiết bị / Vật tư mới</div>
          <select required value={prodForm.vendorId} onChange={(e) => setProdForm({ ...prodForm, vendorId: e.target.value })} className="border rounded-lg px-3 py-2">
            <option value="">-- Chọn nhà cung cấp --</option>
            {vendors.map((v) => <option key={v.vendorId} value={v.vendorId}>{v.vendorName}</option>)}
          </select>
          <input required placeholder="Tên thiết bị (VD: Router Fiber NX-800)" value={prodForm.productName} onChange={(e) => setProdForm({ ...prodForm, productName: e.target.value })} className="border rounded-lg px-3 py-2" />
          <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="border rounded-lg px-3 py-2">
            <option value="Router">Router</option>
            <option value="Modem">Modem</option>
            <option value="Telephone">Telephone</option>
            <option value="Cable">Cable / Phụ kiện</option>
          </select>
          <input type="number" step="0.01" min="0" required placeholder="Giá nhập ($)" value={prodForm.unitPrice} onChange={(e) => setProdForm({ ...prodForm, unitPrice: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input type="number" step="0.01" min="0" required placeholder="Phí thay thế nếu hỏng ($)" value={prodForm.replacementCost} onChange={(e) => setProdForm({ ...prodForm, replacementCost: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input type="number" min="0" required placeholder="Tồn kho ban đầu" value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input placeholder="Mô tả thông số" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold py-2">Lưu thiết bị</button>
        </form>
      )}

      {/* Add Vendor (Admin) */}
      {showVendorForm && isAdmin && (
        <form onSubmit={handleCreateVendor} className="bg-white rounded-xl border border-purple-200 p-5 shadow-sm grid sm:grid-cols-3 gap-3 text-sm">
          <div className="sm:col-span-3 font-bold text-slate-800">Thêm Nhà cung cấp (Vendor)</div>
          <input required placeholder="Tên nhà cung cấp" value={vendorForm.vendorName} onChange={(e) => setVendorForm({ ...vendorForm, vendorName: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required placeholder="Người liên hệ" value={vendorForm.contactPerson} onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required placeholder="Số điện thoại" value={vendorForm.phone} onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required type="email" placeholder="Email" value={vendorForm.email} onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required placeholder="Địa chỉ" value={vendorForm.address} onChange={(e) => setVendorForm({ ...vendorForm, address: e.target.value })} className="border rounded-lg px-3 py-2" />
          <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold py-2">Lưu nhà cung cấp</button>
        </form>
      )}

      {/* Purchase Order (Admin) */}
      {showPurchase && isAdmin && (
        <form onSubmit={handlePurchase} className="bg-white rounded-xl border border-sky-200 p-5 shadow-sm grid sm:grid-cols-4 gap-3 text-sm">
          <select required value={pForm.vendorId} onChange={(e) => setPForm({ ...pForm, vendorId: e.target.value })} className="border rounded-lg px-3 py-2">
            <option value="">-- Nhà cung cấp --</option>
            {vendors.map((v) => <option key={v.vendorId} value={v.vendorId}>{v.vendorName}</option>)}
          </select>
          <select required value={pForm.productId} onChange={(e) => setPForm({ ...pForm, productId: e.target.value })} className="border rounded-lg px-3 py-2">
            <option value="">-- Thiết bị --</option>
            {products.map((p) => <option key={p.productId} value={p.productId}>{p.productName} (${p.unitPrice})</option>)}
          </select>
          <input type="number" min="1" value={pForm.quantity} onChange={(e) => setPForm({ ...pForm, quantity: e.target.value })} className="border rounded-lg px-3 py-2" placeholder="Số lượng" />
          <button type="submit" className="bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold py-2">Xác nhận nhập kho</button>
        </form>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b font-bold text-sm">Tồn kho Thiết bị (Modem / Router / Telephone)</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
            <tr>
              <th className="p-3">Tên thiết bị</th>
              <th className="p-3">Loại</th>
              <th className="p-3">Nhà cung cấp</th>
              <th className="p-3">Giá nhập</th>
              <th className="p-3">Phí thay thế (hỏng)</th>
              <th className="p-3">Tồn kho</th>
              {canManageProducts && <th className="p-3 text-right">Cập nhật</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.productId} className="hover:bg-slate-50">
                <td className="p-3">
                  <div className="font-semibold">{p.productName}</div>
                  {p.description && <div className="text-xs text-slate-500">{p.description}</div>}
                </td>
                <td className="p-3 text-xs">{p.category}</td>
                <td className="p-3 text-xs">{p.vendorName}</td>
                <td className="p-3">${Number(p.unitPrice).toFixed(2)}</td>
                <td className="p-3 text-rose-700">${Number(p.replacementCost).toFixed(2)}</td>
                <td className="p-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    p.stockQuantity < 15 ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-800'
                  }`}>{p.stockQuantity}</span>
                </td>
                {canManageProducts && (
                  <td className="p-3 text-right">
                    <button onClick={() => setEditProd({ ...p })} className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1">
                      <Pencil className="w-3 h-3" /> Sửa / Kiểm kho
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h2 className="font-bold text-sm mb-3">Danh sách Nhà cung cấp (Vendors)</h2>
          <div className="space-y-2 text-sm">
            {vendors.map((v) => (
              <div key={v.vendorId} className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">{v.vendorName}</div>
                  <div className="text-xs text-slate-500">Liên hệ: {v.contactPerson} • {v.phone} • {v.email}</div>
                  <div className="text-xs text-slate-400">{v.address}</div>
                </div>
                {isAdmin && (
                  <button onClick={() => setEditVendor({ ...v })} className="p-1.5 rounded hover:bg-slate-200 text-slate-600" title="Sửa NCC">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h2 className="font-bold text-sm mb-3">Lịch sử Nhập hàng (Vendor Purchases)</h2>
          <div className="space-y-2 text-sm">
            {purchases.map((vp) => (
              <div key={vp.purchaseId} className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                <div>
                  <div className="font-semibold">{vp.productName} × {vp.quantity}</div>
                  <div className="text-xs text-slate-500">{vp.vendorName} • Admin: {vp.adminName}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">${Number(vp.totalAmount).toFixed(2)}</div>
                  <span className="text-xs text-emerald-700 font-semibold">{vp.paymentStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Product Modal */}
      {editProd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleUpdateProduct} className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-3 text-sm">
            <h3 className="text-lg font-bold">Cập nhật Thiết bị &amp; Tồn kho</h3>
            <input required value={editProd.productName} onChange={(e) => setEditProd({ ...editProd, productName: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Tên thiết bị" />
            <div className="grid grid-cols-2 gap-3">
              <select value={editProd.category} onChange={(e) => setEditProd({ ...editProd, category: e.target.value })} className="border rounded-lg px-3 py-2">
                <option value="Router">Router</option>
                <option value="Modem">Modem</option>
                <option value="Telephone">Telephone</option>
                <option value="Cable">Cable</option>
              </select>
              <div>
                <label className="text-[11px] text-slate-500">Số lượng tồn kho</label>
                <input type="number" min="0" required value={editProd.stockQuantity} onChange={(e) => setEditProd({ ...editProd, stockQuantity: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Giá nhập ($)</label>
                <input type="number" step="0.01" min="0" required value={editProd.unitPrice} onChange={(e) => setEditProd({ ...editProd, unitPrice: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Phí đền hỏng ($)</label>
                <input type="number" step="0.01" min="0" required value={editProd.replacementCost} onChange={(e) => setEditProd({ ...editProd, replacementCost: e.target.value })} className="w-full border rounded-lg px-3 py-1.5" />
              </div>
            </div>
            <input value={editProd.description || ''} onChange={(e) => setEditProd({ ...editProd, description: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Mô tả" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditProd(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Lưu thay đổi</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Vendor Modal */}
      {editVendor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleUpdateVendor} className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-3 text-sm">
            <h3 className="text-lg font-bold">Sửa Nhà cung cấp</h3>
            <input required value={editVendor.vendorName} onChange={(e) => setEditVendor({ ...editVendor, vendorName: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Tên NCC" />
            <input required value={editVendor.contactPerson} onChange={(e) => setEditVendor({ ...editVendor, contactPerson: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Người liên hệ" />
            <input required value={editVendor.phone} onChange={(e) => setEditVendor({ ...editVendor, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="SĐT" />
            <input required value={editVendor.email} onChange={(e) => setEditVendor({ ...editVendor, email: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Email" />
            <input required value={editVendor.address} onChange={(e) => setEditVendor({ ...editVendor, address: e.target.value })} className="w-full border rounded-lg px-3 py-2" placeholder="Địa chỉ" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditVendor(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 text-white font-semibold">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Search } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function OrganizationPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [cities, setCities] = useState([]);
  const [shops, setShops] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [custFilter, setCustFilter] = useState({ search: '', cityCode: '' });
  const [msg, setMsg] = useState('');

  // Forms
  const [showCustForm, setShowCustForm] = useState(false);
  const [custForm, setCustForm] = useState({
    fullName: '', cityCode: '001', customerType: 'Individual', companyName: '',
    address: '', addressProofRef: '', contactNumber: '', email: '', username: '', password: ''
  });
  const [editCust, setEditCust] = useState(null);

  const [showEmpForm, setShowEmpForm] = useState(false);
  const [empForm, setEmpForm] = useState({
    fullName: '', role: 'Retail', username: '', password: '', phone: '', email: '', shopId: ''
  });
  const [editEmp, setEditEmp] = useState(null);

  const [showShopForm, setShowShopForm] = useState(false);
  const [shopForm, setShopForm] = useState({ cityCode: '001', shopName: '', address: '', phone: '' });
  const [editShop, setEditShop] = useState(null);

  const [showCityForm, setShowCityForm] = useState(false);
  const [cityForm, setCityForm] = useState({ cityCode: '', cityName: '', territory: '' });

  const loadCustomers = (f = custFilter) => {
    api.get('/customers', { params: { search: f.search || undefined, cityCode: f.cityCode || undefined } })
      .then((r) => setCustomers(r.data));
  };

  const load = () => {
    api.get('/master/cities').then((r) => setCities(r.data));
    api.get('/master/shops').then((r) => setShops(r.data));
    loadCustomers();
    if (isAdmin) api.get('/employees').then((r) => setEmployees(r.data));
  };

  useEffect(() => { load(); }, []);

  const addCustomer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', custForm);
      setCustForm({ fullName: '', cityCode: '001', customerType: 'Individual', companyName: '', address: '', addressProofRef: '', contactNumber: '', email: '', username: '', password: '' });
      setShowCustForm(false);
      setMsg('Đã thêm hồ sơ khách hàng mới (mật khẩu mặc định: 123456).');
      loadCustomers();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể thêm khách hàng');
    }
  };

  const saveEditCustomer = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/customers/${editCust.customerId}`, {
        fullName: editCust.fullName,
        cityCode: editCust.cityCode,
        customerType: editCust.customerType,
        companyName: editCust.companyName || null,
        address: editCust.address,
        addressProofRef: editCust.addressProofRef || null,
        contactNumber: editCust.contactNumber,
        email: editCust.email
      });
      setEditCust(null);
      setMsg('Đã cập nhật thông tin khách hàng.');
      loadCustomers();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi cập nhật khách hàng');
    }
  };

  const addEmployee = async (e) => {
    e.preventDefault();
    try {
      await api.post('/employees', {
        ...empForm,
        password: empForm.password || '123456',
        shopId: empForm.shopId ? Number(empForm.shopId) : null
      });
      setEmpForm({ fullName: '', role: 'Retail', username: '', password: '', phone: '', email: '', shopId: '' });
      setShowEmpForm(false);
      setMsg('Đã tạo tài khoản nhân viên mới.');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo nhân viên');
    }
  };

  const saveEditEmployee = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/employees/${editEmp.employeeId}`, {
        fullName: editEmp.fullName,
        role: editEmp.role,
        phone: editEmp.phone,
        email: editEmp.email,
        shopId: editEmp.shopId ? Number(editEmp.shopId) : null,
        isActive: Boolean(editEmp.isActive)
      });
      setEditEmp(null);
      setMsg('Đã cập nhật thông tin nhân viên.');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi cập nhật nhân viên');
    }
  };

  const addShop = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/shops', shopForm);
      setShopForm({ cityCode: '001', shopName: '', address: '', phone: '' });
      setShowShopForm(false);
      setMsg('Đã thêm cửa hàng bán lẻ mới.');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm cửa hàng');
    }
  };

  const saveEditShop = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/master/shops/${editShop.shopId}`, {
        cityCode: editShop.cityCode,
        shopName: editShop.shopName,
        address: editShop.address,
        phone: editShop.phone,
        isActive: Boolean(editShop.isActive)
      });
      setEditShop(null);
      setMsg('Đã cập nhật thông tin cửa hàng.');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi cập nhật cửa hàng');
    }
  };

  const addCity = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/cities', cityForm);
      setCityForm({ cityCode: '', cityName: '', territory: '' });
      setShowCityForm(false);
      setMsg('Đã thêm mã thành phố 3 chữ số mới.');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm thành phố');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isAdmin ? 'Quản lý Cửa hàng, Nhân sự & Khách hàng' : 'Hồ sơ Khách hàng & Hệ thống Cửa hàng'}
          </h1>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? 'Quản trị mã thành phố 3 chữ số, chuỗi Retail Outlets, 4 nhóm nhân viên (Admin/Retail/Technical/Accounts) và hồ sơ khách hàng.'
              : 'Tiếp nhận hồ sơ khách hàng cá nhân / doanh nghiệp, tra cứu danh bạ theo thành phố và cập nhật thông tin liên hệ.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowCustForm(!showCustForm)} className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Thêm Khách hàng
          </button>
          {isAdmin && (
            <>
              <button onClick={() => setShowEmpForm(!showEmpForm)} className="px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Thêm Nhân viên
              </button>
              <button onClick={() => setShowShopForm(!showShopForm)} className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Thêm Cửa hàng
              </button>
              <button onClick={() => setShowCityForm(!showCityForm)} className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Thêm TP (3 số)
              </button>
            </>
          )}
        </div>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">{msg}</div>}

      {/* Add Customer Form */}
      {showCustForm && (
        <form onSubmit={addCustomer} className="bg-white rounded-xl border border-blue-200 p-5 shadow-sm space-y-3 text-sm">
          <div className="font-bold text-slate-800">Thêm hồ sơ Khách hàng mới</div>
          <div className="grid sm:grid-cols-4 gap-3">
            <input required placeholder="Họ tên khách hàng" value={custForm.fullName} onChange={(e) => setCustForm({ ...custForm, fullName: e.target.value })} className="border rounded-lg px-3 py-2" />
            <select value={custForm.cityCode} onChange={(e) => setCustForm({ ...custForm, cityCode: e.target.value })} className="border rounded-lg px-3 py-2">
              {cities.map((c) => <option key={c.cityCode} value={c.cityCode}>[{c.cityCode}] {c.cityName}</option>)}
            </select>
            <select value={custForm.customerType} onChange={(e) => setCustForm({ ...custForm, customerType: e.target.value })} className="border rounded-lg px-3 py-2">
              <option value="Individual">Cá nhân (Individual)</option>
              <option value="Corporate">Doanh nghiệp (Corporate)</option>
            </select>
            <input required placeholder="Số điện thoại" value={custForm.contactNumber} onChange={(e) => setCustForm({ ...custForm, contactNumber: e.target.value })} className="border rounded-lg px-3 py-2" />
            <input placeholder="Tên công ty (nếu Corporate)" value={custForm.companyName} onChange={(e) => setCustForm({ ...custForm, companyName: e.target.value })} className="border rounded-lg px-3 py-2" />
            <input required placeholder="Địa chỉ lắp đặt" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
            <input placeholder="Mã giấy tờ / CCCD / GPKD" value={custForm.addressProofRef} onChange={(e) => setCustForm({ ...custForm, addressProofRef: e.target.value })} className="border rounded-lg px-3 py-2" />
            <input required type="email" placeholder="Email" value={custForm.email} onChange={(e) => setCustForm({ ...custForm, email: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
            <input required placeholder="Username đăng nhập" value={custForm.username} onChange={(e) => setCustForm({ ...custForm, username: e.target.value })} className="border rounded-lg px-3 py-2" />
            <input type="password" placeholder="Mật khẩu (mặc định 123456)" value={custForm.password} onChange={(e) => setCustForm({ ...custForm, password: e.target.value })} className="border rounded-lg px-3 py-2" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold text-xs">Lưu khách hàng</button>
            <button type="button" onClick={() => setShowCustForm(false)} className="px-4 py-2 rounded-lg border text-xs">Đóng</button>
          </div>
        </form>
      )}

      {/* Admin: Add Employee Form */}
      {isAdmin && showEmpForm && (
        <form onSubmit={addEmployee} className="bg-white rounded-xl border border-purple-200 p-5 shadow-sm space-y-3 text-sm">
          <div className="font-bold text-slate-800">Tạo tài khoản Nhân viên Nội bộ (Admin / Retail / Technical / Accounts)</div>
          <div className="grid sm:grid-cols-4 gap-3">
            <input required placeholder="Họ tên nhân viên" value={empForm.fullName} onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })} className="border rounded-lg px-3 py-2" />
            <select value={empForm.role} onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })} className="border rounded-lg px-3 py-2">
              <option value="Retail">Retail (Bán hàng)</option>
              <option value="Technical">Technical (Kỹ thuật)</option>
              <option value="Accounts">Accounts (Kế toán)</option>
              <option value="Admin">Admin (Quản trị)</option>
            </select>
            <select value={empForm.shopId} onChange={(e) => setEmpForm({ ...empForm, shopId: e.target.value })} className="border rounded-lg px-3 py-2">
              <option value="">Văn phòng chính (Head Office)</option>
              {shops.map((s) => <option key={s.shopId} value={s.shopId}>{s.shopName}</option>)}
            </select>
            <input required placeholder="Số điện thoại" value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} className="border rounded-lg px-3 py-2" />
            <input required type="email" placeholder="Email" value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
            <input required placeholder="Username đăng nhập" value={empForm.username} onChange={(e) => setEmpForm({ ...empForm, username: e.target.value })} className="border rounded-lg px-3 py-2" />
            <input type="password" placeholder="Mật khẩu (mặc định 123456)" value={empForm.password} onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })} className="border rounded-lg px-3 py-2" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 text-white font-semibold text-xs">Lưu nhân viên</button>
            <button type="button" onClick={() => setShowEmpForm(false)} className="px-4 py-2 rounded-lg border text-xs">Đóng</button>
          </div>
        </form>
      )}

      {/* Admin: Add Shop Form */}
      {isAdmin && showShopForm && (
        <form onSubmit={addShop} className="bg-white rounded-xl border border-emerald-200 p-5 shadow-sm grid sm:grid-cols-4 gap-3 text-sm">
          <select value={shopForm.cityCode} onChange={(e) => setShopForm({ ...shopForm, cityCode: e.target.value })} className="border rounded-lg px-3 py-2">
            {cities.map((c) => <option key={c.cityCode} value={c.cityCode}>[{c.cityCode}] {c.cityName}</option>)}
          </select>
          <input required placeholder="Tên cửa hàng bán lẻ" value={shopForm.shopName} onChange={(e) => setShopForm({ ...shopForm, shopName: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required placeholder="Địa chỉ cửa hàng" value={shopForm.address} onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required placeholder="Số điện thoại" value={shopForm.phone} onChange={(e) => setShopForm({ ...shopForm, phone: e.target.value })} className="border rounded-lg px-3 py-2" />
          <div className="sm:col-span-4 flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-xs">Lưu cửa hàng</button>
            <button type="button" onClick={() => setShowShopForm(false)} className="px-4 py-2 rounded-lg border text-xs">Đóng</button>
          </div>
        </form>
      )}

      {/* Admin: Add City Form */}
      {isAdmin && showCityForm && (
        <form onSubmit={addCity} className="bg-white rounded-xl border border-slate-300 p-5 shadow-sm grid sm:grid-cols-4 gap-3 text-sm">
          <input required maxLength={3} placeholder="Mã 3 chữ số (VD: 004)" value={cityForm.cityCode} onChange={(e) => setCityForm({ ...cityForm, cityCode: e.target.value })} className="border rounded-lg px-3 py-2 font-mono" />
          <input required placeholder="Tên thành phố (VD: Hải Phòng)" value={cityForm.cityName} onChange={(e) => setCityForm({ ...cityForm, cityName: e.target.value })} className="border rounded-lg px-3 py-2" />
          <input required placeholder="Khu vực (VD: Miền Bắc)" value={cityForm.territory} onChange={(e) => setCityForm({ ...cityForm, territory: e.target.value })} className="border rounded-lg px-3 py-2" />
          <button type="submit" className="bg-slate-900 text-white rounded-lg font-semibold text-xs py-2">Lưu thành phố</button>
        </form>
      )}

      <div className={`grid ${isAdmin ? 'md:grid-cols-2' : 'grid-cols-1'} gap-6`}>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h2 className="font-bold text-sm mb-3">Hệ thống Cửa hàng Bán lẻ ({shops.length})</h2>
          <div className="space-y-2 text-sm">
            {shops.map((s) => (
              <div key={s.shopId} className="p-3 rounded-lg bg-slate-50 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">
                    {s.shopName} <span className="font-mono text-xs text-sky-700">[{s.cityCode} - {s.cityName}]</span>
                    {!s.isActive && <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">Ngưng</span>}
                  </div>
                  <div className="text-xs text-slate-500">{s.address} • {s.phone}</div>
                </div>
                {isAdmin && (
                  <button onClick={() => setEditShop({ ...s })} className="p-1.5 rounded hover:bg-slate-200 text-slate-600" title="Sửa cửa hàng">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {isAdmin && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h2 className="font-bold text-sm mb-3">Nhân viên Nội bộ ({employees.length})</h2>
            <div className="space-y-2 text-sm">
              {employees.map((e) => (
                <div key={e.employeeId} className="p-3 rounded-lg bg-slate-50 flex justify-between items-center gap-2">
                  <div>
                    <div className="font-semibold">
                      {e.fullName} <span className="text-xs text-slate-500">(@{e.username})</span>
                      {!e.isActive && <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">Khóa</span>}
                    </div>
                    <div className="text-xs text-slate-500">{e.shopName} • {e.phone} • {e.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 text-xs font-bold">{e.role}</span>
                    <button onClick={() => setEditEmp({ ...e, shopId: e.shopId ? String(e.shopId) : '' })} className="p-1.5 rounded hover:bg-slate-200 text-slate-600" title="Sửa nhân viên">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Customer Directory with Search & Edit */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-sm">Danh bạ Khách hàng ({customers.length})</div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              placeholder="Tìm tên, SĐT, email..."
              value={custFilter.search}
              onChange={(e) => setCustFilter({ ...custFilter, search: e.target.value })}
              className="border rounded-lg px-3 py-1.5"
            />
            <select value={custFilter.cityCode} onChange={(e) => setCustFilter({ ...custFilter, cityCode: e.target.value })} className="border rounded-lg px-2.5 py-1.5">
              <option value="">Tất cả thành phố</option>
              {cities.map((c) => <option key={c.cityCode} value={c.cityCode}>[{c.cityCode}] {c.cityName}</option>)}
            </select>
            <button onClick={() => loadCustomers(custFilter)} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold inline-flex items-center gap-1">
              <Search className="w-3.5 h-3.5" /> Lọc
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-3">Khách hàng</th>
                <th className="p-3">Loại</th>
                <th className="p-3">Thành phố</th>
                <th className="p-3">Địa chỉ &amp; Liên hệ</th>
                <th className="p-3">Hồ sơ địa chỉ / Năm</th>
                <th className="p-3 text-right">Sửa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.customerId} className="hover:bg-slate-50">
                  <td className="p-3">
                    <div className="font-semibold">{c.fullName} <span className="text-xs text-slate-400">(@{c.username})</span></div>
                    {c.companyName && <div className="text-xs text-blue-700">{c.companyName}</div>}
                  </td>
                  <td className="p-3 text-xs">
                    <span className={`px-2 py-0.5 rounded font-semibold ${c.customerType === 'Corporate' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'}`}>
                      {c.customerType}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs">[{c.cityCode}] {c.cityName}</td>
                  <td className="p-3 text-xs">
                    <div>{c.contactNumber} • {c.email}</div>
                    <div className="text-slate-500">{c.address}</div>
                  </td>
                  <td className="p-3 text-xs">{c.addressProofRef || '-'} ({c.registeredYear})</td>
                  <td className="p-3 text-right">
                    <button onClick={() => setEditCust({ ...c })} className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1">
                      <Pencil className="w-3 h-3" /> Sửa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Customer Modal */}
      {editCust && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={saveEditCustomer} className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-3 text-sm">
            <h3 className="text-lg font-bold">Sửa hồ sơ Khách hàng — @{editCust.username}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input required placeholder="Họ tên" value={editCust.fullName} onChange={(e) => setEditCust({ ...editCust, fullName: e.target.value })} className="border rounded-lg px-3 py-2" />
              <select value={editCust.cityCode} onChange={(e) => setEditCust({ ...editCust, cityCode: e.target.value })} className="border rounded-lg px-3 py-2">
                {cities.map((c) => <option key={c.cityCode} value={c.cityCode}>[{c.cityCode}] {c.cityName}</option>)}
              </select>
              <select value={editCust.customerType} onChange={(e) => setEditCust({ ...editCust, customerType: e.target.value })} className="border rounded-lg px-3 py-2">
                <option value="Individual">Individual</option>
                <option value="Corporate">Corporate</option>
              </select>
              <input placeholder="Tên công ty" value={editCust.companyName || ''} onChange={(e) => setEditCust({ ...editCust, companyName: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input required placeholder="Số điện thoại" value={editCust.contactNumber} onChange={(e) => setEditCust({ ...editCust, contactNumber: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input required placeholder="Email" value={editCust.email} onChange={(e) => setEditCust({ ...editCust, email: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input required placeholder="Địa chỉ" value={editCust.address} onChange={(e) => setEditCust({ ...editCust, address: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
              <input placeholder="CCCD / GPKD" value={editCust.addressProofRef || ''} onChange={(e) => setEditCust({ ...editCust, addressProofRef: e.target.value })} className="border rounded-lg px-3 py-2 sm:col-span-2" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditCust(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold">Lưu thay đổi</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Employee Modal (Admin) */}
      {editEmp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={saveEditEmployee} className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-3 text-sm">
            <h3 className="text-lg font-bold">Sửa Nhân viên — @{editEmp.username}</h3>
            <input required placeholder="Họ tên" value={editEmp.fullName} onChange={(e) => setEditEmp({ ...editEmp, fullName: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <select value={editEmp.role} onChange={(e) => setEditEmp({ ...editEmp, role: e.target.value })} className="w-full border rounded-lg px-3 py-2">
              <option value="Admin">Admin</option>
              <option value="Retail">Retail</option>
              <option value="Technical">Technical</option>
              <option value="Accounts">Accounts</option>
            </select>
            <select value={editEmp.shopId} onChange={(e) => setEditEmp({ ...editEmp, shopId: e.target.value })} className="w-full border rounded-lg px-3 py-2">
              <option value="">Văn phòng chính</option>
              {shops.map((s) => <option key={s.shopId} value={s.shopId}>{s.shopName}</option>)}
            </select>
            <input required placeholder="Số điện thoại" value={editEmp.phone} onChange={(e) => setEditEmp({ ...editEmp, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <input required placeholder="Email" value={editEmp.email} onChange={(e) => setEditEmp({ ...editEmp, email: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={editEmp.isActive} onChange={(e) => setEditEmp({ ...editEmp, isActive: e.target.checked })} />
              <span>Tài khoản đang hoạt động (Active)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditEmp(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 text-white font-semibold">Lưu</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Shop Modal (Admin) */}
      {editShop && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={saveEditShop} className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-3 text-sm">
            <h3 className="text-lg font-bold">Sửa Cửa hàng Bán lẻ</h3>
            <select value={editShop.cityCode} onChange={(e) => setEditShop({ ...editShop, cityCode: e.target.value })} className="w-full border rounded-lg px-3 py-2">
              {cities.map((c) => <option key={c.cityCode} value={c.cityCode}>[{c.cityCode}] {c.cityName}</option>)}
            </select>
            <input required placeholder="Tên cửa hàng" value={editShop.shopName} onChange={(e) => setEditShop({ ...editShop, shopName: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <input required placeholder="Địa chỉ" value={editShop.address} onChange={(e) => setEditShop({ ...editShop, address: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <input required placeholder="Số điện thoại" value={editShop.phone} onChange={(e) => setEditShop({ ...editShop, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={editShop.isActive} onChange={(e) => setEditShop({ ...editShop, isActive: e.target.checked })} />
              <span>Đang hoạt động</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditShop(null)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

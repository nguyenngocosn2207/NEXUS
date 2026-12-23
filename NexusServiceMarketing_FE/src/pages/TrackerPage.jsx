import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TrackerPage() {
  const { user } = useAuth();
  const [mode, setMode] = useState('order'); // 'order' (11-char) or 'account' (16-char)
  const [queryId, setQueryId] = useState('B0000000001');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const endpoint = mode === 'order' ? `/orders/track/${queryId.trim()}` : `/connections/track/${queryId.trim()}`;
      const { data } = await api.get(endpoint);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tìm thấy dữ liệu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={user ? 'space-y-6' : 'min-h-screen bg-slate-50 p-6 max-w-4xl mx-auto space-y-6'}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tra cứu Đơn hàng &amp; Kết nối</h1>
          <p className="text-sm text-slate-500 mt-1">
            Tra cứu theo <strong>Order ID (11 ký tự)</strong> hoặc <strong>Account ID (16 ký tự)</strong> theo đúng chuẩn SRS.
          </p>
        </div>
        {!user && (
          <Link to="/login" className="flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline">
            <ArrowLeft className="w-4 h-4" /> Đăng nhập
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setMode('order'); setQueryId('B0000000001'); setResult(null); setError(''); }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold ${mode === 'order' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            Tra cứu Order ID (11 ký tự)
          </button>
          <button
            type="button"
            onClick={() => { setMode('account'); setQueryId('B001000000000001'); setResult(null); setError(''); }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold ${mode === 'account' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            Tra cứu Account ID (16 ký tự)
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder={mode === 'order' ? 'VD: B0000000001, D0000000001' : 'VD: B001000000000001'}
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 font-mono text-sm"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> {loading ? 'Đang tìm...' : 'Tra cứu'}
          </button>
        </form>

        {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}
      </div>

      {result && mode === 'order' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <div className="text-xs text-slate-500">Order ID (11 ký tự)</div>
              <div className="text-xl font-mono font-bold text-sky-700">{result.orderId}</div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
              {result.orderStatus} • Khảo sát: {result.feasibilityStatus}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-slate-500">Khách hàng:</span> <strong>{result.customerName}</strong> ({result.contactNumber})</div>
            <div><span className="text-slate-500">Thành phố:</span> <strong>{result.cityName}</strong></div>
            <div><span className="text-slate-500">Dịch vụ / Gói:</span> <strong>{result.typeName}</strong> — {result.planName}</div>
            <div><span className="text-slate-500">Số lượng / Chiết khấu:</span> <strong>{result.quantity} kết nối</strong> (Giảm {result.discountPercent}%)</div>
            <div className="sm:col-span-2"><span className="text-slate-500">Ghi chú kỹ thuật:</span> {result.feasibilityRemarks || 'Chưa có khảo sát'}</div>
          </div>
          {result.connections?.length > 0 && (
            <div className="pt-2 border-t">
              <div className="text-xs font-semibold text-slate-500 mb-2">Kết nối đã cấp (Account ID):</div>
              {result.connections.map((c) => (
                <span key={c.accountId} className="inline-block mr-2 px-3 py-1 rounded bg-emerald-50 text-emerald-800 font-mono text-xs font-bold">
                  {c.accountId} ({c.status})
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {result && mode === 'account' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <div className="text-xs text-slate-500">Account ID (16 ký tự)</div>
              <div className="text-xl font-mono font-bold text-emerald-700">{result.accountId}</div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">{result.status}</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-xs text-slate-500">Tổng hóa đơn</div>
              <div className="text-lg font-bold">${Number(result.totalBilled).toFixed(2)}</div>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50">
              <div className="text-xs text-emerald-700">Đã thanh toán</div>
              <div className="text-lg font-bold text-emerald-800">${Number(result.totalPaid).toFixed(2)}</div>
            </div>
            <div className="p-3 rounded-lg bg-rose-50">
              <div className="text-xs text-rose-700">Còn nợ (Due)</div>
              <div className="text-lg font-bold text-rose-800">${Number(result.dueAmount).toFixed(2)}</div>
            </div>
          </div>
          <div className="text-sm space-y-1">
            <div><span className="text-slate-500">Khách hàng:</span> <strong>{result.customerName}</strong> — {result.address}</div>
            <div><span className="text-slate-500">Gói cước:</span> <strong>{result.planName}</strong> ({result.typeName})</div>
          </div>
          {result.bills?.length > 0 && (
            <div className="overflow-x-auto pt-2 border-t">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-2">HĐ #</th>
                    <th className="p-2">Thuê bao</th>
                    <th className="p-2">Thuế 12.24%</th>
                    <th className="p-2">Tổng tiền</th>
                    <th className="p-2">Đã trả</th>
                    <th className="p-2">Còn nợ</th>
                    <th className="p-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {result.bills.map((b) => (
                    <tr key={b.billId} className="border-b">
                      <td className="p-2 font-mono">#{b.billId}</td>
                      <td className="p-2">${Number(b.rentalAmount).toFixed(2)}</td>
                      <td className="p-2">${Number(b.serviceTaxAmount).toFixed(2)}</td>
                      <td className="p-2 font-bold">${Number(b.totalAmount).toFixed(2)}</td>
                      <td className="p-2 text-emerald-700">${Number(b.paidAmount).toFixed(2)}</td>
                      <td className="p-2 text-rose-700 font-semibold">${Number(b.dueAmount).toFixed(2)}</td>
                      <td className="p-2">{b.billStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

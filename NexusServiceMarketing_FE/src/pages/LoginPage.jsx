import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Admin', username: 'admin', desc: 'Quản trị toàn hệ thống' },
  { label: 'Retail', username: 'retail', desc: 'NV Cửa hàng (Đặt đơn / Thu tiền)' },
  { label: 'Technical', username: 'tech', desc: 'NV Kỹ thuật (Khảo sát / Kích hoạt)' },
  { label: 'Accounts', username: 'accounts', desc: 'Kế toán (Xuất hóa đơn 12.24%)' },
  { label: 'Customer', username: 'customer1', desc: 'Khách hàng (Tra cứu / Phản hồi)' }
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể kết nối Backend API (http://localhost:5000).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Left Branding & Demo Accounts */}
        <div className="bg-slate-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sky-400 font-bold text-xl">
              <ShieldCheck className="w-7 h-7" />
              <span>NEXUS SERVICE MARKETING</span>
            </div>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              Hệ thống quản lý kinh doanh dịch vụ Viễn thông &amp; Internet (Dial-Up, Broadband, Landline) theo chuẩn đặc tả SRS Aptech eProject.
            </p>

            <div className="mt-6">
              <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2.5">
                Tài khoản demo nhanh (Mật khẩu: 123456)
              </h3>
              <div className="space-y-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => { setUsername(acc.username); setPassword('123456'); }}
                    className="w-full text-left px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 transition flex items-center justify-between"
                  >
                    <div>
                      <span className="font-semibold text-sm text-sky-300">{acc.label}</span>
                      <span className="text-xs text-slate-400 ml-2">({acc.username})</span>
                      <div className="text-xs text-slate-400">{acc.desc}</div>
                    </div>
                    <span className="text-xs text-sky-400">Chọn →</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/public-tracker')}
            className="mt-6 w-full py-2.5 px-4 rounded-lg bg-sky-600/20 border border-sky-500/40 text-sky-300 text-sm font-medium hover:bg-sky-600/30 flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" /> Tra cứu nhanh bằng Order ID / Account ID
          </button>
        </div>

        {/* Right Login Form */}
        <div className="p-8 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-slate-900">Đăng nhập hệ thống</h2>
          <p className="text-sm text-slate-500 mt-1">Sử dụng tài khoản Nhân viên hoặc Khách hàng</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tên đăng nhập</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                placeholder="admin / retail / tech / accounts / customer1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold transition disabled:opacity-60"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

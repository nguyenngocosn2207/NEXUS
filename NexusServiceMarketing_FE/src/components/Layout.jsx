import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ClipboardList, Wifi, Receipt,
  Warehouse, Building2, Search, MessageSquare, LogOut,
  ShieldCheck, Store, Wrench, Calculator, UserCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_THEMES = {
  Admin: {
    portalTitle: 'Admin Control Center',
    portalSub: 'Quản trị toàn hệ thống Nexus',
    badge: 'bg-purple-100 text-purple-800',
    sidebarBg: 'bg-slate-900',
    activeLink: 'bg-purple-600 text-white shadow-sm',
    topBorder: 'border-purple-500',
    accentText: 'text-purple-400',
    icon: ShieldCheck
  },
  Retail: {
    portalTitle: 'Retail Outlet Desk',
    portalSub: 'Quầy giao dịch & Bán hàng',
    badge: 'bg-blue-100 text-blue-800',
    sidebarBg: 'bg-slate-900',
    activeLink: 'bg-blue-600 text-white shadow-sm',
    topBorder: 'border-blue-500',
    accentText: 'text-blue-400',
    icon: Store
  },
  Technical: {
    portalTitle: 'Technical Operations',
    portalSub: 'Khảo sát, Lắp đặt & Thiết bị',
    badge: 'bg-emerald-100 text-emerald-800',
    sidebarBg: 'bg-slate-900',
    activeLink: 'bg-emerald-600 text-white shadow-sm',
    topBorder: 'border-emerald-500',
    accentText: 'text-emerald-400',
    icon: Wrench
  },
  Accounts: {
    portalTitle: 'Accounts & Billing',
    portalSub: 'Phát hành Hóa đơn & Thuế 12.24%',
    badge: 'bg-amber-100 text-amber-800',
    sidebarBg: 'bg-slate-900',
    activeLink: 'bg-amber-600 text-white shadow-sm',
    topBorder: 'border-amber-500',
    accentText: 'text-amber-400',
    icon: Calculator
  },
  Customer: {
    portalTitle: 'Customer Portal',
    portalSub: 'Cổng dịch vụ Khách hàng Nexus',
    badge: 'bg-sky-100 text-sky-800',
    sidebarBg: 'bg-slate-900',
    activeLink: 'bg-sky-600 text-white shadow-sm',
    topBorder: 'border-sky-500',
    accentText: 'text-sky-400',
    icon: UserCircle2
  }
};

function getNavItems(role) {
  switch (role) {
    case 'Retail':
      return [
        { to: '/', label: 'Bàn làm việc Bán hàng', icon: LayoutDashboard },
        { to: '/organization', label: 'Hồ sơ Khách hàng & Cửa hàng', icon: Building2 },
        { to: '/orders', label: 'Lập & Theo dõi Đơn (11 ký tự)', icon: ClipboardList },
        { to: '/billing', label: 'Thu tiền & Biên lai', icon: Receipt },
        { to: '/connections', label: 'Kết nối & Đổi gói KH', icon: Wifi },
        { to: '/plans', label: 'Bảng giá & Gói cước', icon: Package },
        { to: '/tracker', label: 'Tra cứu Order / Account ID', icon: Search },
        { to: '/feedback', label: 'Phản hồi Khách hàng', icon: MessageSquare }
      ];
    case 'Technical':
      return [
        { to: '/', label: 'Bàn làm việc Kỹ thuật', icon: LayoutDashboard },
        { to: '/orders', label: 'Khảo sát & Kích hoạt đơn', icon: ClipboardList },
        { to: '/connections', label: 'Kết nối & Cấp/Báo hỏng TB', icon: Wifi },
        { to: '/inventory', label: 'Kho Modem / Router & Vật tư', icon: Warehouse },
        { to: '/tracker', label: 'Tra cứu Kỹ thuật (ID)', icon: Search },
        { to: '/plans', label: 'Thông số kỹ thuật Gói cước', icon: Package }
      ];
    case 'Accounts':
      return [
        { to: '/', label: 'Bàn làm việc Kế toán', icon: LayoutDashboard },
        { to: '/billing', label: 'Xuất Hóa đơn & Thu nợ', icon: Receipt },
        { to: '/connections', label: 'Công nợ theo Kết nối', icon: Wifi },
        { to: '/inventory', label: 'Chi phí nhập kho NCC', icon: Warehouse },
        { to: '/plans', label: 'Biểu phí & Thuế dịch vụ', icon: Package },
        { to: '/tracker', label: 'Tra cứu Công nợ (ID)', icon: Search }
      ];
    case 'Customer':
      return [
        { to: '/', label: 'Trang chủ Khách hàng', icon: LayoutDashboard },
        { to: '/plans', label: 'Gói cước & Đặt dịch vụ', icon: Package },
        { to: '/orders', label: 'Đơn đăng ký của tôi', icon: ClipboardList },
        { to: '/connections', label: 'Kết nối & Đổi gói của tôi', icon: Wifi },
        { to: '/billing', label: 'Hóa đơn & Thanh toán', icon: Receipt },
        { to: '/tracker', label: 'Tra cứu Order / Account ID', icon: Search },
        { to: '/feedback', label: 'Gửi Phản hồi & Đánh giá', icon: MessageSquare }
      ];
    default: // Admin
      return [
        { to: '/', label: 'Tổng quan Quản trị', icon: LayoutDashboard },
        { to: '/plans', label: 'Gói cước & Biểu phí (CRUD)', icon: Package },
        { to: '/organization', label: 'Cửa hàng, Nhân viên & KH', icon: Building2 },
        { to: '/inventory', label: 'Kho Thiết bị & Nhà cung cấp', icon: Warehouse },
        { to: '/orders', label: 'Đơn đăng ký (11 ký tự)', icon: ClipboardList },
        { to: '/connections', label: 'Kết nối (16 ký tự)', icon: Wifi },
        { to: '/billing', label: 'Hóa đơn & Thanh toán', icon: Receipt },
        { to: '/tracker', label: 'Tra cứu ID', icon: Search },
        { to: '/feedback', label: 'Phản hồi Khách hàng', icon: MessageSquare }
      ];
  }
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const theme = ROLE_THEMES[user?.role] || ROLE_THEMES.Admin;
  const BrandIcon = theme.icon;
  const navItems = getNavItems(user?.role);

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className={`w-64 ${theme.sidebarBg} text-slate-100 flex flex-col shrink-0 border-r border-slate-800`}>
        <div className={`p-5 border-b border-slate-800 border-t-4 ${theme.topBorder}`}>
          <div className="flex items-center gap-2.5 font-bold text-base text-white">
            <BrandIcon className={`w-6 h-6 shrink-0 ${theme.accentText}`} />
            <span className="truncate">{theme.portalTitle}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{theme.portalSub}</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active ? theme.activeLink : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="text-sm font-semibold text-white truncate">{user?.fullName}</div>
          <div className="text-[11px] text-slate-400 truncate">@{user?.username}</div>
          <div className="flex items-center justify-between mt-2">
            <span className={`text-xs px-2 py-0.5 rounded font-bold ${theme.badge}`}>
              {user?.role}
            </span>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Đổi tài khoản
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}

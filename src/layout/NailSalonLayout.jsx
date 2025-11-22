import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  SparkleIcon, 
  ListIcon, 
  UsersIcon, 
  CalendarIcon, 
  ReceiptIcon,
  ClockCounterClockwiseIcon,
  ChartLineIcon
} from '@phosphor-icons/react';

const NavItem = ({ to, icon, label }) => {
  const IconComponent = icon;
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          isActive
            ? 'bg-gradient-to-r from-pink-300 to-purple-300 text-gray-800 font-medium shadow-md'
            : 'text-gray-600 hover:bg-pink-50'
        }`
      }
      style={{ fontFamily: 'Montserrat, sans-serif' }}
    >
      {({ isActive }) => (
        <>
          <IconComponent size={22} weight={isActive ? 'fill' : 'regular'} />
          <span className="font-medium">{label}</span>
        </>
      )}
    </NavLink>
  );
};

export default function NailSalonLayout() {
  return (
    <div className="flex h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-sky-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-xl border-r border-pink-100">
        <div className="p-6">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <SparkleIcon size={36} weight="fill" className="text-pink-400" />
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                COBA - Beauty Room
              </h1>
              <p className="text-xs text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                Management System
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            <NavItem to="/dashboard" icon={ChartLineIcon} label="Thống kê" />
            <NavItem to="/services" icon={ListIcon} label="Dịch vụ" />
            <NavItem to="/customers" icon={UsersIcon} label="Khách hàng" />
            <NavItem to="/bookings" icon={CalendarIcon} label="Đặt lịch" />
            <NavItem to="/invoices" icon={ReceiptIcon} label="Tạo hóa đơn" />
            <NavItem to="/invoices/history" icon={ClockCounterClockwiseIcon} label="Lịch sử hóa đơn" />
          </nav>
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 w-64 p-6 border-t border-pink-100">
          <div className="text-center text-xs text-gray-400" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            © 2025 Nail Salon
          </div>
        </div>
      </aside>

      {/* Main Content - Outlet renders child routes */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

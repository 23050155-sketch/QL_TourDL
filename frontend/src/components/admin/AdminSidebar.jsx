import { NavLink } from "react-router-dom";

import {
  Plane,
  LayoutDashboard,
  Map,
  MapPin,
  CalendarDays,
  Users,
  ClipboardList,
  CreditCard,
  Star,
  UserRound,
  House,
} from "lucide-react";

const menuItems = [
  {
    label: "Tổng quan",
    path: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Quản lý tour",
    path: "/admin/tours",
    icon: Map,
  },
  {
    label: "Quản lý điểm đến",
    path: "/admin/destinations",
    icon: MapPin,
  },
  {
    label: "Lịch khởi hành",
    path: "/admin/schedules",
    icon: CalendarDays,
  },
  {
    label: "Hướng dẫn viên",
    path: "/admin/guides",
    icon: Users,
  },
  {
    label: "Quản lý đặt tour",
    path: "/admin/bookings",
    icon: ClipboardList,
  },
  {
    label: "Thanh toán",
    path: "/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Đánh giá",
    path: "/admin/reviews",
    icon: Star,
  },
  {
    label: "Khách hàng",
    path: "/admin/customers",
    icon: UserRound,
  },
];

function AdminSidebar({ onNavigate }) {
  return (
    <aside className="flex h-full w-64 max-w-[85vw] flex-col bg-slate-900 text-white">

      <div className="flex shrink-0 items-center gap-3 border-b border-slate-700 p-4 sm:p-6">
        <Plane size={28} className="text-sky-400" />

        <div>
          <h2 className="text-xl font-bold">
            VietTour Admin
          </h2>

          <p className="text-xs text-slate-400">
            Hệ thống quản trị
          </p>
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
        {menuItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/admin"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-slate-700 p-3">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
        >
          <House size={19} />
          Về trang chủ
        </NavLink>
      </div>

    </aside>
  );
}

export default AdminSidebar;

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Menu,
  UserRound,
  House,
  LogOut,
} from "lucide-react";

import { toast } from "sonner";
import useAuth from "@/hooks/useAuth";

function AdminHeader({ onToggleSidebar }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logout();
      toast.success("Đăng xuất thành công");
    } catch {
      toast.warning(
        "Đã xóa phiên trên trình duyệt. Chưa xác nhận thu hồi Token trên máy chủ."
      );
    } finally {
      setLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-3 sm:px-4 xl:px-6">

      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Mở hoặc đóng menu"
          className="shrink-0 rounded-lg p-2 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
            Trang quản trị
          </h2>

          <p className="text-xs text-slate-500">
            Hệ thống quản lý tour du lịch nội địa
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
        >
          <House size={18} />
          <span className="hidden sm:inline">Trang chủ</span>
        </Link>

        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UserRound size={22} />
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-28 truncate text-sm font-semibold xl:max-w-40">
              {user?.full_name || "Quản trị viên"}
            </p>

            <p className="text-xs text-slate-500">
              Quản trị viên
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Đăng xuất"
          className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
        >
          <LogOut size={18} />
          <span className="hidden xl:inline">Đăng xuất</span>
        </button>
      </div>

    </header>
  );
}

export default AdminHeader;

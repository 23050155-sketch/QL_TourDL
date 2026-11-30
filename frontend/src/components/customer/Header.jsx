import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Plane, Menu, X, UserRound, LogOut } from "lucide-react";
import { toast } from "sonner";
import useAuth from "@/hooks/useAuth";

export default function Header() {
  const { user, loading, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Đăng xuất thành công");
    } catch {
      toast.warning("Đã xóa phiên trên trình duyệt.");
    } finally {
      setLoggingOut(false);
      close();
      navigate("/login", { replace: true });
    }
  }

  const linkClass = ({ isActive }) =>
    `no-underline font-medium ${isActive ? "text-sky-600" : "text-slate-700 hover:text-sky-600"}`;

  return (
    <header className="sticky top-0 z-40 border-0 border-b border-solid border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <Link to="/" onClick={close} className="flex items-center gap-2 text-2xl font-bold text-sky-600 no-underline">
          <Plane size={28} />
          VietTour
        </Link>

        <button
          type="button"
          aria-label="Mở hoặc đóng menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="rounded-lg border-0 bg-slate-100 p-2 lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={`${open ? "flex" : "hidden"} w-full flex-col gap-4 lg:flex lg:w-auto lg:flex-row lg:items-center`}>
          <NavLink to="/" end onClick={close} className={linkClass}>Trang chủ</NavLink>
          <NavLink to="/tours" onClick={close} className={linkClass}>Khám phá tour</NavLink>

          {loading ? (
            <span className="text-slate-500">Đang xác thực...</span>
          ) : user ? (
            <>
              {user.role === "customer" && (
                <>
                  <NavLink to="/my-bookings" onClick={close} className={linkClass}>Đơn đặt tour</NavLink>
                  <NavLink to="/my-payments" onClick={close} className={linkClass}>Thanh toán</NavLink>
                  <NavLink to="/my-reviews" onClick={close} className={linkClass}>Đánh giá</NavLink>
                  <NavLink to="/profile" onClick={close} className={linkClass}>Tài khoản</NavLink>
                </>
              )}
              {isAdmin && (
                <NavLink to="/admin" onClick={close} className={linkClass}>Quản trị</NavLink>
              )}
              <span className="flex items-center gap-2 text-slate-700">
                <UserRound size={18} />
                {user.full_name}
              </span>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-red-50 px-4 py-2 text-red-600"
              >
                <LogOut size={17} />
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close} className={linkClass}>Đăng nhập</NavLink>
              <Link to="/register" onClick={close} className="rounded-lg bg-sky-600 px-5 py-3 text-center text-white no-underline">
                Đăng ký
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Plane,
  Menu,
  X,
  UserRound,
  LogOut,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Star,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";
import useAuth from "@/hooks/useAuth";
import "./HomePremium.css";

export default function Header() {
  const { user, loading, isAdmin, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);
  const navigate = useNavigate();

  const close = () => {
    setOpen(false);
    setAccountOpen(false);
  };

  // Đóng dropdown khi nhấn bên ngoài hoặc nhấn Escape
  useEffect(() => {
    if (!accountOpen) return;

    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [accountOpen]);

  // Xử lý đăng xuất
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

  // Style các liên kết trên Header
  const linkClass = ({ isActive }) =>
    `no-underline font-medium transition-colors ${
      isActive
        ? "text-sky-600"
        : "text-slate-700 hover:text-sky-600"
    }`;

  // Style các liên kết trong Dropdown
  const dropdownLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-4 py-3
     text-sm font-medium no-underline transition-colors ${
       isActive
         ? "bg-sky-50 text-sky-600"
         : "text-slate-700 hover:bg-sky-50 hover:text-sky-600"
     }`;

  const customerLinks = [
    {
      to: "/my-bookings",
      label: "Đơn đặt tour",
      icon: ClipboardList,
    },
    {
      to: "/my-payments",
      label: "Thanh toán",
      icon: CreditCard,
    },
    {
      to: "/my-reviews",
      label: "Đánh giá",
      icon: Star,
    },
    {
      to: "/profile",
      label: "Tài khoản",
      icon: Settings,
    },
  ];

  return (
    <header className="vt-glass-header sticky top-0 z-40 border-0 border-b border-solid border-slate-200 shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={close}
          className="flex items-center gap-2 text-2xl font-bold text-sky-600 no-underline"
        >
          <Plane size={28} />
          VietTour
        </Link>

        {/* Mobile menu */}
        <button
          type="button"
          aria-label="Mở hoặc đóng menu"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setAccountOpen(false);
          }}
          className="cursor-pointer rounded-lg border-0 bg-slate-100 p-2 lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>

        {/* Navigation */}
        <nav
          className={`${
            open ? "flex" : "hidden"
          } w-full flex-col gap-4 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6`}
        >
          <NavLink
            to="/"
            end
            onClick={close}
            className={linkClass}
          >
            Trang chủ
          </NavLink>

          <NavLink
            to="/tours"
            onClick={close}
            className={linkClass}
          >
            Khám phá tour
          </NavLink>

          {loading ? (
            <span className="text-slate-500">
              Đang xác thực...
            </span>
          ) : user ? (
            <div
              ref={accountRef}
              className="relative w-full lg:w-auto"
            >
              {/* Nút mở Dropdown */}
              <button
                ref={accountButtonRef}
                type="button"
                aria-expanded={accountOpen}
                aria-controls={
                  accountOpen ? "account-dropdown" : undefined
                }
                onClick={() => setAccountOpen((previous) => !previous)}
                className={`flex w-full cursor-pointer items-center
                  justify-between gap-3 rounded-lg border-0
                  px-4 py-2.5 font-medium transition-colors
                  lg:max-w-xs lg:w-auto ${
                    accountOpen
                      ? "bg-sky-50 text-sky-600"
                      : "bg-transparent text-slate-700 hover:bg-slate-100"
                  }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <UserRound size={19} className="shrink-0" />

                  <span className="truncate">
                    {user.full_name}
                  </span>
                </span>

                <ChevronDown
                  size={17}
                  className={`shrink-0 transition-transform duration-200 ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Account Dropdown */}
              {accountOpen && (
                <div
                  id="account-dropdown"
                  className="relative z-50 mt-1 w-full rounded-xl
                    border border-solid border-slate-200 bg-white
                    p-2 shadow-lg lg:absolute lg:right-0
                    lg:top-full lg:w-64"
                >
                  {/* Chức năng Customer */}
                  {user.role === "customer" &&
                    customerLinks.map(
                      ({ to, label, icon: Icon }) => (
                        <NavLink
                          key={to}
                          to={to}
                          onClick={close}
                          className={dropdownLinkClass}
                        >
                          <Icon size={18} className="shrink-0" />
                          {label}
                        </NavLink>
                      )
                    )}

                  {/* Chức năng Admin */}
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      onClick={close}
                      className={dropdownLinkClass}
                    >
                      <LayoutDashboard size={18} />
                      Quản trị
                    </NavLink>
                  )}

                  {/* Đường phân cách */}
                  <div className="my-2 border-0 border-t border-solid border-slate-200" />

                  {/* Đăng xuất */}
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center
                      gap-3 rounded-lg border-0 bg-transparent
                      px-4 py-3 text-left text-sm font-medium
                      text-red-600 transition-colors hover:bg-red-50
                      disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut size={18} />

                    {loggingOut
                      ? "Đang đăng xuất..."
                      : "Đăng xuất"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Khách chưa đăng nhập */}
              <NavLink
                to="/login"
                onClick={close}
                className={linkClass}
              >
                Đăng nhập
              </NavLink>

              <Link
                to="/register"
                onClick={close}
                className="rounded-lg bg-sky-600 px-5 py-3
                  text-center text-white no-underline
                  transition-colors hover:bg-sky-700"
              >
                Đăng ký
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
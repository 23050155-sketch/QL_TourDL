import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plane, UserRound, LogOut } from "lucide-react";
import { toast } from "sonner";

import useAuth from "@/hooks/useAuth";

function Header() {
  const navigate = useNavigate();

  const {
    user,
    loading,
    isAdmin,
    logout,
  } = useAuth();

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
    <header className="header">
      <Link to="/" className="logo">
        <Plane size={26} />
        <span>VietTour</span>
      </Link>

      <nav className="nav">
        <Link to="/">Trang chủ</Link>
        <Link to="/tours">Danh sách tour</Link>

        {loading ? (
          <span>Đang xác thực...</span>
        ) : user ? (
          <>
            {isAdmin && (
              <Link to="/admin">Quản trị</Link>
            )}

            <span className="flex items-center gap-2">
              <UserRound size={18} />
              {user.full_name}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-white"
            >
              <LogOut size={17} />
              Đăng xuất
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Đăng nhập</Link>

            <Link to="/register" className="register-btn">
              <UserRound size={17} />
              Đăng ký
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;

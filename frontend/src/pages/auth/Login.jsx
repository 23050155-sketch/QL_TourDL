import AuthLayout from "./AuthLayout";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";

import useAuth from "@/hooks/useAuth";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login({
        email: email.trim(),
        password,
      });

      toast.success("Đăng nhập thành công");

      const from = location.state?.from;
      const pathname = typeof from === "string"
        ? from
        : from?.pathname;

      const safeReturn =
        typeof pathname === "string" &&
        /^\/(?:booking\/create\/\d+|my-bookings(?:\/\d+)?|my-payments|payments\/create\/\d+|profile(?:\/change-password)?|my-reviews|reviews\/(?:create|edit)\/\d+)$/.test(pathname);

      navigate(
        user.role === "admin"
          ? "/admin"
          : safeReturn ? pathname : "/",
        { replace: true }
      );
    } catch (err) {
      const status = err.response?.status;
      const detail = err.response?.data?.detail;

      let message = "Không thể đăng nhập. Vui lòng thử lại.";

      if (status === 401) {
        message = "Thông tin đăng nhập không hợp lệ.";
      } else if (status === 429) {
        message = "Quá nhiều lần đăng nhập. Vui lòng thử lại sau.";
      } else if (typeof detail === "string") {
        message = detail;
      } else if (!err.response) {
        message = "Không thể hoàn tất xác thực. Vui lòng kiểm tra kết nối.";
      }

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="login">
      <main className="auth-page">
      <h2>Đăng nhập</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email} name="email" autoComplete="username" aria-label="Email"
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          maxLength={190}
          required
        />

        <input
          type="password"
          placeholder="Mật khẩu"
          value={password} name="password" autoComplete="current-password" aria-label="Mat khau"
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          maxLength={128}
          required
        />

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>

      <p>
        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
      </p>
    </main>
    </AuthLayout>
  );
}

export default Login;

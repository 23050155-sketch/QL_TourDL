import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import authService from "@/services/authService";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await authService.register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
      });

      toast.success("Đăng ký tài khoản thành công");

      navigate("/login", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : "Đăng ký thất bại. Vui lòng kiểm tra thông tin.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <h2>Đăng ký tài khoản</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="full_name"
          placeholder="Họ và tên"
          value={form.full_name}
          onChange={handleChange}
          autoComplete="name"
          minLength={2}
          maxLength={150}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          maxLength={190}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Mật khẩu (ít nhất 8 ký tự)"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />

        <input
          name="phone"
          type="tel"
          placeholder="Số điện thoại (không bắt buộc)"
          value={form.phone}
          onChange={handleChange}
          autoComplete="tel"
          maxLength={20}
        />

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </button>
      </form>

      <p>
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </main>
  );
}

export default Register;

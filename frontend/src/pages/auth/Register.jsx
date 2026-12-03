import AuthLayout from "./AuthLayout";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import authService from "@/services/authService";
import "./Register.css";

const passwordRules = [
  {
    label: "Từ 8 đến 128 ký tự",
    test: (v) => [...v].length >= 8 && [...v].length <= 128,
  },
  {
    label: "Ít nhất một chữ hoa (A-Z)",
    test: (v) => /[A-Z]/.test(v),
  },
  {
    label: "Ít nhất một chữ thường (a-z)",
    test: (v) => /[a-z]/.test(v),
  },
  {
    label: "Ít nhất một chữ số (0-9)",
    test: (v) => /[0-9]/.test(v),
  },
  {
    label: "Ít nhất một ký tự đặc biệt (@, #, $, ...)",
    test: (v) => /[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]/.test(v),
  },
];

function EyeIcon({ visible }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {visible && <path d="M3 3l18 18" />}
    </svg>
  );
}

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const nameValid = form.full_name.trim().length >= 2;

  const emailValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

  const phoneValid = /^0[0-9]{9}$/.test(form.phone);

  const passedRules = passwordRules.filter(
    (rule) => rule.test(form.password)
  ).length;

  const passwordValid = passedRules === passwordRules.length;

  const confirmValid =
    form.confirm_password.length > 0 &&
    form.confirm_password === form.password;

  const formValid =
    nameValid &&
    emailValid &&
    phoneValid &&
    passwordValid &&
    confirmValid;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "phone"
          ? value.replace(/[^0-9]/g, "").slice(0, 10)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!formValid) {
      setError("Vui lòng kiểm tra lại thông tin đăng ký.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await authService.register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
      });

      toast.success("Đăng ký tài khoản thành công");

      navigate("/login", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      let message =
        "Đăng ký thất bại. Vui lòng kiểm tra thông tin.";

      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail
          .map((item) =>
            String(item.msg || "Dữ liệu không hợp lệ")
              .replace(/^Value error,\s*/i, "")
          )
          .join("; ");
      }

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="register">
      <main className="auth-page vt-register">
      <h2>Đăng ký tài khoản</h2>

      <p className="vt-register-subtitle">
        Tạo tài khoản để khám phá cùng VietTour
      </p>

      <form onSubmit={handleSubmit}>

        <div className="vt-field">
          <label htmlFor="register-name">
            Họ và tên <span>*</span>
          </label>

          <input
            id="register-name"
            name="full_name"
            placeholder="Nhập họ và tên"
            value={form.full_name}
            onChange={handleChange}
            autoComplete="name"
            minLength={2}
            maxLength={150}
            required
          />

          <small className={
            form.full_name && !nameValid
              ? "vt-hint vt-invalid"
              : "vt-hint"
          }>
            Họ và tên phải có ít nhất 2 ký tự.
          </small>
        </div>

        <div className="vt-field">
          <label htmlFor="register-email">
            Email <span>*</span>
          </label>

          <input
            id="register-email"
            name="email"
            type="email"
            placeholder="Nhập địa chỉ email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            maxLength={190}
            required
          />

          <small className={
            form.email && !emailValid
              ? "vt-hint vt-invalid"
              : "vt-hint"
          }>
            {form.email && !emailValid
              ? "Email không đúng định dạng."
              : "Sử dụng địa chỉ email hợp lệ."}
          </small>
        </div>

        <div className="vt-field">
          <label htmlFor="register-phone">
            Số điện thoại <span>*</span>
          </label>

          <input
            id="register-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            placeholder="Nhập số điện thoại"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
            minLength={10}
            maxLength={10}
            pattern="0[0-9]{9}"
            required
          />

          <div className="vt-phone-hint">
            <small className={
              phoneValid
                ? "vt-hint vt-valid"
                : form.phone
                  ? "vt-hint vt-invalid"
                  : "vt-hint"
            }>
              {phoneValid
                ? "Số điện thoại hợp lệ."
                : "Đúng 10 số, bắt đầu bằng số 0."}
            </small>

            <small className="vt-hint">
              {form.phone.length}/10
            </small>
          </div>
        </div>

        <div className="vt-field">
          <label htmlFor="register-password">
            Mật khẩu <span>*</span>
          </label>

          <div className="vt-password-wrap">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Nhập mật khẩu"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              aria-describedby="password-hint password-rules"
              minLength={8}
              maxLength={128}
              required
            />

            <button
              type="button"
              className="vt-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
              }
              aria-pressed={showPassword}
              title={
                showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
              }
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>

          <small id="password-hint" className="vt-hint">
            Nhấn biểu tượng con mắt để ẩn hoặc hiện mật khẩu.
          </small>

          <div id="password-rules" className="vt-password-rules">
            <div className="vt-rules-header">
              <strong>Yêu cầu mật khẩu</strong>
              <small>{passedRules}/5</small>
            </div>

            <div className="vt-password-progress">
              {passwordRules.map((rule, index) => (
                <span
                  key={rule.label}
                  className={
                    index < passedRules
                      ? passedRules === 5
                        ? "vt-progress-good"
                        : passedRules >= 3
                          ? "vt-progress-medium"
                          : "vt-progress-low"
                      : ""
                  }
                />
              ))}
            </div>

            {passwordRules.map((rule) => {
              const passed = rule.test(form.password);

              return (
                <div
                  key={rule.label}
                  className={
                    passed ? "vt-rule vt-valid" : "vt-rule"
                  }
                >
                  <span aria-hidden="true">
                    {passed ? "✓" : "○"}
                  </span>
                  {rule.label}
                </div>
              );
            })}
          </div>
        </div>

        <div className="vt-field">
          <label htmlFor="register-confirm">
            Xác nhận mật khẩu <span>*</span>
          </label>

          <div className="vt-password-wrap">
            <input
              id="register-confirm"
              name="confirm_password"
              type={showConfirm ? "text" : "password"}
              placeholder="Nhập lại mật khẩu"
              value={form.confirm_password}
              onChange={handleChange}
              autoComplete="new-password"
              maxLength={128}
              required
            />

            <button
              type="button"
              className="vt-password-toggle"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={
                showConfirm
                  ? "Ẩn mật khẩu xác nhận"
                  : "Hiện mật khẩu xác nhận"
              }
              aria-pressed={showConfirm}
            >
              <EyeIcon visible={showConfirm} />
            </button>
          </div>

          <small className={
            form.confirm_password
              ? confirmValid
                ? "vt-hint vt-valid"
                : "vt-hint vt-invalid"
              : "vt-hint"
          }>
            {!form.confirm_password
              ? "Nhập lại chính xác mật khẩu ở trên."
              : confirmValid
                ? "Mật khẩu xác nhận trùng khớp."
                : "Mật khẩu xác nhận không trùng khớp."}
          </small>
        </div>

        {error && (
          <p className="vt-register-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="vt-register-submit"
          type="submit"
          disabled={loading || !formValid}
        >
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </button>

        <small className="vt-register-required">
          (*) Các trường thông tin bắt buộc.
        </small>
      </form>

      <p className="vt-register-login">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </main>
    </AuthLayout>
  );
}

export default Register;
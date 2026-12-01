import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import userService from "@/services/userService";
import tokenStorage from "@/utils/tokenStorage";
import { getErrorMessage } from "@/utils/formatters";

const inputClass =
  "w-full rounded-lg border border-solid border-slate-300 px-4 py-3";

export default function ChangePassword() {
  const navigate = useNavigate();
  const submitting = useRef(false);

  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting.current) return;

    if (password.length < 8 || password.length > 128) {
      setError("Mật khẩu mới phải có từ 8 đến 128 ký tự.");
      return;
    }

    if (password !== confirm) {
      setError("Xác nhận mật khẩu không khớp.");
      return;
    }

    if (current === password) {
      setError("Mật khẩu mới không được trùng mật khẩu hiện tại.");
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await userService.changePassword({
        current_password: current,
        new_password: password,
        confirm_password: confirm,
      });

      setCurrent("");
      setPassword("");
      setConfirm("");

      tokenStorage.clear();

      toast.success(
        "Đổi mật khẩu thành công. Vui lòng đăng nhập lại."
      );

      navigate("/login", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <Link to="/profile">Quay lại hồ sơ</Link>

      <section className="mt-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <ShieldCheck size={36} className="text-sky-600" />

        <h1 className="text-2xl font-bold">Đổi mật khẩu</h1>

        <p className="rounded-lg bg-sky-50 p-4 text-sm text-sky-800">
          Sau khi đổi mật khẩu, các phiên đăng nhập cũ sẽ
          không còn hiệu lực. Bạn cần đăng nhập lại.
        </p>

        <form onSubmit={handleSubmit} className="grid gap-5">
          <label className="grid gap-2">
            Mật khẩu hiện tại
            <input
              type={show ? "text" : "password"}
              className={inputClass}
              value={current} name="current_password" autoComplete="current-password"
              onChange={(e) => setCurrent(e.target.value)}
              autoComplete="current-password"
              maxLength={128}
              disabled={busy}
              required
            />
          </label>

          <label className="grid gap-2">
            Mật khẩu mới
            <input
              type={show ? "text" : "password"}
              className={inputClass}
              value={password} name="new_password" autoComplete="new-password"
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              disabled={busy}
              required
            />
          </label>

          <label className="grid gap-2">
            Xác nhận mật khẩu mới
            <input
              type={show ? "text" : "password"}
              className={inputClass}
              value={confirm} name="confirm_password" autoComplete="new-password"
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              disabled={busy}
              required
            />
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={show} name="show_password"
              onChange={(e) => setShow(e.target.checked)}
            />
            Hiển thị mật khẩu
          </label>

          {error && (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="rounded-lg border-0 bg-sky-600 p-3 text-white disabled:opacity-50"
          >
            {busy ? "Đang xử lý..." : "Đổi mật khẩu"}
          </button>
        </form>
      </section>
    </main>
  );
}

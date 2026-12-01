import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { UserRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import useAuth from "@/hooks/useAuth";
import userService from "@/services/userService";
import {
  formatDate,
  getErrorMessage,
} from "@/utils/formatters";

const inputClass =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-4 py-3";

function ProfileForm({ user, restoreSession }) {
  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting.current) return;

    const name = fullName.trim();

    if (name.length < 2 || name.length > 150) {
      setError("Họ tên phải có từ 2 đến 150 ký tự.");
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await userService.updateMe({
        full_name: name,
        phone: phone.trim() || null,
      });

      toast.success("Đã lưu thông tin cá nhân.");
      await restoreSession();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">
        Hồ sơ cá nhân
      </h1>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <aside className="rounded-xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sky-100 text-sky-600">
            <UserRound size={40} />
          </div>

          <h2 className="mt-4 text-xl">{user.full_name}</h2>

          <p className="break-all text-slate-600">
            {user.email}
          </p>

          <p className="text-sky-700">Khách hàng</p>

          <p className="text-sm text-slate-500">
            Ngày tham gia: {formatDate(user.created_at)}
          </p>

          <Link
            to="/profile/change-password"
            className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-slate-100 p-3 text-slate-700 no-underline"
          >
            <ShieldCheck size={18} />
            Đổi mật khẩu
          </Link>

          <Link
            to="/my-reviews"
            className="mt-3 block rounded-lg bg-slate-100 p-3 text-slate-700 no-underline"
          >
            Đánh giá của tôi
          </Link>
        </aside>

        <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
          <h2 className="mb-5 text-xl font-bold">
            Thông tin tài khoản
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-5">
            <label className="grid gap-2">
              Họ và tên
              <input
                className={inputClass}
                value={fullName} name="full_name" autoComplete="name"
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                minLength={2}
                maxLength={150}
                disabled={busy}
                required
              />
            </label>

            <label className="grid gap-2">
              Email
              <input
                className={`${inputClass} bg-slate-100`}
                value={user.email} name="email" autoComplete="email"
                readOnly
              />
            </label>

            <label className="grid gap-2">
              Số điện thoại
              <input
                type="tel"
                className={inputClass}
                value={phone} name="phone" autoComplete="tel"
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                maxLength={20}
                disabled={busy}
              />
            </label>

            <label className="grid gap-2">
              Trạng thái tài khoản
              <input
                className={`${inputClass} bg-slate-100`}
                name="account_status" value={
                  user.status === "active"
                    ? "Đang hoạt động"
                    : user.status
                }
                readOnly
              />
            </label>

            {error && (
              <p role="alert" className="text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="rounded-lg border-0 bg-sky-600 px-6 py-3 font-medium text-white disabled:opacity-50"
            >
              {busy ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function Profile() {
  const { user, restoreSession } = useAuth();

  if (!user) return null;

  return (
    <ProfileForm
      key={JSON.stringify([user.id, user.full_name, user.phone])}
      user={user}
      restoreSession={restoreSession}
    />
  );
}

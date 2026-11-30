import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import useAuth from "@/hooks/useAuth";

function Forbidden() {
  const { isAdmin } = useAuth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6 text-center">
      <ShieldAlert size={72} className="text-red-500" />

      <h1 className="mt-5 text-6xl font-bold text-slate-800">
        403
      </h1>

      <h2 className="mt-4 text-2xl font-semibold">
        Không có quyền truy cập
      </h2>

      <p className="mt-3 text-slate-600">
        Tài khoản của bạn không có quyền sử dụng chức năng này.
      </p>

      <Link
        to={isAdmin ? "/admin" : "/"}
        className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white"
      >
        Quay lại trang chính
      </Link>
    </main>
  );
}

export default Forbidden;

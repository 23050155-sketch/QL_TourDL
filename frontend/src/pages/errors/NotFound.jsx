import { Link } from "react-router-dom";
import { House, MapPinOff } from "lucide-react";

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-sm">
        <MapPinOff
          size={64}
          className="mx-auto text-blue-600"
        />

        <h1 className="mt-5 text-6xl font-bold text-blue-600">
          404
        </h1>

        <h2 className="mt-4 text-xl font-semibold text-slate-800">
          Không tìm thấy trang
        </h2>

        <p className="mt-3 text-slate-500">
          Trang bạn đang tìm kiếm không tồn tại hoặc
          đã được di chuyển.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          <House size={18} />
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
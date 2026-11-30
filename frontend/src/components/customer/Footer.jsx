import { Link } from "react-router-dom";
import { Plane, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl text-white">
            <Plane className="text-sky-400" /> VietTour
          </h2>
          <p>Khám phá vẻ đẹp Việt Nam qua những hành trình đáng nhớ.</p>
        </div>

        <div className="flex flex-col items-start gap-3">
          <h3 className="text-white">Liên kết nhanh</h3>
          <Link className="text-slate-300 no-underline" to="/">Trang chủ</Link>
          <Link className="text-slate-300 no-underline" to="/tours">Danh sách tour</Link>
          <Link className="text-slate-300 no-underline" to="/login">Đăng nhập</Link>
        </div>

        <div>
          <h3 className="text-white">Thông tin dự án</h3>
          <p className="flex items-center gap-2">
            <MapPin size={18} /> Việt Nam
          </p>
          <p>HTTT16 - Hệ thống quản lý tour du lịch nội địa.</p>
        </div>
      </div>

      <div className="bg-slate-950 px-4 py-5 text-center text-sm">
        © {new Date().getFullYear()} VietTour - Dự án học tập.
      </div>
    </footer>
  );
}

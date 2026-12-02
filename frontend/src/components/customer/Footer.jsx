import { Link } from "react-router-dom";
import {
  Plane,
  MapPin,
  ChevronRight,
  ArrowUp,
  Code2,
  GraduationCap,
  Globe,
  Banknote,
  Landmark,
  CreditCard,
  Map,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";

const exploreLinks = [
  { label: "Trang chủ", to: "/" },
  { label: "Danh sách tour", to: "/tours" },
  { label: "Tìm kiếm chuyến đi", to: "/tours" },
  { label: "Giới thiệu VietTour", to: "/support#about" },
];

const supportLinks = [
  { label: "Hướng dẫn đặt tour", to: "/support#booking" },
  { label: "Hướng dẫn thanh toán", to: "/support#payment" },
  { label: "Thông tin hủy tour", to: "/support#cancel" },
  { label: "Bảo mật tài khoản", to: "/support#security" },
  { label: "Câu hỏi thường gặp", to: "/support#faq" },
];

const payments = [
  { label: "Tiền mặt", icon: Banknote },
  { label: "Chuyển khoản", icon: Landmark },
  { label: "Online", icon: CreditCard },
];

const features = [
  { label: "Khám phá Việt Nam", icon: Map },
  { label: "Đặt tour thuận tiện", icon: CalendarCheck },
  { label: "Quản lý tài khoản", icon: ShieldCheck },
];

function FooterLinks({ title, links }) {
  return (
    <div>
      <h3 className="mb-5 text-base font-semibold text-white">
        {title}
      </h3>

      <ul className="space-y-3">
        {links.map(({ label, to }) => (
          <li key={label}>
            <Link
              to={to}
              className="group inline-flex items-center gap-2 text-sm text-slate-300 no-underline transition-colors hover:text-sky-400"
            >
              <ChevronRight
                size={14}
                className="text-sky-400 transition-transform group-hover:translate-x-1"
              />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">

      <div className="mx-auto max-w-7xl px-6 py-14">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-2 text-2xl font-bold text-white no-underline"
            >
              <Plane size={30} className="text-sky-400" />
              VietTour
            </Link>

            <p className="mb-3 text-sm font-medium text-sky-400">
              Hành trình của bạn, trải nghiệm của chúng tôi.
            </p>

            <p className="text-sm leading-7 text-slate-400">
              Khám phá những vùng đất tuyệt đẹp, văn hóa đặc sắc
              và những trải nghiệm đáng nhớ trên khắp Việt Nam.
              VietTour giúp bạn tìm kiếm và quản lý chuyến đi
              một cách thuận tiện.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm">
              <MapPin size={18} className="text-sky-400" />
              Du lịch nội địa Việt Nam
            </div>
          </div>

          {/* Explore */}
          <FooterLinks
            title="Khám phá VietTour"
            links={exploreLinks}
          />

          {/* Support */}
          <FooterLinks
            title="Hỗ trợ khách hàng"
            links={supportLinks}
          />

          {/* Project information */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Thông tin dự án
            </h3>

            <div className="space-y-4 text-sm">

              <div className="flex items-start gap-3">
                <GraduationCap
                  size={20}
                  className="shrink-0 text-sky-400"
                />
                <div>
                  <p className="font-medium text-white">
                    Đồ án HTTT16
                  </p>
                  <p className="mt-1 text-slate-400">
                    Dự án học tập và phát triển phần mềm
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe
                  size={20}
                  className="shrink-0 text-sky-400"
                />
                <span>
                  Hệ thống quản lý tour du lịch nội địa
                </span>
              </div>

              <a
                href="https://github.com/23050155-sketch/QL_TourDL"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-slate-300 no-underline transition-colors hover:text-sky-400"
              >
                <Code2 size={20} className="text-sky-400" />
                Mã nguồn dự án
              </a>

            </div>

            <h4 className="mb-3 mt-7 text-sm font-semibold text-white">
              Phương thức thanh toán
            </h4>

            <div className="flex flex-wrap gap-2">
              {payments.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="flex min-w-16 flex-col items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3"
                >
                  <Icon size={22} className="text-sky-400" />
                  <span className="text-xs">{label}</span>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Thanh toán trong phạm vi dự án demo.
            </p>

          </div>

        </div>

        {/* Features */}
        <div className="mt-12 grid gap-5 border-t border-slate-700 pt-8 sm:grid-cols-3">
          {features.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center justify-center gap-3"
            >
              <div className="rounded-full bg-sky-500/10 p-3">
                <Icon size={23} className="text-sky-400" />
              </div>

              <span className="text-sm font-medium text-slate-200">
                {label}
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800 bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-6 text-center sm:flex-row sm:text-left">

          <div>
            <p className="text-sm text-slate-300">
              © {new Date().getFullYear()} VietTour. All rights reserved.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              HTTT16 - Hệ thống quản lý tour du lịch nội địa.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
              ).matches;

              window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "instant" : "smooth",
              });
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition-colors hover:border-sky-400 hover:text-sky-400"
          >
            <ArrowUp size={17} />
            Về đầu trang
          </button>

        </div>
      </div>

    </footer>
  );
}
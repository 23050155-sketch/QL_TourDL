import {
  Menu,
  UserRound,
  ShieldCheck
} from "lucide-react";

function AdminHeader({ onToggleSidebar }) {
  return (
    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Mở hoặc đóng menu"
          className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div className="flex items-center gap-2">
          <ShieldCheck size={23} className="text-blue-600" />

          <span className="font-semibold text-slate-800">
            Hệ thống quản trị
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
          <UserRound size={21} />
        </div>

        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-slate-800">
            Administrator
          </p>

          <p className="text-xs text-slate-500">
            Quản trị viên
          </p>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;

import { useState } from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function toggleSidebar() {
    setSidebarOpen((previous) => !previous);
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="flex min-h-dvh min-w-0 bg-slate-100">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <AdminSidebar onNavigate={closeSidebar} />
      </div>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col lg:ml-64">
        <AdminHeader
          onToggleSidebar={toggleSidebar}
        />

        <main className="min-w-0 flex-1 p-3 sm:p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
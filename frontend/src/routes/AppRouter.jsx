import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import CustomerLayout from "@/layouts/CustomerLayout";
import AuthLayout from "@/layouts/AuthLayout";
import AdminLayout from "@/layouts/AdminLayout";

import Home from "@/pages/customer/home/Home";
import Tours from "@/pages/customer/tours/Tours";

import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";

import Dashboard from "@/pages/admin/dashboard/Dashboard";
import NotFound from "@/pages/errors/NotFound";

function ComingSoon({ title }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-800">
        {title}
      </h1>

      <p className="mt-3 text-slate-500">
        Module đang được phát triển.
      </p>
    </section>
  );
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer */}
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />

          <Route
            path="tours"
            element={<Tours />}
          />
        </Route>

        {/* Authentication */}
        <Route element={<AuthLayout />}>
          <Route
            path="login"
            element={<Login />}
          />

          <Route
            path="register"
            element={<Register />}
          />
        </Route>

        {/* Administration */}
        <Route
          path="admin"
          element={<AdminLayout />}
        >
          <Route index element={<Dashboard />} />

          <Route
            path="tours"
            element={<ComingSoon title="Quản lý tour" />}
          />

          <Route
            path="destinations"
            element={<ComingSoon title="Quản lý điểm đến" />}
          />

          <Route
            path="schedules"
            element={<ComingSoon title="Lịch khởi hành" />}
          />

          <Route
            path="guides"
            element={<ComingSoon title="Hướng dẫn viên" />}
          />

          <Route
            path="bookings"
            element={<ComingSoon title="Quản lý đặt tour" />}
          />

          <Route
            path="payments"
            element={<ComingSoon title="Quản lý thanh toán" />}
          />

          <Route
            path="reviews"
            element={<ComingSoon title="Quản lý đánh giá" />}
          />

          <Route
            path="customers"
            element={<ComingSoon title="Quản lý khách hàng" />}
          />
        </Route>

        {/* Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
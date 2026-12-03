import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import CustomerLayout from "@/layouts/CustomerLayout";
import AuthLayout from "@/layouts/AuthLayout";


import ProtectedRoute from "@/routes/ProtectedRoute";
import GuestRoute from "@/routes/GuestRoute";






















const BookingCreate = lazy(() => import("@/pages/customer/bookings/BookingCreate"));
const MyBookings = lazy(() => import("@/pages/customer/bookings/MyBookings"));
const BookingDetail = lazy(() => import("@/pages/customer/bookings/BookingDetail"));
const PaymentCreate = lazy(() => import("@/pages/customer/payments/PaymentCreate"));
const MyPayments = lazy(() => import("@/pages/customer/payments/MyPayments"));
const Profile = lazy(() => import("@/pages/customer/profile/Profile"));
const ChangePassword = lazy(() => import("@/pages/customer/profile/ChangePassword"));
const MyReviews = lazy(() => import("@/pages/customer/reviews/MyReviews"));
const ReviewForm = lazy(() => import("@/pages/customer/reviews/ReviewForm"));
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));
const Home = lazy(() => import("@/pages/customer/home/Home"));
const Support = lazy(() => import("@/pages/customer/support/Support"));
const Tours = lazy(() => import("@/pages/customer/tours/Tours"));
const TourDetail = lazy(() => import("@/pages/customer/tours/TourDetail"));
const Login = lazy(() => import("@/pages/auth/Login"));
const Register = lazy(() => import("@/pages/auth/Register"));
const Dashboard = lazy(() => import("@/pages/admin/dashboard/Dashboard"));
const TourManagement = lazy(() => import("@/pages/admin/tours/TourManagement"));
const TourContentManagement = lazy(() => import("@/pages/admin/tours/TourContentManagement"));
const DestinationManagement = lazy(() => import("@/pages/admin/destinations/DestinationManagement"));
const ScheduleManagement = lazy(() => import("@/pages/admin/schedules/ScheduleManagement"));
const GuideManagement = lazy(() => import("@/pages/admin/guides/GuideManagement"));
const BookingManagement = lazy(() => import("@/pages/admin/bookings/BookingManagement"));
const PaymentManagement = lazy(() => import("@/pages/admin/payments/PaymentManagement"));
const ReviewManagement = lazy(() => import("@/pages/admin/reviews/ReviewManagement"));
const CustomerManagement = lazy(() => import("@/pages/admin/customers/CustomerManagement"));
const NotFound = lazy(() => import("@/pages/errors/NotFound"));
const Forbidden = lazy(() => import("@/pages/errors/Forbidden"));

function RouteLoading() {
  return (
    <div
      className="flex min-h-[40vh] items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"
          aria-hidden="true"
        />
        <p className="text-sm text-slate-500">
          {"\u0110ang t\u1EA3i trang..."}
        </p>
      </div>
    </div>
  );
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoading />}>
      <Routes>

        {/* Public Customer Routes */}
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="tours" element={<Tours />} />
          <Route path="support" element={<Support />} />
          <Route path="tours/:tourId" element={<TourDetail />} />
        </Route>

                <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route element={<CustomerLayout />}>
            <Route path="booking/create/:scheduleId" element={<BookingCreate />} />
            <Route path="my-bookings" element={<MyBookings />} />
            <Route path="my-bookings/:bookingId" element={<BookingDetail />} />
            <Route path="payments/create/:bookingId" element={<PaymentCreate />} />
            <Route path="my-payments" element={<MyPayments />} />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/change-password" element={<ChangePassword />} />
            <Route path="my-reviews" element={<MyReviews />} />
            <Route path="reviews/create/:bookingId" element={<ReviewForm />} />
            <Route path="reviews/edit/:reviewId" element={<ReviewForm />} />
          </Route>
        </Route>
{/* Guest Routes */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>
        </Route>

        {/* Protected Administration Routes */}
        <Route
          element={<ProtectedRoute allowedRoles={["admin"]} />}
        >
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />

            <Route
              path="tours"
              element={<TourManagement />}
            />

            <Route
              path="tours/:tourId/content"
              element={<TourContentManagement />}
            />

            <Route
              path="destinations"
              element={<DestinationManagement />}
            />

            <Route
              path="schedules"
              element={<ScheduleManagement />}
            />

            <Route
              path="guides"
              element={<GuideManagement />}
            />

            <Route
              path="bookings"
              element={<BookingManagement />}
            />

            <Route
              path="payments"
              element={<PaymentManagement />}
            />

            <Route
              path="reviews"
              element={<ReviewManagement />}
            />

            <Route
              path="customers"
              element={<CustomerManagement />}
            />
          </Route>
        </Route>

        {/* Error Routes */}
        <Route path="403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />

      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default AppRouter;

import BookingCreate from "@/pages/customer/bookings/BookingCreate";
import MyBookings from "@/pages/customer/bookings/MyBookings";
import BookingDetail from "@/pages/customer/bookings/BookingDetail";
import PaymentCreate from "@/pages/customer/payments/PaymentCreate";
import MyPayments from "@/pages/customer/payments/MyPayments";
import Profile from "@/pages/customer/profile/Profile";
import ChangePassword from "@/pages/customer/profile/ChangePassword";
import MyReviews from "@/pages/customer/reviews/MyReviews";
import ReviewForm from "@/pages/customer/reviews/ReviewForm";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import CustomerLayout from "@/layouts/CustomerLayout";
import AuthLayout from "@/layouts/AuthLayout";
import AdminLayout from "@/layouts/AdminLayout";

import ProtectedRoute from "@/routes/ProtectedRoute";
import GuestRoute from "@/routes/GuestRoute";

import Home from "@/pages/customer/home/Home";
import Tours from "@/pages/customer/tours/Tours";
import TourDetail from "@/pages/customer/tours/TourDetail";

import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";

import Dashboard from "@/pages/admin/dashboard/Dashboard";
import TourManagement from "@/pages/admin/tours/TourManagement";
import DestinationManagement from "@/pages/admin/destinations/DestinationManagement";
import ScheduleManagement from "@/pages/admin/schedules/ScheduleManagement";
import GuideManagement from "@/pages/admin/guides/GuideManagement";

import BookingManagement from "@/pages/admin/bookings/BookingManagement";
import PaymentManagement from "@/pages/admin/payments/PaymentManagement";
import ReviewManagement from "@/pages/admin/reviews/ReviewManagement";
import CustomerManagement from "@/pages/admin/customers/CustomerManagement";
import NotFound from "@/pages/errors/NotFound";
import Forbidden from "@/pages/errors/Forbidden";


function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Customer Routes */}
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="tours" element={<Tours />} />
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
    </BrowserRouter>
  );
}

export default AppRouter;

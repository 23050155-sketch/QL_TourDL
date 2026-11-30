import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import useAuth from "@/hooks/useAuth";

function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();

  const {
    user,
    loading,
    sessionError,
    restoreSession,
  } = useAuth();

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-600">
        Đang xác minh phiên đăng nhập...
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600">{sessionError}</p>

        <button
          type="button"
          onClick={restoreSession}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;

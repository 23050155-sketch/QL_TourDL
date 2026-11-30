import { Navigate, Outlet } from "react-router-dom";
import useAuth from "@/hooks/useAuth";

function GuestRoute() {
  const {
    user,
    loading,
    sessionError,
    restoreSession,
  } = useAuth();

  if (loading) {
    return (
      <div className="p-8 text-center">
        Đang xác minh phiên đăng nhập...
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="p-8 text-center">
        <p>{sessionError}</p>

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

  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default GuestRoute;

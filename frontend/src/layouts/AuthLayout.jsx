import { Outlet } from "react-router-dom";
import Header from "@/components/customer/Header";

function AuthLayout() {
  return (
    <div className="min-h-dvh min-w-0 bg-slate-50">
      <Header />
      <Outlet />
    </div>
  );
}

export default AuthLayout;
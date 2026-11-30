import { Outlet } from "react-router-dom";
import Header from "@/components/customer/Header";

function AuthLayout() {
  return (
    <div className="min-h-screen">
      <Header />
      <Outlet />
    </div>
  );
}

export default AuthLayout;
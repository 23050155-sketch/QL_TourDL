import { Outlet } from "react-router-dom";
import Header from "@/components/customer/Header";
import Footer from "@/components/customer/Footer";

export default function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

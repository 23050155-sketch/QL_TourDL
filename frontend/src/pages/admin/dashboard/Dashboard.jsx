import {
  Map,
  ClipboardList,
  Users,
  CreditCard
} from "lucide-react";

const cards = [
  {
    label: "Tổng số tour",
    icon: Map,
    color: "bg-blue-100 text-blue-600"
  },
  {
    label: "Đơn đặt tour",
    icon: ClipboardList,
    color: "bg-green-100 text-green-600"
  },
  {
    label: "Khách hàng",
    icon: Users,
    color: "bg-purple-100 text-purple-600"
  },
  {
    label: "Doanh thu",
    icon: CreditCard,
    color: "bg-orange-100 text-orange-600"
  }
];

function Dashboard() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Tổng quan hệ thống
        </h1>

        <p className="mt-1 text-slate-500">
          Quản lý hoạt động kinh doanh du lịch VietTour.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, icon: Icon, color }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {label}
              </p>

              <div className={`rounded-lg p-3 ${color}`}>
                <Icon size={22} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-slate-800">
              —
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Chưa kết nối dữ liệu thống kê
            </p>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">
          Thống kê hoạt động
        </h2>

        <p className="mt-3 text-slate-500">
          Biểu đồ và dữ liệu thống kê sẽ được tích hợp
          trong module Dashboard.
        </p>
      </div>
    </section>
  );
}

export default Dashboard;
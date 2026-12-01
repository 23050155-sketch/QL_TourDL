import { useCallback, useState } from "react";
import {
  Map, ClipboardList, Users, CreditCard,
  MapPin, Star, UserRound, RefreshCw
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend
} from "recharts";

import dashboardService from "@/services/dashboardService";
import useAsyncData from "@/hooks/useAsyncData";

import PageHeader from "@/components/admin/PageHeader";
import StatCard from "@/components/admin/StatCard";
import DataTable from "@/components/admin/DataTable";
import StatusBadge from "@/components/admin/StatusBadge";
import { getStatusLabel } from "@/utils/statusUtils";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorState from "@/components/common/ErrorState";
import EmptyState from "@/components/common/EmptyState";

import {
  formatCurrency, formatNumber, formatDate, getErrorMessage
} from "@/utils/formatters";

const COLORS = [
  "#f59e0b", "#f97316", "#2563eb",
  "#16a34a", "#dc2626", "#94a3b8"
];

const bookingColumns = [
  { key: "booking_id", label: "Mã đơn" },
  { key: "customer_name", label: "Khách hàng" },
  { key: "tour_title", label: "Tour du lịch" },
  { key: "number_of_people", label: "Số khách" },
  {
    key: "total_amount", label: "Tổng tiền",
    render: (row) => formatCurrency(row.total_amount)
  },
  {
    key: "status", label: "Trạng thái",
    render: (row) => <StatusBadge status={row.status} />
  },
  {
    key: "created_at", label: "Ngày đặt",
    render: (row) => formatDate(row.created_at)
  }
];

const tourColumns = [
  { key: "tour_id", label: "Mã tour" },
  { key: "title", label: "Tên tour" },
  { key: "total_bookings", label: "Lượt đặt" },
  { key: "total_customers", label: "Số khách" }
];

const panelClass = "min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

export default function Dashboard() {
  const [year, setYear] = useState(new Date().getFullYear());

  const loader = useCallback(async () => {
    const [overview, status, revenue, tours, bookings] = await Promise.all([
      dashboardService.getOverview(),
      dashboardService.getBookingStatus(),
      dashboardService.getMonthlyRevenue({ year }),
      dashboardService.getTopTours({ limit: 5 }),
      dashboardService.getRecentBookings({ limit: 10 })
    ]);

    return {
      overview: overview.data,
      status: status.data,
      revenue: revenue.data,
      tours: tours.data,
      bookings: bookings.data,
    };
  }, [year]);

  const { data, loading, error, reload } = useAsyncData(loader);

  const overview = data?.overview;

  const revenueData = (data?.revenue ?? []).map((item) => ({
    month: `T${item.month}`,
    revenue: Number(item.revenue),
    payments: item.total_payments,
  }));

  const statusData = Object.entries(data?.status ?? {}).map(([key, value], index) => ({
    name: getStatusLabel(key),
    value: Number(value),
    color: COLORS[index % COLORS.length],
  })).filter((item) => item.value > 0);

  const cards = overview ? [
    {
      label: "Tổng số tour", value: formatNumber(overview.total_tours),
      icon: Map, description: `${overview.active_tours} tour đang hoạt động`
    },
    {
      label: "Đơn đặt tour", value: formatNumber(overview.total_bookings),
      icon: ClipboardList, color: "bg-green-100 text-green-600",
      description: `${overview.pending_bookings} đơn chờ xử lý`
    },
    {
      label: "Khách hàng", value: formatNumber(overview.total_customers),
      icon: Users, color: "bg-purple-100 text-purple-600"
    },
    {
      label: "Tổng doanh thu", value: formatCurrency(overview.total_revenue),
      icon: CreditCard, color: "bg-orange-100 text-orange-600"
    },
    {
      label: "Điểm đến", value: formatNumber(overview.total_destinations),
      icon: MapPin, color: "bg-cyan-100 text-cyan-600"
    },
    {
      label: "Hướng dẫn viên", value: formatNumber(overview.total_guides),
      icon: UserRound, color: "bg-indigo-100 text-indigo-600"
    },
    {
      label: "Đơn hoàn thành", value: formatNumber(overview.completed_bookings),
      icon: ClipboardList, color: "bg-emerald-100 text-emerald-600"
    },
    {
      label: "Đánh giá trung bình", value: `${formatNumber(overview.average_rating)}/5`,
      icon: Star, color: "bg-amber-100 text-amber-600",
      description: `${overview.total_reviews} lượt đánh giá`
    }
  ] : [];

  return (
    <section className="space-y-6">
      <PageHeader
        title="Tổng quan hệ thống"
        description="Thống kê hoạt động kinh doanh du lịch VietTour."
        actions={
          <button type="button" onClick={reload} disabled={loading}
            className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-blue-600 px-4 py-3 text-sm text-white disabled:opacity-50">
            <RefreshCw size={17} /> Làm mới
          </button>
        }
      />

      {loading ? <LoadingSpinner /> : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => <StatCard key={card.label} {...card} />)}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <article className={panelClass}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0 text-lg font-semibold">Doanh thu theo tháng</h2>
                <select aria-label="Năm thống kê" value={year} name="year"
                  onChange={(event) => setYear(Number(event.target.value))}
                  className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-2">
                  {Array.from({ length: 5 }, (_, index) => new Date().getFullYear() - index)
                    .map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>

              {revenueData.length ? (
                <div className="h-80 min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `${value / 1000000}tr`} />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Bar name="Doanh thu" dataKey="revenue" fill="#2563eb" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyState message="Chưa có dữ liệu doanh thu trong năm." />}
            </article>

            <article className={panelClass}>
              <h2 className="mb-5 mt-0 text-lg font-semibold">Trạng thái đặt tour</h2>
              {statusData.length ? (
                <div className="h-80 min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name"
                        innerRadius="45%" outerRadius="75%">
                        {statusData.map((item) => <Cell key={item.name} fill={item.color} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyState message="Chưa có đơn đặt tour." />}
            </article>
          </div>

          <article className={panelClass}>
            <h2 className="mb-4 mt-0 text-lg font-semibold">Tour nổi bật</h2>
            <DataTable columns={tourColumns} rows={data.tours} rowKey="tour_id" />
          </article>

          <article className={panelClass}>
            <h2 className="mb-4 mt-0 text-lg font-semibold">Đơn đặt tour gần đây</h2>
            <DataTable columns={bookingColumns} rows={data.bookings} rowKey="booking_id" />
          </article>
        </>
      )}
    </section>
  );
}

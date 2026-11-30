import ManagementPage from "@/components/admin/ManagementPage";
import StatusBadge from "@/components/admin/StatusBadge";
import api from "@/services/api";
import { formatCurrency, formatDate } from "@/utils/formatters";

const list = () => api.get("/bookings/admin/all");

const columns = [
  { key: "id", label: "Mã đơn" },
  { key: "user_id", label: "Mã khách hàng" },
  { key: "schedule_id", label: "Mã lịch" },
  { key: "number_of_people", label: "Số khách" },
  {
    key: "total_amount",
    label: "Tổng tiền",
    render: row => formatCurrency(row.total_amount),
  },
  {
    key: "created_at",
    label: "Ngày đặt",
    render: row => formatDate(row.created_at),
  },
  {
    key: "status",
    label: "Trạng thái",
    render: row => <StatusBadge status={row.status} />,
  },
];

const actions = [
  {
    label: "Chi tiết",
    detail: row => api.get(`/bookings/admin/${row.id}`),
    renderDetail: data => (
      <div className="space-y-3">
        <p>Mã đơn: #{data.id}</p>
        <p>Mã khách hàng: {data.user_id}</p>
        <p>Mã lịch: {data.schedule_id}</p>
        <p>Đơn giá: {formatCurrency(data.unit_price)}</p>
        <p>Tổng tiền: {formatCurrency(data.total_amount)}</p>
        <StatusBadge status={data.status} />
        <h3 className="font-bold">Danh sách hành khách</h3>

        {data.passengers.map(passenger => (
          <div key={passenger.id} className="rounded-lg bg-slate-100 p-3">
            <p>{passenger.full_name}</p>
            <p>Ngày sinh: {formatDate(passenger.date_of_birth)}</p>
            <p>Điện thoại: {passenger.phone ?? "—"}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    label: "Duyệt đơn",
    when: row => row.status === "pending",
    run: row => api.patch(`/bookings/admin/${row.id}/approve`),
  },
  {
    label: "Từ chối",
    when: row => row.status === "pending",
    run: row => api.patch(`/bookings/admin/${row.id}/reject`),
  },
  {
    label: "Hoàn thành",
    when: row => row.status === "paid",
    run: row => api.patch(`/bookings/admin/${row.id}/complete`),
  },
];

export default function BookingManagement() {
  return (
    <ManagementPage
      title="Quản lý đặt tour"
      description="Theo dõi và xử lý các đơn đặt tour."
      list={list}
      columns={columns}
      actions={actions}
      searchKeys={["id", "user_id", "schedule_id"]}
      statuses={[
        "pending", "awaiting_payment", "paid",
        "completed", "cancelled", "rejected"
      ]}
    />
  );
}

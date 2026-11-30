import ManagementPage from "@/components/admin/ManagementPage";
import StatusBadge from "@/components/admin/StatusBadge";
import userService from "@/services/userService";
import { formatDate } from "@/utils/formatters";

const columns = [
  { key: "id", label: "Mã khách hàng" },
  { key: "full_name", label: "Họ tên" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Điện thoại" },
  {
    key: "created_at",
    label: "Ngày đăng ký",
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
    detail: row => userService.getCustomerDetail(row.id),
    renderDetail: data => (
      <div className="space-y-3">
        <p>Mã khách hàng: #{data.id}</p>
        <p>Họ tên: {data.full_name}</p>
        <p>Email: {data.email}</p>
        <p>Điện thoại: {data.phone ?? "—"}</p>
        <p>Ngày đăng ký: {formatDate(data.created_at)}</p>
        <StatusBadge status={data.status} />
      </div>
    ),
  },
  {
    label: "Khóa tài khoản",
    when: row => row.status === "active",
    run: row => userService.updateCustomerStatus(row.id, {
      status: "inactive",
    }),
  },
  {
    label: "Mở khóa",
    when: row => row.status === "inactive",
    run: row => userService.updateCustomerStatus(row.id, {
      status: "active",
    }),
  },
];

export default function CustomerManagement() {
  return (
    <ManagementPage
      title="Quản lý khách hàng"
      description="Quản lý thông tin và trạng thái tài khoản khách hàng."
      list={userService.getCustomers}
      columns={columns}
      actions={actions}
      statuses={["active", "inactive"]}
      serverPagination
    />
  );
}

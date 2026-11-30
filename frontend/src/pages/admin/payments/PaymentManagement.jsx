import ManagementPage from "@/components/admin/ManagementPage";
import StatusBadge from "@/components/admin/StatusBadge";
import api from "@/services/api";
import { formatCurrency, formatDate } from "@/utils/formatters";

const list = () => api.get("/payments/admin/all");

const methods = {
  cash: "Tiền mặt",
  bank_transfer: "Chuyển khoản",
  online: "Trực tuyến",
};

const columns = [
  { key: "id", label: "Mã thanh toán" },
  { key: "booking_id", label: "Mã đơn" },
  {
    key: "amount",
    label: "Số tiền",
    render: row => formatCurrency(row.amount),
  },
  {
    key: "payment_method",
    label: "Phương thức",
    render: row => methods[row.payment_method] ?? row.payment_method,
  },
  { key: "transaction_code", label: "Mã giao dịch" },
  {
    key: "paid_at",
    label: "Ngày thanh toán",
    render: row => formatDate(row.paid_at),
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
    detail: async row => ({ data: row }),
    renderDetail: data => (
      <div className="space-y-3">
        <p>Mã thanh toán: #{data.id}</p>
        <p>Mã đơn: #{data.booking_id}</p>
        <p>Số tiền: {formatCurrency(data.amount)}</p>
        <p>Phương thức: {methods[data.payment_method]}</p>
        <p>Mã giao dịch: {data.transaction_code ?? "—"}</p>
        <p>Ngày tạo: {formatDate(data.created_at)}</p>
        <p>Ngày thanh toán: {formatDate(data.paid_at)}</p>
        <StatusBadge status={data.status} />
      </div>
    ),
  },
  {
    label: "Xác nhận đã nhận tiền",
    when: row => row.status === "pending",
    inputLabel: "Mã giao dịch (không bắt buộc)",
    run: (row, value) =>
      api.patch(`/payments/admin/${row.id}/confirm`, {
        transaction_code: value || null,
      }),
  },
];

export default function PaymentManagement() {
  return (
    <ManagementPage
      title="Quản lý thanh toán"
      description="Theo dõi và xác nhận các khoản thanh toán."
      list={list}
      columns={columns}
      actions={actions}
      searchKeys={["id", "booking_id", "transaction_code", "payment_method"]}
      statuses={["pending", "success", "failed"]}
    />
  );
}

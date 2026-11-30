import ManagementPage from "@/components/admin/ManagementPage";
import api from "@/services/api";
import { formatDate } from "@/utils/formatters";

const list = () => api.get("/reviews/admin");

const columns = [
  { key: "id", label: "Mã đánh giá" },
  { key: "user_id", label: "Mã khách hàng" },
  { key: "tour_id", label: "Mã tour" },
  {
    key: "rating",
    label: "Điểm đánh giá",
    render: row => (
      <span className="whitespace-nowrap font-medium text-amber-600">
        {"★".repeat(row.rating)} ({row.rating}/5)
      </span>
    ),
  },
  {
    key: "comment",
    label: "Nội dung",
    render: row => (
      <p className="max-w-xs break-words">
        {row.comment?.length > 100
          ? `${row.comment.slice(0, 100)}...`
          : row.comment || "—"}
      </p>
    ),
  },
  {
    key: "created_at",
    label: "Ngày đánh giá",
    render: row => formatDate(row.created_at),
  },
];

const actions = [
  {
    label: "Chi tiết",
    detail: async row => ({ data: row }),
    renderDetail: data => (
      <div className="space-y-3">
        <p>Mã đánh giá: #{data.id}</p>
        <p>Mã khách hàng: {data.user_id}</p>
        <p>Mã tour: {data.tour_id}</p>
        <p>Điểm: {data.rating}/5</p>
        <p className="whitespace-pre-wrap break-words">
          {data.comment || "Không có nhận xét"}
        </p>
      </div>
    ),
  },
  {
    label: "Xóa đánh giá",
    run: row => api.delete(`/reviews/${row.id}`),
  },
];

export default function ReviewManagement() {
  return (
    <ManagementPage
      title="Quản lý đánh giá"
      description="Theo dõi và quản lý đánh giá của khách hàng."
      list={list}
      columns={columns}
      actions={actions}
      searchKeys={["id", "user_id", "tour_id", "rating", "comment"]}
    />
  );
}

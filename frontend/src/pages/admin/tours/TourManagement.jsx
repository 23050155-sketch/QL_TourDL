import TourDestinations from "./TourDestinations";
import CrudPage from "@/components/admin/CrudPage";
import StatusBadge from "@/components/admin/StatusBadge";
import tourService from "@/services/tourService";
import { formatCurrency } from "@/utils/formatters";
import { Link } from "react-router-dom";
import { ClipboardList } from "lucide-react";


const fields = [
  {
    name: "title", label: "Tên tour",
    required: true, minLength: 3, maxLength: 255
  },
  {
    name: "description", label: "Mô tả",
    type: "textarea", maxLength: 10000
  },
  {
    name: "duration_days", label: "Số ngày",
    type: "number", required: true,
    min: 1, max: 365, defaultValue: 1
  },
  {
    name: "duration_nights", label: "Số đêm",
    type: "number", required: true,
    min: 0, max: 364, defaultValue: 0
  },
  {
    name: "base_price", label: "Giá tour (VNĐ)",
    type: "number", required: true,
    min: 0.01, max: 9999999999.99, step: 0.01
  },
  {
    name: "image_url", label: "Đường dẫn ảnh",
    type: "url", maxLength: 500
  },
  {
    name: "status", label: "Trạng thái",
    type: "select", editOnly: true,
    required: true, defaultValue: "active",
    options: [
      { value: "active", label: "Hoạt động" },
      { value: "inactive", label: "Ngừng hoạt động" }
    ]
  }
];

const columns = [
  { key: "relations", label: "Điểm đến", render: row => <TourDestinations tour={row} /> },
  { key: "id", label: "Mã" },
  { key: "title", label: "Tên tour" },
  {
    key: "duration_days", label: "Thời lượng",
    render: row =>
      `${row.duration_days} ngày ${row.duration_nights} đêm`
  },
  {
    key: "base_price", label: "Giá tour",
    render: row => formatCurrency(row.base_price)
  },
  {
    key: "status", label: "Trạng thái",
    render: row => <StatusBadge status={row.status} />
  }
];

function validate(payload) {
  if (payload.duration_nights >= payload.duration_days) {
    return "Số đêm phải nhỏ hơn số ngày.";
  }
}

export default function TourManagement() {
  return (
    <CrudPage
      title="Quản lý tour"
      description="Quản lý danh sách và thông tin các tour du lịch."
      entityName="tour"
      list={tourService.getAllTours}
      create={tourService.createTour}
      update={tourService.updateTour}
      remove={tourService.deleteTour}
      removeLabel="Ngừng hoạt động"
      fields={fields}
      columns={columns}
      searchKeys={["id", "title", "description"]}
      statuses={["active", "inactive"]}
      validate={validate}
      extraActions={row => (
        <Link
          to={`/admin/tours/${row.id}/content`}
          title="Quản lý nội dung tour"
          aria-label={`Quản lý nội dung tour ${row.id}`}
          className="inline-flex items-center justify-center rounded-lg bg-green-100 p-2 text-green-700 transition-colors hover:bg-green-200"
        >
          <ClipboardList size={16} />
        </Link>
      )}
    />
  );
}

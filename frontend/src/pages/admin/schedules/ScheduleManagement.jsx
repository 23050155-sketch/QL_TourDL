import GuideAssignments from "./GuideAssignments";
import CrudPage from "@/components/admin/CrudPage";
import StatusBadge from "@/components/admin/StatusBadge";
import scheduleService from "@/services/scheduleService";
import tourService from "@/services/tourService";
import { formatDate } from "@/utils/formatters";

async function loadOptions() {
  const response = await tourService.getAllTours();

  return {
    tours: response.data.map(tour => ({
      value: tour.id,
      label: `${tour.title}${tour.status === "inactive" ? " (Ngừng hoạt động)" : ""}`
    }))
  };
}

const fields = [
  {
    name: "tour_id", label: "Tour du lịch",
    type: "select", required: true,
    numeric: true, optionsKey: "tours"
  },
  {
    name: "departure_date", label: "Ngày khởi hành",
    type: "date", required: true
  },
  {
    name: "return_date", label: "Ngày kết thúc",
    type: "date", required: true
  },
  {
    name: "capacity", label: "Số chỗ tối đa",
    type: "number", required: true,
    min: 1, max: 1000, defaultValue: 20
  },
  {
    name: "status", label: "Trạng thái",
    type: "select", required: true,
    editOnly: true, defaultValue: "open",
    options: [
      { value: "open", label: "Đang mở" },
      { value: "closed", label: "Đã đóng" },
      { value: "cancelled", label: "Đã hủy" }
    ]
  }
];

const columns = [
  { key: "relations", label: "Phân công", render: row => <GuideAssignments schedule={row} /> },
  { key: "id", label: "Mã lịch" },
  {
    key: "tour_id", label: "Tour",
    render: (row, options) =>
      options.tours?.find(tour =>
        tour.value === row.tour_id
      )?.label ?? `#${row.tour_id}`
  },
  {
    key: "departure_date", label: "Khởi hành",
    render: row => formatDate(row.departure_date)
  },
  {
    key: "return_date", label: "Kết thúc",
    render: row => formatDate(row.return_date)
  },
  { key: "capacity", label: "Sức chứa" },
  { key: "booked_slots", label: "Đã đặt" },
  { key: "remaining_slots", label: "Còn lại" },
  {
    key: "status", label: "Trạng thái",
    render: row => <StatusBadge status={row.status} />
  }
];

function validate(payload) {
  if (payload.return_date < payload.departure_date) {
    return "Ngày kết thúc không được trước ngày khởi hành.";
  }
}

export default function ScheduleManagement() {
  return (
    <CrudPage
      title="Lịch khởi hành"
      description="Quản lý lịch trình, sức chứa và số chỗ còn lại."
      entityName="lịch khởi hành"
      list={scheduleService.getAllDepartures}
      create={scheduleService.createDeparture}
      update={scheduleService.updateDeparture}
      remove={scheduleService.cancelDeparture}
      removeLabel="Hủy lịch"
      fields={fields}
      columns={columns}
      searchKeys={["id", "tour_id", "departure_date", "return_date"]}
      statuses={["open", "closed", "cancelled"]}
      loadOptions={loadOptions}
      validate={validate}
    />
  );
}

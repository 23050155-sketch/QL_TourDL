import CrudPage from "@/components/admin/CrudPage";
import destinationService from "@/services/destinationService";

const fields = [
  {
    name: "name", label: "Tên điểm đến",
    required: true, minLength: 2, maxLength: 150
  },
  {
    name: "province", label: "Tỉnh / Thành phố",
    required: true, minLength: 2, maxLength: 150
  },
  {
    name: "description", label: "Mô tả",
    type: "textarea", maxLength: 10000
  },
  {
    name: "image_url", label: "Đường dẫn ảnh",
    type: "url", maxLength: 500
  }
];

const columns = [
  { key: "id", label: "Mã" },
  { key: "name", label: "Điểm đến" },
  { key: "province", label: "Tỉnh / Thành phố" },
  {
    key: "description", label: "Mô tả",
    render: row => (
      <span className="block max-w-xs truncate">
        {row.description || "—"}
      </span>
    )
  }
];

export default function DestinationManagement() {
  return (
    <CrudPage
      title="Quản lý điểm đến"
      description="Quản lý các địa điểm du lịch trong nước."
      entityName="điểm đến"
      list={destinationService.getDestinations}
      create={destinationService.createDestination}
      update={destinationService.updateDestination}
      remove={destinationService.deleteDestination}
      fields={fields}
      columns={columns}
      searchKeys={["id", "name", "province"]}
    />
  );
}

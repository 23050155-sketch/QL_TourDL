import CrudPage from "@/components/admin/CrudPage";
import StatusBadge from "@/components/admin/StatusBadge";
import guideService from "@/services/guideService";

const fields = [
  {
    name: "full_name", label: "Họ và tên",
    required: true, minLength: 2, maxLength: 150
  },
  {
    name: "phone", label: "Số điện thoại",
    type: "tel", maxLength: 20
  },
  {
    name: "email", label: "Email",
    type: "email"
  },
  {
    name: "experience_years", label: "Số năm kinh nghiệm",
    type: "number", min: 0, max: 80, defaultValue: 0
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
  { key: "id", label: "Mã" },
  { key: "full_name", label: "Họ và tên" },
  { key: "phone", label: "Điện thoại" },
  { key: "email", label: "Email" },
  {
    key: "experience_years", label: "Kinh nghiệm",
    render: row =>
      row.experience_years == null
        ? "—"
        : `${row.experience_years} năm`
  },
  {
    key: "status", label: "Trạng thái",
    render: row => <StatusBadge status={row.status} />
  }
];

export default function GuideManagement() {
  return (
    <CrudPage
      title="Hướng dẫn viên"
      description="Quản lý hồ sơ và trạng thái hướng dẫn viên."
      entityName="hướng dẫn viên"
      list={guideService.getAllGuides}
      create={guideService.createGuide}
      update={guideService.updateGuide}
      remove={guideService.deleteGuide}
      removeLabel="Ngừng hoạt động"
      fields={fields}
      columns={columns}
      searchKeys={["id", "full_name", "phone", "email"]}
      statuses={["active", "inactive"]}
    />
  );
}

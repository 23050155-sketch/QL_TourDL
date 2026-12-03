export const MAX_VISIT_ORDER = 2147483647;

// Lọc các điểm đến chưa được liên kết với tour
export function getAvailableDestinations(destinations, items) {
  const linkedIds = new Set(
    items.map((item) => String(item.destination_id))
  );

  return destinations.filter(
    (destination) => !linkedIds.has(String(destination.id))
  );
}

// Kiểm tra dữ liệu biểu mẫu
export function validateTourDestinationForm(
  formData,
  items = [],
  availableDestinations = [],
  editingItem = null
) {
  const errors = {};

  const destinationId = String(
    formData.destination_id ?? ""
  ).trim();

  const rawVisitOrder = String(
    formData.visit_order ?? ""
  ).trim();

  const visitOrder = Number(rawVisitOrder);

  // Kiểm tra điểm đến khi thêm mới
  if (!editingItem) {
    if (!destinationId) {
      errors.destination_id = "Vui lòng chọn điểm đến.";
    } else if (
      items.some(
        (item) =>
          String(item.destination_id) === destinationId
      )
    ) {
      errors.destination_id =
        "Điểm đến đã được liên kết với tour.";
    } else if (
      !availableDestinations.some(
        (destination) =>
          String(destination.id) === destinationId
      )
    ) {
      errors.destination_id =
        "Điểm đến không hợp lệ.";
    }
  }

  // Kiểm tra thứ tự tham quan
  if (!rawVisitOrder) {
    errors.visit_order =
      "Vui lòng nhập thứ tự tham quan.";
  } else if (
    !/^\d+$/.test(rawVisitOrder) ||
    !Number.isInteger(visitOrder) ||
    visitOrder < 1 ||
    visitOrder > MAX_VISIT_ORDER
  ) {
    errors.visit_order =
      `Thứ tự phải là số nguyên từ 1 đến ${MAX_VISIT_ORDER}.`;
  } else {
    const isDuplicate = items.some(
      (item) =>
        Number(item.visit_order) === visitOrder &&
        (
          !editingItem ||
          String(item.destination_id) !==
            String(editingItem.destination_id)
        )
    );

    if (isDuplicate) {
      errors.visit_order =
        "Thứ tự tham quan đã được sử dụng trong tour.";
    }
  }

  return errors;
}
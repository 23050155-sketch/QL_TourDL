
/**
 * Chuyển thời gian từ API sang định dạng
 * sử dụng trong input type="time".
 */
export function toTimeInputValue(value) {
  if (typeof value !== "string") {
    return "";
  }

  if (!/^\d{2}:\d{2}/.test(value)) {
    return "";
  }

  return value.slice(0, 5);
}

/**
 * Khởi tạo dữ liệu Form thêm hoặc chỉnh sửa.
 */
export function createItineraryFormData(
  activity = null,
  defaultDay = 1,
  defaultSortOrder = 1
) {
  return {
    day_number: String(
      activity?.day_number ?? defaultDay
    ),

    destination_id: String(
      activity?.destination_id ?? ""
    ),

    start_time: toTimeInputValue(
      activity?.start_time
    ),

    end_time: toTimeInputValue(
      activity?.end_time
    ),

    title: activity?.title ?? "",

    description: activity?.description ?? "",

    activity_type:
      activity?.activity_type ?? "sightseeing",

    sort_order: String(
      activity?.sort_order ?? defaultSortOrder
    ),
  };
}

/**
 * Tìm thứ tự tiếp theo của hoạt động
 * trong một ngày cụ thể.
 */
export function getNextSortOrder(
  items,
  dayNumber
) {
  const day = Number(dayNumber);

  const maxOrder = items.reduce(
    (maximum, item) => {
      if (Number(item.day_number) !== day) {
        return maximum;
      }

      const order = Number(item.sort_order);

      if (
        !Number.isSafeInteger(order) ||
        order < 1
      ) {
        return maximum;
      }

      return Math.max(maximum, order);
    },
    0
  );

  return maxOrder + 1;
}




/**
 * Chuyển dữ liệu Form thành Payload
 * phù hợp với schema ItineraryCreate.
 */
export function createItineraryPayload(formData) {
  const destinationId = String(
    formData.destination_id ?? ""
  ).trim();

  return {
    day_number: Number(formData.day_number),

    destination_id:
      destinationId === ""
        ? null
        : Number(destinationId),

    start_time: `${formData.start_time}:00`,

    end_time: `${formData.end_time}:00`,

    title: formData.title
      .normalize("NFC")
      .trim()
      .replace(/\s+/gu, " "),

    description:
      formData.description
        .normalize("NFC")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.trimEnd())
        .join("\n")
        .trim() || null,

    activity_type: formData.activity_type,

    sort_order: Number(formData.sort_order),
  };
}
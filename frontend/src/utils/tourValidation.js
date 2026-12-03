
// Kiểm tra dữ liệu thông tin cơ bản của tour
export function validateTourBasicInfo(data) {
  const errors = {};

  const title = String(data.title ?? "").trim();
  const description = String(data.description ?? "");

  const days = Number(data.duration_days);
  const nights = Number(data.duration_nights);

  const priceText = String(data.base_price ?? "").trim();
  const price = Number(priceText);

  const imageUrl = String(data.image_url ?? "").trim();

  // 1. Kiểm tra tên tour
  if (!title) {
    errors.title = "Vui lòng nhập tên tour.";
  } else if (title.length < 3 || title.length > 255) {
    errors.title = "Tên tour phải từ 3 đến 255 ký tự.";
  }

  // 2. Kiểm tra mô tả
  if (description.length > 10000) {
    errors.description = "Mô tả không được vượt quá 10000 ký tự.";
  }

  // 3. Kiểm tra số ngày
  if (
    !String(data.duration_days ?? "").trim() ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 365
  ) {
    errors.duration_days = "Số ngày phải là số nguyên từ 1 đến 365.";
  }

  // 4. Kiểm tra số đêm
  if (
    !String(data.duration_nights ?? "").trim() ||
    !Number.isInteger(nights) ||
    nights < 0 ||
    nights > 364
  ) {
    errors.duration_nights = "Số đêm phải là số nguyên từ 0 đến 364.";
  } else if (!errors.duration_days && nights >= days) {
    errors.duration_nights = "Số đêm phải nhỏ hơn số ngày.";
  }

  // 5. Kiểm tra giá tour
  if (!priceText) {
    errors.base_price = "Vui lòng nhập giá tour.";
  } else if (
    !/^\d+(\.\d{1,2})?$/.test(priceText) ||
    !Number.isFinite(price) ||
    price < 0.01 ||
    price > 9999999999.99
  ) {
    errors.base_price =
      "Giá tour phải hợp lệ và có tối đa 2 chữ số thập phân.";
  }

  // 6. Kiểm tra đường dẫn hình ảnh
  if (imageUrl) {
    if (imageUrl.length > 500) {
      errors.image_url = "Đường dẫn ảnh tối đa 500 ký tự.";
    } else {
      try {
        const url = new URL(imageUrl);

        if (
          !["http:", "https:"].includes(url.protocol) ||
          !url.hostname ||
          url.username ||
          url.password ||
          /[\s\\]/.test(imageUrl)
        ) {
          errors.image_url = "Đường dẫn hình ảnh không hợp lệ.";
        }
      } catch {
        errors.image_url = "Đường dẫn hình ảnh không hợp lệ.";
      }
    }
  }

  // 7. Kiểm tra trạng thái
  if (!["active", "inactive"].includes(data.status)) {
    errors.status = "Trạng thái tour không hợp lệ.";
  }

  return errors;
}



// Cấu hình các trường thông tin hành trình
export const TOUR_ROUTE_FIELDS = [
  {
    name: "departure_location",
    label: "Nơi khởi hành",
    maxLength: 150,
  },
  {
    name: "pickup_point",
    label: "Điểm đón khách",
    maxLength: 255,
  },
  {
    name: "return_location",
    label: "Nơi kết thúc",
    maxLength: 150,
  },
  {
    name: "transportation",
    label: "Phương tiện di chuyển",
    maxLength: 150,
  },
  {
    name: "route_summary",
    label: "Tuyến hành trình",
    maxLength: 500,
  },
  {
    name: "accommodation",
    label: "Nơi lưu trú",
    maxLength: 500,
  },
];

// Chuẩn hóa nội dung hành trình
export function normalizeRouteText(value) {
  return String(value ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ");
}

// Kiểm tra thông tin hành trình
export function validateTourRouteInfo(data) {
  const errors = {};

  for (const field of TOUR_ROUTE_FIELDS) {
    const rawValue = String(data[field.name] ?? "");

    // Cho phép tab, xuống dòng và carriage return
    const textToCheck = rawValue.replace(/[\t\r\n]/g, "");

    // Kiểm tra ký tự điều khiển không hợp lệ
    if (/[\p{Cc}\p{Cs}]/u.test(textToCheck)) {
      errors[field.name] =
        `${field.label} chứa ký tự không hợp lệ.`;

      continue;
    }

    const value = normalizeRouteText(rawValue);

    // Kiểm tra độ dài sau khi chuẩn hóa
    if ([...value].length > field.maxLength) {
      errors[field.name] =
        `${field.label} không được vượt quá ${field.maxLength} ký tự.`;
    }
  }

  return errors;
}

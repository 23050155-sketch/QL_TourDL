
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.core.validation import (
    MAX_TOUR_TITLE_LENGTH,
    MAX_TOUR_DURATION_DAYS,
    MAX_TOUR_DURATION_NIGHTS,
    MAX_DESCRIPTION_LENGTH,
    MAX_IMAGE_URL_LENGTH,
)

from app.core.normalization import (
    normalize_single_line,
    normalize_optional_multiline,
    normalize_optional_url,
    validate_image_url,
)


# Dữ liệu đầu vào dùng chung của Tour
class TourBase(BaseModel):

    title: str = Field(
        min_length=3,
        max_length=MAX_TOUR_TITLE_LENGTH
    )

    description: str | None = Field(
        default=None,
        max_length=MAX_DESCRIPTION_LENGTH
    )

    duration_days: int = Field(
        strict=True,
        ge=1,
        le=MAX_TOUR_DURATION_DAYS
    )

    duration_nights: int = Field(
        strict=True,
        ge=0,
        le=MAX_TOUR_DURATION_NIGHTS
    )

    base_price: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    image_url: str | None = Field(
        default=None,
        max_length=MAX_IMAGE_URL_LENGTH
    )

    departure_location: str | None = Field(default=None, max_length=150)
    pickup_point: str | None = Field(default=None, max_length=255)
    return_location: str | None = Field(default=None, max_length=150)
    transportation: str | None = Field(default=None, max_length=150)
    route_summary: str | None = Field(default=None, max_length=500)
    accommodation: str | None = Field(default=None, max_length=500)

    model_config = ConfigDict(extra="forbid")

    @field_validator(
        "departure_location",
        "pickup_point",
        "return_location",
        "transportation",
        "route_summary",
        "accommodation",
        mode="before"
    )
    @classmethod
    def normalize_route_information(cls, value):
        if value is None:
            return None

        if not isinstance(value, str):
            raise ValueError(
                "Route information must be a string"
            )

        return normalize_single_line(value) or None


    # Chuẩn hóa tiêu đề Tour
    @field_validator("title", mode="before")
    @classmethod
    def normalize_title(cls, value):
        return normalize_single_line(value)

    # Chuẩn hóa mô tả Tour
    @field_validator("description", mode="before")
    @classmethod
    def normalize_description(cls, value):
        return normalize_optional_multiline(value)

    # Chuẩn hóa URL hình ảnh
    @field_validator("image_url", mode="before")
    @classmethod
    def normalize_image_url_input(cls, value):
        return normalize_optional_url(value)

    # Kiểm tra URL hình ảnh
    @field_validator("image_url")
    @classmethod
    def validate_image_url_input(cls, value):
        return validate_image_url(value)

    # Kiểm tra tương quan giữa số ngày và số đêm
    @model_validator(mode="after")
    def validate_duration(self):
        if self.duration_nights >= self.duration_days:
            raise ValueError(
                "Số đêm phải nhỏ hơn số ngày của Tour"
            )

        return self


# Dữ liệu đầu vào khi ADMIN tạo Tour mới
class TourCreate(TourBase):
    pass


# Dữ liệu đầu vào khi ADMIN cập nhật Tour
class TourUpdate(TourBase):

    status: Literal["active", "inactive"]
    

# Dữ liệu đầu vào khi ADMIN cập nhật thông tin hành trình
class TourRouteUpdate(BaseModel):

    departure_location: str | None = Field(
        default=None,
        max_length=150
    )

    pickup_point: str | None = Field(
        default=None,
        max_length=255
    )

    return_location: str | None = Field(
        default=None,
        max_length=150
    )

    transportation: str | None = Field(
        default=None,
        max_length=150
    )

    route_summary: str | None = Field(
        default=None,
        max_length=500
    )

    accommodation: str | None = Field(
        default=None,
        max_length=500
    )

    model_config = ConfigDict(extra="forbid")

    # Chuẩn hóa thông tin hành trình
    @field_validator(
        "departure_location",
        "pickup_point",
        "return_location",
        "transportation",
        "route_summary",
        "accommodation",
        mode="before"
    )
    @classmethod
    def normalize_route_information(cls, value):
        if value is None:
            return None

        if not isinstance(value, str):
            raise ValueError(
                "Route information must be a string"
            )

        return normalize_single_line(value) or None


# Dữ liệu Tour trả về cho Frontend
class TourResponse(BaseModel):

    id: int
    title: str
    description: str | None = None
    duration_days: int
    duration_nights: int
    base_price: Decimal
    image_url: str | None = None
    status: str
    created_at: datetime | None = None

    departure_location: str | None = None
    pickup_point: str | None = None
    return_location: str | None = None
    transportation: str | None = None
    route_summary: str | None = None
    accommodation: str | None = None

    model_config = ConfigDict(from_attributes=True)


# Thông tin Tour kèm thống kê đánh giá
class TourSearchItem(TourResponse):

    average_rating: float = 0.0
    total_reviews: int = 0


# Kết quả tìm kiếm Tour có phân trang
class TourSearchResponse(BaseModel):

    total: int
    page: int
    page_size: int
    total_pages: int
    items: list[TourSearchItem]

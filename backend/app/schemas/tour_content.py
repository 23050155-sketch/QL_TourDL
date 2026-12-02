from datetime import datetime, time
from typing import Literal

from pydantic import (
    BaseModel, ConfigDict, Field,
    field_validator, model_validator
)

from app.core.normalization import (
    normalize_single_line,
    normalize_optional_multiline,
    normalize_optional_url,
    validate_image_url,
)


ActivityType = Literal[
    "sightseeing", "transport", "meal",
    "leisure", "experience", "shopping", "rest"
]

SpecialtyCategory = Literal[
    "food", "drink", "souvenir"
]


class ItineraryCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    destination_id: int | None = Field(
        default=None,
        strict=True,
        ge=1,
        le=2**64 - 1
    )

    day_number: int = Field(
        strict=True, ge=1, le=365
    )

    start_time: time
    end_time: time

    title: str = Field(min_length=2, max_length=255)
    description: str | None = Field(
        default=None, max_length=10000
    )

    activity_type: ActivityType = "sightseeing"

    sort_order: int = Field(
        default=1, strict=True, ge=1, le=2147483647
    )

    @field_validator("title", mode="before")
    @classmethod
    def normalize_title(cls, value):
        if isinstance(value, str):
            return normalize_single_line(value)
        return value

    @field_validator("description", mode="before")
    @classmethod
    def normalize_description(cls, value):
        if value is None or isinstance(value, str):
            return normalize_optional_multiline(value)
        return value

    @model_validator(mode="after")
    def validate_times(self):
        if (
            self.start_time.tzinfo is not None
            or self.end_time.tzinfo is not None
        ):
            raise ValueError("Timezone is not supported")

        if self.start_time.microsecond or self.end_time.microsecond:
            raise ValueError("Fractional seconds are not supported")

        if self.end_time <= self.start_time:
            raise ValueError(
                "End time must be later than start time"
            )

        return self


class ItineraryResponse(ItineraryCreate):
    model_config = ConfigDict(
        from_attributes=True,
        extra="ignore"
    )

    id: int
    tour_id: int
    created_at: datetime


class SpecialtyCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=150)
    province: str = Field(min_length=2, max_length=150)

    description: str | None = Field(
        default=None, max_length=10000
    )

    image_url: str | None = Field(
        default=None, max_length=500
    )

    category: SpecialtyCategory = "food"

    sort_order: int = Field(
        default=1, strict=True, ge=1, le=2147483647
    )

    @field_validator("name", "province", mode="before")
    @classmethod
    def normalize_names(cls, value):
        if isinstance(value, str):
            return normalize_single_line(value)
        return value

    @field_validator("description", mode="before")
    @classmethod
    def normalize_description(cls, value):
        if value is None or isinstance(value, str):
            return normalize_optional_multiline(value)
        return value

    @field_validator("image_url", mode="before")
    @classmethod
    def normalize_image(cls, value):
        if value is None or isinstance(value, str):
            return normalize_optional_url(value)
        return value

    @field_validator("image_url")
    @classmethod
    def check_image(cls, value):
        if value is not None:
            validate_image_url(value)
        return value


class SpecialtyResponse(SpecialtyCreate):
    model_config = ConfigDict(
        from_attributes=True,
        extra="ignore"
    )

    id: int
    tour_id: int
    created_at: datetime
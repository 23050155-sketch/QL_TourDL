from sqlalchemy import (
    Column, Integer, String, Text, Time,
    Enum, TIMESTAMP, ForeignKey, text,
    UniqueConstraint, Index, CheckConstraint
)
from sqlalchemy.dialects.mysql import BIGINT

from app.database import Base


class TourItinerary(Base):
    __tablename__ = "tour_itineraries"

    id = Column(
        BIGINT(unsigned=True),
        primary_key=True,
        autoincrement=True
    )

    tour_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False
    )

    destination_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("destinations.id", ondelete="SET NULL")
    )

    day_number = Column(Integer, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text)

    activity_type = Column(
        Enum(
            "sightseeing", "transport", "meal",
            "leisure", "experience", "shopping", "rest"
        ),
        nullable=False,
        server_default="sightseeing"
    )

    sort_order = Column(
        Integer,
        nullable=False,
        server_default="1"
    )

    created_at = Column(
        TIMESTAMP,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    __table_args__ = (
        UniqueConstraint(
            "tour_id", "day_number", "sort_order",
            name="uq_itinerary_order"
        ),
        Index("idx_itinerary_destination", "destination_id"),
        CheckConstraint(
            "day_number >= 1",
            name="chk_itinerary_day"
        ),
        CheckConstraint(
            "sort_order >= 1",
            name="chk_itinerary_order"
        ),
        CheckConstraint(
            "start_time >= '00:00:00' AND "
            "end_time < '24:00:00' AND end_time > start_time",
            name="chk_itinerary_time"
        ),
    )


class TourSpecialty(Base):
    __tablename__ = "tour_specialties"

    id = Column(
        BIGINT(unsigned=True),
        primary_key=True,
        autoincrement=True
    )

    tour_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False
    )

    name = Column(String(150), nullable=False)
    province = Column(String(150), nullable=False)
    description = Column(Text)
    image_url = Column(String(500))

    category = Column(
        Enum("food", "drink", "souvenir"),
        nullable=False,
        server_default="food"
    )

    sort_order = Column(
        Integer,
        nullable=False,
        server_default="1"
    )

    created_at = Column(
        TIMESTAMP,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    __table_args__ = (
        UniqueConstraint(
            "tour_id", "name", "province",
            name="uq_tour_specialty"
        ),
        Index(
            "idx_specialty_order",
            "tour_id", "sort_order"
        ),
        CheckConstraint(
            "sort_order >= 1",
            name="chk_specialty_order"
        ),
    )
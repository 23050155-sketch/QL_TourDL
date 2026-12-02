
from sqlalchemy.dialects.mysql import BIGINT

from sqlalchemy import (
    Column,
    TIMESTAMP,
    ForeignKey,
    Integer,
    UniqueConstraint,
    String,
    Text,
    func,
)

from app.database import Base


class Destination(Base):
    __tablename__ = "destinations"

    id = Column(
        BIGINT(unsigned=True),
        primary_key=True,
        autoincrement=True,
    )

    name = Column(
        String(150),
        nullable=False,
    )

    province = Column(
        String(150),
        nullable=False,
    )

    description = Column(
        Text,
        nullable=True,
    )

    image_url = Column(
        String(500),
        nullable=True,
    )

    created_at = Column(
        TIMESTAMP,
        server_default=func.now(),
        nullable=True,
    )


class TourDestination(Base):
    __tablename__ = "tour_destinations"

    __table_args__ = (
        UniqueConstraint(
            "tour_id",
            "visit_order",
            name="uq_tour_destination_visit_order",
        ),
    )

    tour_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("tours.id", ondelete="CASCADE"),
        primary_key=True,
    )

    destination_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("destinations.id", ondelete="CASCADE"),
        primary_key=True,
    )

    visit_order = Column(
        Integer,
        nullable=False,
        default=1,
    )

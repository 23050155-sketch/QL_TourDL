from sqlalchemy.dialects.mysql import BIGINT

from sqlalchemy import (
    Column,
    TIMESTAMP,
    ForeignKey,
    Integer,
    String,
    Enum,
    UniqueConstraint,
    func,
)

from app.database import Base


class TourGuide(Base):
    __tablename__ = "tour_guides"

    id = Column(
        BIGINT(unsigned=True),
        primary_key=True,
        autoincrement=True,
    )

    full_name = Column(
        String(150),
        nullable=False,
    )

    phone = Column(
        String(20),
        nullable=True,
    )

    email = Column(
        String(190),
        unique=True,
        nullable=True,
    )

    experience_years = Column(
        Integer,
        nullable=True,
        server_default="0",
    )

    status = Column(
        Enum("active", "inactive"),
        nullable=False,
        server_default="active",
    )

    created_at = Column(
        TIMESTAMP,
        nullable=True,
        server_default=func.now(),
    )


class GuideAssignment(Base):
    __tablename__ = "guide_assignments"

    __table_args__ = (
        UniqueConstraint(
            "schedule_id",
            "guide_id",
            name="uq_schedule_guide",
        ),
    )

    id = Column(
        BIGINT(unsigned=True),
        primary_key=True,
        autoincrement=True,
    )

    schedule_id = Column(
        BIGINT(unsigned=True),
        ForeignKey(
            "tour_schedules.id",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    guide_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("tour_guides.id"),
        nullable=False,
    )

    assigned_at = Column(
        TIMESTAMP,
        nullable=True,
        server_default=func.now(),
    )

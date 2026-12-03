from sqlalchemy.dialects.mysql import BIGINT

from sqlalchemy import Column, Date, Enum, ForeignKey, Integer
from app.database import Base
from sqlalchemy.orm import relationship


# Ánh xạ bảng lịch khởi hành trong MySQL
class TourSchedule(Base):
    __tablename__ = "tour_schedules"

    id = Column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)
    tour_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("tours.id"),
        nullable=False
    )
    tour = relationship("Tour")
    departure_date = Column(Date, nullable=False)
    return_date = Column(Date, nullable=False)
    capacity = Column(Integer, nullable=False)
    status = Column(
        Enum("open", "closed", "cancelled"),
        nullable=False,
        default="open"
    )

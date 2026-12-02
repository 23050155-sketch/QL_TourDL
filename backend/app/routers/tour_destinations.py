
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.destination import Destination, TourDestination
from app.models.tour import Tour
from app.models.tour_content import TourItinerary
from app.models.user import User
from app.routers.auth import require_admin
from app.schemas.destination import (
    TourDestinationCreate,
    TourDestinationResponse,
)


router = APIRouter(
    prefix="/api/tours",
    tags=["Tour Destinations"],
)



def ensure_visit_order_available(
    db: Session,
    tour_id: int,
    visit_order: int,
    exclude_destination_id: int | None = None,
):
    query = db.query(TourDestination).filter(
        TourDestination.tour_id == tour_id,
        TourDestination.visit_order == visit_order,
    )

    if exclude_destination_id is not None:
        query = query.filter(
            TourDestination.destination_id != exclude_destination_id
        )

    if query.first() is not None:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Th\u1ee9 t\u1ef1 tham quan {visit_order} "
                "\u0111\u00e3 \u0111\u01b0\u1ee3c s\u1eed d\u1ee5ng trong Tour n\u00e0y"
            ),
        )


def commit_tour_destination(db: Session):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()

        args = getattr(exc.orig, "args", ())
        if args and args[0] == 1062:
            raise HTTPException(
                status_code=409,
                detail=(
                    "\u0110\u1ecba \u0111i\u1ec3m ho\u1eb7c th\u1ee9 t\u1ef1 tham quan "
                    "\u0111\u00e3 t\u1ed3n t\u1ea1i trong Tour n\u00e0y"
                ),
            ) from exc

        raise


class VisitOrderUpdate(BaseModel):
    visit_order: int = Field(strict=True, ge=1, le=2147483647)



# 1. Xem danh sách địa điểm thuộc Tour đang hoạt động
@router.get("/{tour_id}/destinations")
def get_tour_destinations(
    tour_id: int,
    db: Session = Depends(get_db),
):
    # Chỉ cho phép xem Tour đang hoạt động
    tour = (
        db.query(Tour)
        .filter(
            Tour.id == tour_id,
            Tour.status == "active",
        )
        .first()
    )

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy Tour đang hoạt động",
        )

    rows = (
        db.query(TourDestination, Destination)
        .join(
            Destination,
            TourDestination.destination_id == Destination.id,
        )
        .filter(TourDestination.tour_id == tour_id)
        .order_by(
            TourDestination.visit_order.asc(),
            TourDestination.destination_id.asc(),
        )
        .all()
    )

    return [
        {
            "tour_id": relation.tour_id,
            "destination_id": destination.id,
            "name": destination.name,
            "province": destination.province,
            "description": destination.description,
            "image_url": destination.image_url,
            "visit_order": relation.visit_order,
        }
        for relation, destination in rows
    ]




# ADMIN xem địa điểm của mọi Tour
@router.get("/admin/{tour_id}/destinations")
def admin_get_tour_destinations(
    tour_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy Tour",
        )

    rows = (
        db.query(TourDestination, Destination)
        .join(
            Destination,
            TourDestination.destination_id == Destination.id,
        )
        .filter(TourDestination.tour_id == tour_id)
        .order_by(
            TourDestination.visit_order.asc(),
            TourDestination.destination_id.asc(),
        )
        .all()
    )

    return [
        {
            "tour_id": relation.tour_id,
            "destination_id": destination.id,
            "name": destination.name,
            "province": destination.province,
            "description": destination.description,
            "image_url": destination.image_url,
            "visit_order": relation.visit_order,
        }
        for relation, destination in rows
    ]




# 2. ADMIN thêm địa điểm vào Tour
@router.post(
    "/{tour_id}/destinations",
    response_model=TourDestinationResponse,
    status_code=201,
)
def add_destination_to_tour(
    tour_id: int,
    data: TourDestinationCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy Tour",
        )

    destination = db.get(Destination, data.destination_id)

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy địa điểm",
        )

    existing = db.get(
        TourDestination,
        (tour_id, data.destination_id),
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Địa điểm đã thuộc Tour này",
        )

    ensure_visit_order_available(
        db, tour_id, data.visit_order
    )

    relation = TourDestination(
        tour_id=tour_id,
        destination_id=data.destination_id,
        visit_order=data.visit_order,
    )

    db.add(relation)
    commit_tour_destination(db)
    db.refresh(relation)

    return relation


# 3. ADMIN cập nhật thứ tự tham quan
@router.put(
    "/{tour_id}/destinations/{destination_id}",
    response_model=TourDestinationResponse,
)
def update_visit_order(
    tour_id: int,
    destination_id: int,
    data: VisitOrderUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    relation = db.get(
        TourDestination,
        (tour_id, destination_id),
    )

    if not relation:
        raise HTTPException(
            status_code=404,
            detail="Địa điểm không thuộc Tour này",
        )

    ensure_visit_order_available(
        db,
        tour_id,
        data.visit_order,
        exclude_destination_id=destination_id,
    )

    relation.visit_order = data.visit_order

    commit_tour_destination(db)
    db.refresh(relation)

    return relation


# 4. ADMIN gỡ địa điểm khỏi Tour
@router.delete(
    "/{tour_id}/destinations/{destination_id}",
)
def remove_destination_from_tour(
    tour_id: int,
    destination_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    tour = (
        db.query(Tour)
        .filter(Tour.id == tour_id)
        .with_for_update()
        .first()
    )

    if tour is None:
        raise HTTPException(
            status_code=404,
            detail="Tour not found"
        )

    relation = db.get(
        TourDestination,
        (tour_id, destination_id),
    )

    if not relation:
        raise HTTPException(
            status_code=404,
            detail="Địa điểm không thuộc Tour này",
        )

    used_in_itinerary = (
        db.query(TourItinerary.id)
        .filter(
            TourItinerary.tour_id == tour_id,
            TourItinerary.destination_id == destination_id
        )
        .first()
    )

    if used_in_itinerary is not None:
        raise HTTPException(
            status_code=409,
            detail="Destination is used in tour itinerary"
        )

    db.delete(relation)
    db.commit()

    return {
        "message": "Gỡ địa điểm khỏi Tour thành công",
        "tour_id": tour_id,
        "destination_id": destination_id,
    }

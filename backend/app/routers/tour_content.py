from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.tour import Tour
from app.models.destination import TourDestination
from app.models.tour_content import (
    TourItinerary,
    TourSpecialty
)
from app.schemas.tour_content import (
    ItineraryCreate,
    ItineraryResponse,
    SpecialtyCreate,
    SpecialtyResponse
)
from app.routers.auth import require_admin


router = APIRouter(
    prefix="/api/tours",
    tags=["Tour Content"]
)


def get_tour(db, tour_id, public=False, lock=False):
    query = db.query(Tour).filter(Tour.id == tour_id)

    if public:
        query = query.filter(Tour.status == "active")

    if lock:
        query = query.with_for_update()

    tour = query.first()

    if tour is None:
        raise HTTPException(
            status_code=404,
            detail="Tour not found"
        )

    return tour


def get_item(db, model, tour_id, item_id):
    item = db.query(model).filter(
        model.id == item_id,
        model.tour_id == tour_id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Content not found"
        )

    return item


def save_item(db, item):
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
        return item
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Duplicate or conflicting tour content"
        )


def delete_item(db, item):
    db.delete(item)
    db.commit()
    return {"message": "Content deleted successfully"}


def validate_itinerary(db, tour, data, item_id=None):
    if data.day_number > tour.duration_days:
        raise HTTPException(
            status_code=400,
            detail="Day exceeds tour duration"
        )

    if data.destination_id is not None:
        relation = db.query(TourDestination).filter(
            TourDestination.tour_id == tour.id,
            TourDestination.destination_id == data.destination_id
        ).first()

        if relation is None:
            raise HTTPException(
                status_code=400,
                detail="Destination does not belong to this tour"
            )

    overlap = db.query(TourItinerary).filter(
        TourItinerary.tour_id == tour.id,
        TourItinerary.day_number == data.day_number,
        TourItinerary.start_time < data.end_time,
        TourItinerary.end_time > data.start_time
    )

    if item_id is not None:
        overlap = overlap.filter(
            TourItinerary.id != item_id
        )

    if overlap.first() is not None:
        raise HTTPException(
            status_code=409,
            detail="Activity time overlaps another activity"
        )


def list_itineraries(db, tour_id):
    return db.query(TourItinerary).filter(
        TourItinerary.tour_id == tour_id
    ).order_by(
        TourItinerary.day_number,
        TourItinerary.start_time,
        TourItinerary.sort_order,
        TourItinerary.id
    ).all()


def list_specialties(db, tour_id):
    return db.query(TourSpecialty).filter(
        TourSpecialty.tour_id == tour_id
    ).order_by(
        TourSpecialty.sort_order,
        TourSpecialty.id
    ).all()


# PUBLIC ITINERARIES

@router.get(
    "/{tour_id}/itineraries",
    response_model=list[ItineraryResponse]
)
def public_itineraries(
    tour_id: int,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id, public=True)
    return list_itineraries(db, tour_id)


# ADMIN ITINERARIES

@router.get(
    "/admin/{tour_id}/itineraries",
    response_model=list[ItineraryResponse],
    dependencies=[Depends(require_admin)]
)
def admin_itineraries(
    tour_id: int,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id)
    return list_itineraries(db, tour_id)


@router.post(
    "/{tour_id}/itineraries",
    response_model=ItineraryResponse,
    status_code=201,
    dependencies=[Depends(require_admin)]
)
def create_itinerary(
    tour_id: int,
    data: ItineraryCreate,
    db: Session = Depends(get_db)
):
    tour = get_tour(db, tour_id, lock=True)

    validate_itinerary(db, tour, data)

    item = TourItinerary(
        tour_id=tour_id,
        **data.model_dump()
    )

    return save_item(db, item)


@router.put(
    "/{tour_id}/itineraries/{item_id}",
    response_model=ItineraryResponse,
    dependencies=[Depends(require_admin)]
)
def update_itinerary(
    tour_id: int,
    item_id: int,
    data: ItineraryCreate,
    db: Session = Depends(get_db)
):
    tour = get_tour(db, tour_id, lock=True)

    item = get_item(
        db, TourItinerary, tour_id, item_id
    )

    validate_itinerary(db, tour, data, item_id)

    for key, value in data.model_dump().items():
        setattr(item, key, value)

    return save_item(db, item)


@router.delete(
    "/{tour_id}/itineraries/{item_id}",
    dependencies=[Depends(require_admin)]
)
def remove_itinerary(
    tour_id: int,
    item_id: int,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id, lock=True)

    item = get_item(
        db, TourItinerary, tour_id, item_id
    )

    return delete_item(db, item)


# PUBLIC SPECIALTIES

@router.get(
    "/{tour_id}/specialties",
    response_model=list[SpecialtyResponse]
)
def public_specialties(
    tour_id: int,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id, public=True)
    return list_specialties(db, tour_id)


# ADMIN SPECIALTIES

@router.get(
    "/admin/{tour_id}/specialties",
    response_model=list[SpecialtyResponse],
    dependencies=[Depends(require_admin)]
)
def admin_specialties(
    tour_id: int,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id)
    return list_specialties(db, tour_id)


@router.post(
    "/{tour_id}/specialties",
    response_model=SpecialtyResponse,
    status_code=201,
    dependencies=[Depends(require_admin)]
)
def create_specialty(
    tour_id: int,
    data: SpecialtyCreate,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id, lock=True)

    item = TourSpecialty(
        tour_id=tour_id,
        **data.model_dump()
    )

    return save_item(db, item)


@router.put(
    "/{tour_id}/specialties/{item_id}",
    response_model=SpecialtyResponse,
    dependencies=[Depends(require_admin)]
)
def update_specialty(
    tour_id: int,
    item_id: int,
    data: SpecialtyCreate,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id, lock=True)

    item = get_item(
        db, TourSpecialty, tour_id, item_id
    )

    for key, value in data.model_dump().items():
        setattr(item, key, value)

    return save_item(db, item)


@router.delete(
    "/{tour_id}/specialties/{item_id}",
    dependencies=[Depends(require_admin)]
)
def remove_specialty(
    tour_id: int,
    item_id: int,
    db: Session = Depends(get_db)
):
    get_tour(db, tour_id, lock=True)

    item = get_item(
        db, TourSpecialty, tour_id, item_id
    )

    return delete_item(db, item)
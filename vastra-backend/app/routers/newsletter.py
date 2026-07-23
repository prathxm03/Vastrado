import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.newsletter import NewsletterSubscriber
from app.schemas.newsletter import SubscribeRequest, SubscriberOut

router = APIRouter(prefix="/newsletter", tags=["newsletter"])

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@router.post("/subscribe", response_model=SubscriberOut)
def subscribe_newsletter(payload: SubscribeRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()

    if not email or not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Please provide a valid email address.")

    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == email).first()

    if existing:
        return SubscriberOut(
            id=existing.id,
            email=existing.email,
            created_at=existing.created_at,
            message="You are already subscribed to our newsletter!",
        )

    subscriber = NewsletterSubscriber(email=email)
    db.add(subscriber)
    db.commit()
    db.refresh(subscriber)

    return SubscriberOut(
        id=subscriber.id,
        email=subscriber.email,
        created_at=subscriber.created_at,
        message="Subscribed successfully!",
    )


@router.get("/subscribers", response_model=list[SubscriberOut])
def list_subscribers(db: Session = Depends(get_db)):
    subscribers = db.query(NewsletterSubscriber).order_by(NewsletterSubscriber.created_at.desc()).all()
    return [
        SubscriberOut(
            id=sub.id,
            email=sub.email,
            created_at=sub.created_at,
            message="Subscribed",
        )
        for sub in subscribers
    ]

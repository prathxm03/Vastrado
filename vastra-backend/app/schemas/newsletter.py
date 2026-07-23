from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr


class SubscribeRequest(BaseModel):
    email: str


class SubscriberOut(BaseModel):
    id: str
    email: str
    created_at: datetime
    message: str

    model_config = ConfigDict(from_attributes=True)


__all__ = ["SubscribeRequest", "SubscriberOut"]

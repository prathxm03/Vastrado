from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserOut, UpdateProfileRequest, user_to_out
from app.core.security import get_current_user, require_roles

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def get_me(user: User = Depends(get_current_user)):
    return user_to_out(user)


@router.patch("/me", response_model=UserOut)
def update_me(payload: UpdateProfileRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if payload.name is not None:
        user.name = payload.name
    if payload.phone is not None:
        user.phone = payload.phone
    if payload.address is not None:
        user.address_street = payload.address.street
        user.address_city = payload.address.city
        user.address_state = payload.address.state
        user.address_pincode = payload.address.pincode
    db.commit()
    db.refresh(user)
    return user_to_out(user)


@router.patch("/{user_id}/role", response_model=UserOut)
def update_user_role(user_id: str, role: UserRole, db: Session = Depends(get_db), _admin: User = Depends(require_roles(UserRole.admin))):
    target = db.get(User, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    target.role = role
    db.commit()
    db.refresh(target)
    return user_to_out(target)
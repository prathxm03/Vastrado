from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, UserRole
from app.models.order import Order
from app.schemas.user import UserOut, UpdateProfileRequest, UpdateUserRoleRequest, user_to_out
from app.core.security import get_current_user, require_roles

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def list_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles(UserRole.admin, UserRole.shopkeeper)),
):
    """Admin/shopkeeper only: list every registered user for the admin dashboard."""
    users = db.query(User).order_by(User.name).all()
    return [user_to_out(u) for u in users]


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
def update_user_role(user_id: str, payload: UpdateUserRoleRequest, db: Session = Depends(get_db), _admin: User = Depends(require_roles(UserRole.admin))):
    target = db.get(User, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if payload.role not in (UserRole.customer.value, UserRole.admin.value, UserRole.shopkeeper.value):
        raise HTTPException(status_code=400, detail="Invalid role")
    target.role = payload.role
    db.commit()
    db.refresh(target)
    return user_to_out(target)


@router.delete("/{user_id}", status_code=204)
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.admin)),
):
    target = db.get(User, user_id)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")

    # Preserve order history integrity — block deleting a user who has
    # placed real orders, same safety rule as product deletion.
    has_orders = db.query(Order).filter(Order.customer_id == user_id).first()
    if has_orders:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a user with existing order history. "
                   "Consider disabling their access instead.",
        )

    db.delete(target)
    db.commit()
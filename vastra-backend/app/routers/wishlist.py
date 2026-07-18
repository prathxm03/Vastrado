from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.wishlist import WishlistItem
from app.models.product import Product
from app.models.user import User
from app.schemas.product import ProductOut, product_to_out
from app.core.security import get_current_user

router = APIRouter(prefix="/wishlist", tags=["wishlist"])


@router.get("", response_model=list[ProductOut])
def get_wishlist(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    items = db.query(WishlistItem).filter(WishlistItem.user_id == user.id).all()
    return [product_to_out(i.product) for i in items]


@router.post("/{product_id}", status_code=201)
def add_to_wishlist(product_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    existing = db.query(WishlistItem).filter(WishlistItem.user_id == user.id, WishlistItem.product_id == product_id).first()
    if existing:
        return {"detail": "Already in wishlist"}
    db.add(WishlistItem(user_id=user.id, product_id=product_id))
    db.commit()
    return {"detail": "Added to wishlist"}


@router.delete("/{product_id}", status_code=204)
def remove_from_wishlist(product_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = db.query(WishlistItem).filter(WishlistItem.user_id == user.id, WishlistItem.product_id == product_id).first()
    if item:
        db.delete(item)
        db.commit()
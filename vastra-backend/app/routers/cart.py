from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.cart import CartItem
from app.models.product import Product
from app.models.user import User
from app.schemas.cart import CartItemOut, CartItemAdd, CartItemUpdate, cart_item_to_out
from app.core.security import get_current_user

router = APIRouter(prefix="/cart", tags=["cart"])


@router.get("", response_model=list[CartItemOut])
def get_cart(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    items = db.query(CartItem).filter(CartItem.user_id == user.id).all()
    return [cart_item_to_out(i) for i in items]


@router.post("/items", response_model=CartItemOut, status_code=201)
def add_item(payload: CartItemAdd, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    product = db.get(Product, payload.productId)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if not product.in_stock:
        raise HTTPException(status_code=400, detail="Product is out of stock")

    existing = db.query(CartItem).filter(
        CartItem.user_id == user.id, CartItem.product_id == payload.productId,
        CartItem.selected_size == payload.selectedSize, CartItem.selected_color == payload.selectedColor,
    ).first()
    if existing:
        existing.quantity += payload.quantity
        db.commit()
        db.refresh(existing)
        return cart_item_to_out(existing)

    item = CartItem(
        user_id=user.id, product_id=payload.productId, quantity=payload.quantity,
        selected_size=payload.selectedSize, selected_color=payload.selectedColor,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return cart_item_to_out(item)


@router.patch("/items/{item_id}", response_model=CartItemOut)
def update_item(item_id: str, payload: CartItemUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = db.get(CartItem, item_id)
    if not item or item.user_id != user.id:
        item = db.query(CartItem).filter(CartItem.user_id == user.id, CartItem.product_id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if payload.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    item.quantity = payload.quantity
    db.commit()
    db.refresh(item)
    return cart_item_to_out(item)


@router.delete("/items/{item_id}", status_code=204)
def remove_item(item_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = db.get(CartItem, item_id)
    if not item or item.user_id != user.id:
        item = db.query(CartItem).filter(CartItem.user_id == user.id, CartItem.product_id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()


@router.delete("", status_code=204)
def clear_cart(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    db.commit()
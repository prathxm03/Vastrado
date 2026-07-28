from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.cart import CartItem
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.models.user import User, UserRole
from app.schemas.order import CreateOrderRequest, OrderOut, OrderCreateResponse, UpdateOrderStatusRequest, order_to_out
from app.core.security import get_current_user, require_roles
from app.core.config import settings

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderCreateResponse, status_code=201)
def create_order(payload: CreateOrderRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Order must contain at least one item")

    subtotal = 0.0
    order_items = []
    for line in payload.items:
        product = db.get(Product, line.productId)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {line.productId} not found")
        if not product.in_stock:
            raise HTTPException(status_code=400, detail=f"Product {product.name} is out of stock")
        if line.quantity < 1:
            raise HTTPException(status_code=400, detail="Quantity must be at least 1")
        subtotal += product.price * line.quantity
        order_items.append(OrderItem(product_id=product.id, quantity=line.quantity, price=product.price))

    shipping = 0.0 if subtotal >= settings.free_shipping_threshold else settings.flat_shipping_fee
    tax = round(subtotal * settings.tax_rate, 2)
    total = round(subtotal + shipping + tax, 2)

    initial_payment_status = "cod" if (payload.paymentMethod and payload.paymentMethod.lower() == "cod") else "pending"

    order = Order(
        customer_id=user.id, subtotal=subtotal, shipping=shipping, tax=tax, total=total,
        payment_method=payload.paymentMethod, payment_status=initial_payment_status,
        shipping_address=payload.shippingAddress.model_dump(), items=order_items,
    )

    db.add(order)
    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    db.commit()
    db.refresh(order)
    return OrderCreateResponse(id=order.id, status=order.status, createdAt=order.created_at)



@router.get("", response_model=list[OrderOut])
def list_all_orders(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.admin, UserRole.shopkeeper)),
):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    return [order_to_out(o) for o in orders]


@router.get("/my", response_model=list[OrderOut])
def my_orders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    orders = db.query(Order).filter(Order.customer_id == user.id).order_by(Order.created_at.desc()).all()
    return [order_to_out(o) for o in orders]


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.customer_id != user.id and user.role not in (UserRole.admin, UserRole.shopkeeper):
        raise HTTPException(status_code=403, detail="Not allowed to view this order")
    return order_to_out(order)


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: str, payload: UpdateOrderStatusRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check permission: Admins can update status freely. Customers can only cancel their own pending orders.
    if user.role not in (UserRole.admin, UserRole.shopkeeper):
        if order.customer_id != user.id:
            raise HTTPException(status_code=403, detail="Not allowed to update this order")
        if payload.status != OrderStatus.cancelled:
            raise HTTPException(status_code=400, detail="Customers are only allowed to cancel their orders")
        if order.status != OrderStatus.pending:
            raise HTTPException(status_code=400, detail="Only pending orders can be cancelled")

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order_to_out(order)
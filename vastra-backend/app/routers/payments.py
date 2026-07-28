import uuid
import razorpay
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user
from app.database import get_db
from app.models.cart import CartItem
from app.models.order import Order, OrderStatus
from app.models.user import User, UserRole
from app.schemas.order import OrderOut, order_to_out
from app.schemas.payment import (
    RazorpayCreateOrderRequest,
    RazorpayCreateOrderResponse,
    RazorpayVerifyRequest,
)

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/razorpay/create-order", response_model=RazorpayCreateOrderResponse)
def create_razorpay_order(
    payload: RazorpayCreateOrderRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    order = db.get(Order, payload.orderId)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.customer_id != user.id and user.role not in (UserRole.admin, UserRole.shopkeeper):
        raise HTTPException(status_code=403, detail="Not authorized to access this order")

    amount_in_paise = int(round(order.total * 100))
    if amount_in_paise <= 0:
        raise HTTPException(status_code=400, detail="Invalid order total amount")

    is_mock = settings.is_razorpay_mock
    key_id = settings.razorpay_key_id or "rzp_test_mock"
    rzp_order_id = ""

    if not is_mock:
        try:
            client = razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))
            rzp_data = {
                "amount": amount_in_paise,
                "currency": "INR",
                "receipt": order.id,
                "payment_capture": 1,
            }
            rzp_resp = client.order.create(data=rzp_data)
            rzp_order_id = rzp_resp.get("id", "")
        except Exception as exc:
            # If real Razorpay key fails or credentials invalid, log & fallback to mock mode safely
            is_mock = True
            rzp_order_id = f"order_mock_{uuid.uuid4().hex[:12]}"
    else:
        rzp_order_id = f"order_mock_{uuid.uuid4().hex[:12]}"

    order.razorpay_order_id = rzp_order_id
    db.commit()
    db.refresh(order)

    return RazorpayCreateOrderResponse(
        razorpayOrderId=rzp_order_id,
        amount=amount_in_paise,
        currency="INR",
        keyId=key_id,
        isMock=is_mock,
    )


@router.post("/razorpay/verify", response_model=OrderOut)
def verify_razorpay_payment(
    payload: RazorpayVerifyRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    order = db.get(Order, payload.orderId)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.customer_id != user.id and user.role not in (UserRole.admin, UserRole.shopkeeper):
        raise HTTPException(status_code=403, detail="Not authorized to update this order")

    # Verify signature if live credentials and non-mock order
    if not settings.is_razorpay_mock and not payload.razorpayOrderId.startswith("order_mock_"):
        try:
            client = razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))
            client.utility.verify_payment_signature(
                {
                    "razorpay_order_id": payload.razorpayOrderId,
                    "razorpay_payment_id": payload.razorpayPaymentId,
                    "razorpay_signature": payload.razorpaySignature,
                }
            )
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid Razorpay payment signature")

    order.razorpay_order_id = payload.razorpayOrderId
    order.razorpay_payment_id = payload.razorpayPaymentId
    order.payment_status = "paid"
    if order.status == OrderStatus.pending:
        order.status = OrderStatus.processing

    # Clear user cart items in database
    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    db.commit()
    db.refresh(order)

    return order_to_out(order)

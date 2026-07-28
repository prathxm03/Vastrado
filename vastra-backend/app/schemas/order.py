import datetime
from pydantic import BaseModel
from app.schemas.user import Address
from app.models.order import OrderStatus


class OrderItemIn(BaseModel):
    productId: str
    quantity: int
    price: float  # client-submitted price is NOT trusted; recalculated server-side


class CreateOrderRequest(BaseModel):
    items: list[OrderItemIn]
    total: float | None = None
    paymentMethod: str | None = None
    shippingAddress: Address


class OrderItemOut(BaseModel):
    productId: str
    quantity: int
    price: float


class OrderOut(BaseModel):
    id: str
    items: list[OrderItemOut]
    total: float
    subtotal: float
    shipping: float
    tax: float
    customerId: str
    status: OrderStatus
    createdAt: datetime.datetime
    paymentMethod: str | None = None
    shippingAddress: Address | None = None
    paymentStatus: str = "pending"
    razorpayOrderId: str | None = None
    razorpayPaymentId: str | None = None


class OrderCreateResponse(BaseModel):
    id: str
    status: OrderStatus
    createdAt: datetime.datetime


class UpdateOrderStatusRequest(BaseModel):
    status: OrderStatus


def order_to_out(order) -> OrderOut:
    return OrderOut(
        id=order.id,
        items=[
            OrderItemOut(productId=i.product_id, quantity=i.quantity, price=i.price)
            for i in order.items
        ],
        total=order.total,
        subtotal=order.subtotal,
        shipping=order.shipping,
        tax=order.tax,
        customerId=order.customer_id,
        status=order.status,
        createdAt=order.created_at,
        paymentMethod=order.payment_method,
        shippingAddress=order.shipping_address,
        paymentStatus=getattr(order, "payment_status", "pending") or "pending",
        razorpayOrderId=getattr(order, "razorpay_order_id", None),
        razorpayPaymentId=getattr(order, "razorpay_payment_id", None),
    )
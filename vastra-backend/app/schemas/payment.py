from pydantic import BaseModel, Field


class RazorpayCreateOrderRequest(BaseModel):
    orderId: str = Field(..., alias="orderId")

    class Config:
        populate_by_name = True


class RazorpayCreateOrderResponse(BaseModel):
    razorpayOrderId: str
    amount: int
    currency: str = "INR"
    keyId: str
    isMock: bool = False


class RazorpayVerifyRequest(BaseModel):
    orderId: str = Field(..., alias="orderId")
    razorpayOrderId: str = Field(..., alias="razorpayOrderId")
    razorpayPaymentId: str = Field(..., alias="razorpayPaymentId")
    razorpaySignature: str = Field(..., alias="razorpaySignature")

    class Config:
        populate_by_name = True

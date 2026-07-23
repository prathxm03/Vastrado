from pydantic import BaseModel, ConfigDict

from app.schemas.product import ProductOut, product_to_out


class CartItemAdd(BaseModel):
    productId: str
    quantity: int = 1
    selectedSize: str
    selectedColor: str


class CartItemUpdate(BaseModel):
    quantity: int


class CartItemOut(ProductOut):
    cartItemId: str
    quantity: int
    selectedSize: str
    selectedColor: str

    model_config = ConfigDict(from_attributes=True)


def cart_item_to_out(item) -> CartItemOut:
    product_out = product_to_out(item.product).model_dump()
    return CartItemOut(
        **product_out,
        cartItemId=item.id,
        quantity=item.quantity,
        selectedSize=item.selected_size,
        selectedColor=item.selected_color,
    )


__all__ = [
    "CartItemAdd",
    "CartItemUpdate",
    "CartItemOut",
    "cart_item_to_out",
]

from pydantic import BaseModel, ConfigDict, field_validator

INDIAN_STATES = {
    "andhra pradesh", "arunachal pradesh", "assam", "bihar", "chhattisgarh",
    "goa", "gujarat", "haryana", "himachal pradesh", "jharkhand", "karnataka",
    "kerala", "madhya pradesh", "maharashtra", "manipur", "meghalaya", "mizoram",
    "nagaland", "odisha", "punjab", "rajasthan", "sikkim", "tamil nadu",
    "telangana", "tripura", "uttar pradesh", "uttarakhand", "west bengal",
    "andaman and nicobar islands", "chandigarh", "dadra and nagar haveli and daman and diu",
    "delhi", "jammu and kashmir", "ladakh", "lakshadweep", "puducherry"
}


class ProductBase(BaseModel):
    name: str
    price: float
    originalPrice: float | None = None
    image: str
    category: str
    state: str
    region: str
    description: str
    fabric: str
    colors: list[str]
    sizes: list[str]
    rating: float = 0
    reviews: int = 0
    inStock: bool = True
    season: str | None = None
    isFeatured: bool = False
    sellerId: str | None = None
    sellerName: str | None = None

    @field_validator("state")
    @classmethod
    def validate_state(cls, v: str) -> str:
        if not v or v.strip().lower() not in INDIAN_STATES:
            raise ValueError("Please provide a legitimate Indian state or UT")
        return v.strip()

    @field_validator("image")
    @classmethod
    def validate_image(cls, v: str) -> str:
        s = v.strip()
        if not (s.startswith("http://") or s.startswith("https://") or s.startswith("/")):
            raise ValueError("Image must be a legitimate HTTP/HTTPS URL or static path starting with /")
        return s

    @field_validator("colors")
    @classmethod
    def validate_colors(cls, v: list[str]) -> list[str]:
        if not v:
            raise ValueError("At least one legitimate color must be provided")
        return v



class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = None
    price: float | None = None
    originalPrice: float | None = None
    image: str | None = None
    category: str | None = None
    state: str | None = None
    region: str | None = None
    description: str | None = None
    fabric: str | None = None
    colors: list[str] | None = None
    sizes: list[str] | None = None
    rating: float | None = None
    reviews: int | None = None
    inStock: bool | None = None
    season: str | None = None
    isFeatured: bool | None = None
    sellerId: str | None = None
    sellerName: str | None = None


class ProductOut(ProductBase):
    id: str

    model_config = ConfigDict(from_attributes=True)


def product_to_out(product) -> ProductOut:
    return ProductOut(
        id=product.id,
        name=product.name,
        price=product.price,
        originalPrice=getattr(product, "original_price", None),
        image=product.image,
        category=product.category,
        state=product.state,
        region=product.region,
        description=product.description,
        fabric=product.fabric,
        colors=list(getattr(product, "colors", []) or []),
        sizes=list(getattr(product, "sizes", []) or []),
        rating=getattr(product, "rating", 0) or 0,
        reviews=getattr(product, "reviews", 0) or 0,
        inStock=getattr(product, "in_stock", True),
        season=getattr(product, "season", None),
        isFeatured=getattr(product, "is_featured", False),
        sellerId=getattr(product, "seller_id", None),
        sellerName=getattr(product, "seller_name", None),
    )


__all__ = [
    "ProductBase",
    "ProductCreate",
    "ProductUpdate",
    "ProductOut",
    "product_to_out",
]

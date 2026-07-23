from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.product import Product
from app.models.cart import CartItem
from app.models.wishlist import WishlistItem
from app.models.order import OrderItem
from app.models.user import User, UserRole
from app.schemas.product import ProductOut, ProductCreate, ProductUpdate, product_to_out
from app.core.security import require_roles

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[ProductOut])
def list_products(
    db: Session = Depends(get_db),
    category: str | None = None,
    region: str | None = None,
    state: str | None = None,
    season: str | None = None,
    search: str | None = None,
    minPrice: float | None = None,
    maxPrice: float | None = None,
    sort: str | None = Query(None),
):
    q = db.query(Product)
    if category:
        q = q.filter(Product.category == category)
    if region:
        q = q.filter(Product.region == region)
    if state:
        q = q.filter(Product.state == state)
    if season:
        q = q.filter(Product.season == season)
    if minPrice is not None:
        q = q.filter(Product.price >= minPrice)
    if maxPrice is not None:
        q = q.filter(Product.price <= maxPrice)
    if search:
        like = f"%{search}%"
        q = q.filter(or_(Product.name.ilike(like), Product.description.ilike(like), Product.state.ilike(like)))

    if sort == "price_asc":
        q = q.order_by(Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(Product.price.desc())
    elif sort == "rating":
        q = q.order_by(Product.rating.desc())
    elif sort == "featured":
        q = q.order_by(Product.is_featured.desc())

    return [product_to_out(p) for p in q.all()]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_to_out(product)


@router.post("", response_model=ProductOut, status_code=201)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles(UserRole.admin, UserRole.shopkeeper)),
):
    product = Product(
        name=payload.name, price=payload.price, original_price=payload.originalPrice,
        image=payload.image, category=payload.category, state=payload.state, region=payload.region,
        description=payload.description, fabric=payload.fabric, colors=payload.colors, sizes=payload.sizes,
        rating=payload.rating, reviews=payload.reviews, in_stock=payload.inStock, season=payload.season,
        is_featured=payload.isFeatured, seller_id=payload.sellerId, seller_name=payload.sellerName,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product_to_out(product)


@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles(UserRole.admin, UserRole.shopkeeper)),
):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    field_map = {
        "name": "name", "price": "price", "originalPrice": "original_price", "image": "image",
        "category": "category", "state": "state", "region": "region", "description": "description",
        "fabric": "fabric", "colors": "colors", "sizes": "sizes", "rating": "rating", "reviews": "reviews",
        "inStock": "in_stock", "season": "season", "isFeatured": "is_featured",
        "sellerId": "seller_id", "sellerName": "seller_name",
    }
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, field_map[key], value)

    db.commit()
    db.refresh(product)
    return product_to_out(product)


@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles(UserRole.admin, UserRole.shopkeeper)),
):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Block deletion if this product has real order history — deleting it
    # would either crash (FK constraint) or silently corrupt past orders.
    has_orders = db.query(OrderItem).filter(OrderItem.product_id == product_id).first()
    if has_orders:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a product that appears in existing orders. "
                   "Set it out of stock instead to hide it from new purchases.",
        )

    # Stale references in carts/wishlists are safe to clean up automatically —
    # nobody's order history depends on these.
    db.query(CartItem).filter(CartItem.product_id == product_id).delete()
    db.query(WishlistItem).filter(WishlistItem.product_id == product_id).delete()

    db.delete(product)
    db.commit()
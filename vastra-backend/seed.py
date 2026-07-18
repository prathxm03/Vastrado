"""
Run with: python seed.py
Populates the database with a few sample products and an admin user
so you can test the API immediately.
"""
from app.database import SessionLocal, Base, engine
from app.models.product import Product
from app.models.user import User, UserRole
from app.core.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if not db.query(User).filter(User.email == "admin@vastra.com").first():
    admin = User(
        name="Admin",
        email="admin@vastra.com",
        hashed_password=hash_password("admin123"),
        role=UserRole.admin,
    )
    db.add(admin)

if db.query(Product).count() == 0:
    products = [
        Product(
            name="Banarasi Silk Saree",
            price=15999,
            original_price=19999,
            image="https://images.example.com/banarasi-silk-saree.jpg",
            category="Saree",
            state="Uttar Pradesh",
            region="North",
            description="Handwoven Banarasi silk saree with intricate zari work.",
            fabric="Silk",
            colors=["Red", "Gold"],
            sizes=["Free Size"],
            rating=4.7,
            reviews=128,
            in_stock=True,
            season="Wedding",
            is_featured=True,
        ),
        Product(
            name="Kanjeevaram Silk Saree",
            price=22999,
            image="https://images.example.com/kanjeevaram-saree.jpg",
            category="Saree",
            state="Tamil Nadu",
            region="South",
            description="Traditional Kanjeevaram silk saree with temple border.",
            fabric="Silk",
            colors=["Green", "Maroon"],
            sizes=["Free Size"],
            rating=4.8,
            reviews=94,
            in_stock=True,
            season="Wedding",
            is_featured=True,
        ),
        Product(
            name="Rajasthani Bandhani Suit",
            price=4999,
            image="https://images.example.com/bandhani-suit.jpg",
            category="Suit",
            state="Rajasthan",
            region="West",
            description="Cotton Bandhani print suit set, perfect for daily festive wear.",
            fabric="Cotton",
            colors=["Yellow", "Pink"],
            sizes=["S", "M", "L", "XL"],
            rating=4.3,
            reviews=52,
            in_stock=True,
            season="Summer",
        ),
    ]
    db.add_all(products)

db.commit()
db.close()
print("Seed complete. Admin login: admin@vastra.com / admin123")
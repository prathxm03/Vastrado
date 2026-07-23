from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models
from app.database import Base, engine
from app.routers import auth, cart, newsletter, orders, products, users, wishlist

# Creates tables if they don't exist yet. Without this, a fresh database
# (e.g. a new clone of this repo, or a fresh deploy) has no tables at all
# and every request fails with "no such table: users".
from app.core.config import settings

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Vastra Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list or ["*"],
    allow_origin_regex=r"http://localhost:\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(wishlist.router)
app.include_router(orders.router)
app.include_router(users.router)
app.include_router(newsletter.router)


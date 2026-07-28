from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from slowapi.errors import RateLimitExceeded

from app import models
from app.core.config import settings
from app.core.limiter import limiter
from app.database import Base, engine
from app.routers import auth, cart, newsletter, orders, payments, products, uploads, users, wishlist

Base.metadata.create_all(bind=engine)


app = FastAPI(title="Vastra Backend")
app.state.limiter = limiter

app.mount("/static", StaticFiles(directory="app/static"), name="static")


def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many attempts, please try again in a minute"},
    )


app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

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
app.include_router(payments.router)
app.include_router(uploads.router)





from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.limiter import limiter
from app.core.security import create_access_token, get_current_user, hash_password, verify_password
from app.database import get_db
from app.models.user import User
from app.schemas.user import AuthResponse, LoginRequest, SignupRequest, UserOut, user_to_out

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=AuthResponse)
@limiter.limit("3/minute")
def signup(request: Request, payload: SignupRequest, db: Session = Depends(get_db)) -> AuthResponse:
	existing_user = db.query(User).filter(User.email == payload.email).first()
	if existing_user is not None:
		raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="An account with this email already exists")

	user = User(
		name=payload.name,
		email=payload.email,
		hashed_password=hash_password(payload.password),
	)
	db.add(user)
	db.commit()
	db.refresh(user)

	token = create_access_token(user.id)
	return AuthResponse(user=user_to_out(user), token=token)


@router.post("/login", response_model=AuthResponse)
@limiter.limit("5/minute")
def login(request: Request, payload: LoginRequest, db: Session = Depends(get_db)) -> AuthResponse:
	user = db.query(User).filter(User.email == payload.email).first()
	if user is None or not verify_password(payload.password, user.hashed_password):
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

	token = create_access_token(user.id)
	return AuthResponse(user=user_to_out(user), token=token)



@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)) -> UserOut:
	return user_to_out(current_user)


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)) -> dict[str, str]:
	# JWTs are stateless, so there is nothing to invalidate server-side yet.
	return {"detail": "Logged out"}

from pydantic import BaseModel, ConfigDict


class Address(BaseModel):
    street: str
    city: str
    state: str
    pincode: str


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str | None = None
    avatar: str | None = None
    role: str
    address: Address | None = None

    model_config = ConfigDict(from_attributes=True)


class UpdateUserRoleRequest(BaseModel):
    role: str


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str
    role: str | None = None


class UpdateProfileRequest(BaseModel):
    name: str | None = None
    phone: str | None = None
    address: Address | None = None


class AuthResponse(BaseModel):
    user: UserOut
    token: str


def user_to_out(user) -> UserOut:
    street = getattr(user, "address_street", None) or ""
    city = getattr(user, "address_city", None) or ""
    state = getattr(user, "address_state", None) or ""
    pincode = getattr(user, "address_pincode", None) or ""

    address = None
    if any([street, city, state, pincode]):
        address = Address(street=street, city=city, state=state, pincode=pincode)

    role = getattr(user, "role", None)
    if hasattr(role, "value"):
        role = role.value

    return UserOut(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=getattr(user, "phone", None),
        avatar=getattr(user, "avatar", None),
        role=role,
        address=address,
    )


__all__ = [
    "Address",
    "UserOut",
    "SignupRequest",
    "LoginRequest",
    "UpdateProfileRequest",
    "AuthResponse",
    "user_to_out",
]

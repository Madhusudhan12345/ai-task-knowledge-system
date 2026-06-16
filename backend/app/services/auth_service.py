from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, Role
from app.core.security import verify_password, hash_password, create_access_token
from app.schemas.schemas import LoginRequest, TokenResponse, UserCreate
from app.services.log_service import log_action


def login_user(request: LoginRequest, db: Session) -> TokenResponse:
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token({"sub": str(user.id), "role": user.role.name})
    log_action(db, user.id, "login", {"email": user.email})
    return TokenResponse(
        access_token=token,
        user_id=user.id,
        role=user.role.name,
        name=user.name,
    )


def register_user(data: UserCreate, db: Session) -> User:
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    role = db.query(Role).filter(Role.name == data.role).first()
    if not role:
        raise HTTPException(status_code=400, detail=f"Role '{data.role}' not found")
    user = User(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role_id=role.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.schemas import LoginRequest, TokenResponse, UserCreate, UserOut
from app.services.auth_service import login_user, register_user

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    return login_user(request, db)


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: UserCreate, db: Session = Depends(get_db)):
    """Public registration — defaults to 'user' role."""
    user = register_user(data, db)
    return UserOut(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role.name,
        created_at=user.created_at,
    )

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.security import require_user, require_admin
from app.models.user import User
from app.schemas.schemas import SearchResponse, AnalyticsOut
from app.services.search_service import semantic_search
from app.services.analytics_service import get_analytics

search_router = APIRouter(prefix="/search", tags=["Search"])
analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])


@search_router.get("", response_model=SearchResponse)
def search_documents(
    q: str = Query(..., min_length=1, description="Search query"),
    top_k: int = Query(5, ge=1, le=20, description="Number of results"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user),
):
    return semantic_search(q, top_k, current_user.id, db)


@analytics_router.get("", response_model=AnalyticsOut)
def analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user),
):
    return get_analytics(db)

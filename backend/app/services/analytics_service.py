from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.task import Task, TaskStatus
from app.models.document import Document
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.schemas.schemas import AnalyticsOut


def get_analytics(db: Session) -> AnalyticsOut:
    total_tasks = db.query(func.count(Task.id)).scalar()
    completed = db.query(func.count(Task.id)).filter(Task.status == TaskStatus.completed).scalar()
    pending = db.query(func.count(Task.id)).filter(Task.status == TaskStatus.pending).scalar()
    in_progress = db.query(func.count(Task.id)).filter(Task.status == TaskStatus.in_progress).scalar()
    total_docs = db.query(func.count(Document.id)).scalar()
    total_users = db.query(func.count(User.id)).scalar()

    # Top 5 most searched queries
    top_searches_raw = (
        db.query(
            ActivityLog.metadata_["query"].as_string().label("query"),
            func.count().label("count"),
        )
        .filter(ActivityLog.action == "search")
        .filter(ActivityLog.metadata_["query"].as_string() != None)
        .group_by(ActivityLog.metadata_["query"].as_string())
        .order_by(func.count().desc())
        .limit(5)
        .all()
    )
    top_searches = [{"query": r.query, "count": r.count} for r in top_searches_raw]

    return AnalyticsOut(
        total_tasks=total_tasks,
        completed_tasks=completed,
        pending_tasks=pending,
        in_progress_tasks=in_progress,
        total_documents=total_docs,
        total_users=total_users,
        top_searches=top_searches,
    )

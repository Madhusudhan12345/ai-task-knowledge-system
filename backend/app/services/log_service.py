from sqlalchemy.orm import Session
from app.models.activity_log import ActivityLog


def log_action(db: Session, user_id: int, action: str, metadata: dict = None):
    """Log a user action to the activity_logs table."""
    entry = ActivityLog(user_id=user_id, action=action, metadata_=metadata or {})
    db.add(entry)
    db.commit()

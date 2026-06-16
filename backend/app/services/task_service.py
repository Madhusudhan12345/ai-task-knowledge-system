from typing import Optional, List
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.task import Task, TaskStatus
from app.models.user import User
from app.schemas.schemas import TaskCreate, TaskUpdate, TaskOut
from app.services.log_service import log_action


def _enrich(task: Task) -> TaskOut:
    out = TaskOut(
        id=task.id,
        title=task.title,
        description=task.description,
        status=task.status,
        assigned_to=task.assigned_to,
        created_by=task.created_by,
        assignee_name=task.assignee.name if task.assignee else None,
        creator_name=task.creator.name if task.creator else None,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )
    return out


def get_tasks(
    db: Session,
    status: Optional[TaskStatus] = None,
    assigned_to: Optional[int] = None,
    created_by: Optional[int] = None,
) -> List[TaskOut]:
    query = db.query(Task)
    if status:
        query = query.filter(Task.status == status)
    if assigned_to:
        query = query.filter(Task.assigned_to == assigned_to)
    if created_by:
        query = query.filter(Task.created_by == created_by)
    tasks = query.order_by(Task.created_at.desc()).all()
    return [_enrich(t) for t in tasks]


def get_task(task_id: int, db: Session) -> TaskOut:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return _enrich(task)


def create_task(data: TaskCreate, creator_id: int, db: Session) -> TaskOut:
    if data.assigned_to:
        user = db.query(User).filter(User.id == data.assigned_to).first()
        if not user:
            raise HTTPException(status_code=404, detail="Assigned user not found")
    task = Task(
        title=data.title,
        description=data.description,
        assigned_to=data.assigned_to,
        created_by=creator_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    log_action(db, creator_id, "task_create", {"task_id": task.id, "title": task.title})
    return _enrich(task)


def update_task_status(
    task_id: int, data: TaskUpdate, user: User, db: Session
) -> TaskOut:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Users can only update tasks assigned to them; admins can update any
    if user.role.name != "admin" and task.assigned_to != user.id:
        raise HTTPException(status_code=403, detail="You can only update your own tasks")

    old_status = task.status
    task.status = data.status
    db.commit()
    db.refresh(task)
    log_action(
        db,
        user.id,
        "task_update",
        {"task_id": task_id, "from": old_status, "to": data.status},
    )
    return _enrich(task)


def delete_task(task_id: int, admin_id: int, db: Session):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    log_action(db, admin_id, "task_delete", {"task_id": task_id})

from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.security import require_admin, require_user, get_current_user
from app.models.task import TaskStatus
from app.models.user import User
from app.schemas.schemas import TaskCreate, TaskUpdate, TaskOut
from app.services import task_service

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get("", response_model=List[TaskOut])
def list_tasks(
    status: Optional[TaskStatus] = Query(None, description="Filter by status"),
    assigned_to: Optional[int] = Query(None, description="Filter by assignee user ID"),
    created_by: Optional[int] = Query(None, description="Filter by creator user ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user),
):
    # Regular users only see their own tasks
    if current_user.role.name == "user":
        assigned_to = current_user.id
    return task_service.get_tasks(db, status=status, assigned_to=assigned_to, created_by=created_by)


@router.get("/{task_id}", response_model=TaskOut)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user),
):
    return task_service.get_task(task_id, db)


@router.post("", response_model=TaskOut, status_code=201)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return task_service.create_task(data, admin.id, db)


@router.patch("/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int,
    data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user),
):
    return task_service.update_task_status(task_id, data, current_user, db)


@router.delete("/{task_id}", status_code=204)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    task_service.delete_task(task_id, admin.id, db)

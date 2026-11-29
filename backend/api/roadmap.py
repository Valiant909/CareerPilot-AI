
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from backend.database import get_db
from backend.models.student import Student
from backend.models.roadmap import RoadmapTask

router = APIRouter(prefix="/api/roadmap", tags=["Learning Roadmap"])


class TaskCreate(BaseModel):
    student_id: int
    week: int
    title: str
    description: Optional[str] = None
    category: Optional[str] = "Learning"


class TaskUpdate(BaseModel):
    completed: bool


@router.post("/generate")
def generate_roadmap(data: TaskCreate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(
        Student.id == data.student_id
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    task = RoadmapTask(**data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)

    return {
        "message": "Roadmap task created",
        "task_id": task.id,
        "title": task.title
    }


@router.get("/{student_id}")
def get_roadmap(student_id: int, db: Session = Depends(get_db)):
    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    tasks = db.query(RoadmapTask).filter(
        RoadmapTask.student_id == student_id
    ).order_by(RoadmapTask.week, RoadmapTask.id).all()

    total = len(tasks)
    completed = sum(1 for task in tasks if task.completed)

    return {
        "student_id": student_id,
        "total_tasks": total,
        "completed_tasks": completed,
        "progress": round((completed / total) * 100) if total else 0,
        "tasks": tasks
    }


@router.put("/task/{task_id}")
def update_task(
    task_id: int,
    data: TaskUpdate,
    db: Session = Depends(get_db)
):
    task = db.query(RoadmapTask).filter(
        RoadmapTask.id == task_id
    ).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    task.completed = data.completed
    db.commit()
    db.refresh(task)

    return {
        "message": "Task updated",
        "task_id": task.id,
        "completed": task.completed
    }

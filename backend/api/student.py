
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from backend.database import get_db
from backend.models.student import Student

router = APIRouter(prefix="/api/students", tags=["Students"])


class StudentCreate(BaseModel):
    name: str
    email: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    semester: Optional[int] = None
    cgpa: Optional[float] = None
    interests: Optional[str] = None
    skills: Optional[str] = None
    career_goal: Optional[str] = None
    learning_style: Optional[str] = None


@router.post("/")
def create_student(data: StudentCreate, db: Session = Depends(get_db)):
    if data.email:
        existing = db.query(Student).filter(Student.email == data.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

    student = Student(**data.model_dump())
    db.add(student)
    db.commit()
    db.refresh(student)

    return {
        "message": "Student profile created successfully",
        "student_id": student.id,
        "name": student.name
    }


@router.get("/")
def get_students(db: Session = Depends(get_db)):
    return db.query(Student).all()

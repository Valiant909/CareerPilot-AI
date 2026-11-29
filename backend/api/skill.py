
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional

from backend.database import get_db
from backend.models.skill import Skill
from backend.models.student import Student

router = APIRouter(prefix="/api/skills", tags=["Skill Tracker"])


class SkillCreate(BaseModel):
    student_id: int
    skill_name: str
    current_level: str = "Beginner"
    progress: int = Field(default=0, ge=0, le=100)
    status: str = "Learning"


class SkillUpdate(BaseModel):
    current_level: Optional[str] = None
    progress: Optional[int] = Field(default=None, ge=0, le=100)
    status: Optional[str] = None


@router.post("/")
def add_skill(data: SkillCreate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(
        Student.id == data.student_id
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    skill = Skill(**data.model_dump())
    db.add(skill)
    db.commit()
    db.refresh(skill)

    return {
        "message": "Skill added successfully",
        "skill_id": skill.id,
        "skill_name": skill.skill_name,
        "progress": skill.progress
    }


@router.get("/{student_id}")
def get_skills(student_id: int, db: Session = Depends(get_db)):
    return db.query(Skill).filter(
        Skill.student_id == student_id
    ).all()


@router.put("/{skill_id}")
def update_skill(
    skill_id: int,
    data: SkillUpdate,
    db: Session = Depends(get_db)
):
    skill = db.query(Skill).filter(
        Skill.id == skill_id
    ).first()

    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")

    updates = data.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(skill, key, value)

    db.commit()
    db.refresh(skill)

    return {
        "message": "Skill updated successfully",
        "skill_id": skill.id,
        "progress": skill.progress,
        "status": skill.status
    }

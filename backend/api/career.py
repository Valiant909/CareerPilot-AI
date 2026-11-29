
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.student import Student
from backend.services.ai_service import generate_career_guidance

router = APIRouter(prefix="/api/career", tags=["Career Intelligence"])


@router.get("/analyze/{student_id}")
def analyze_career(student_id: int, db: Session = Depends(get_db)):

    student = db.query(Student).filter(Student.id == student_id).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student_data = {
        "name": student.name,
        "college": student.college,
        "degree": student.degree,
        "branch": student.branch,
        "semester": student.semester,
        "cgpa": student.cgpa,
        "interests": student.interests,
        "skills": student.skills,
        "career_goal": student.career_goal,
        "learning_style": student.learning_style
    }

    try:
        result = generate_career_guidance(student_data)
        if "error" in result:
            raise HTTPException(status_code=503, detail=result["error"])
        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

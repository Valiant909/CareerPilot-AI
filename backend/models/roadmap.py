
from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, DateTime
from datetime import datetime

from backend.database import Base


class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        nullable=False
    )

    week = Column(Integer, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(String(500))
    category = Column(String(100))
    completed = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)

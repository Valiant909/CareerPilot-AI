
from sqlalchemy import Column, Integer, String, Float, Text
from backend.database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=True)
    college = Column(String(150))
    degree = Column(String(100))
    branch = Column(String(100))
    semester = Column(Integer)
    cgpa = Column(Float)
    interests = Column(Text)
    skills = Column(Text)
    career_goal = Column(String(150))
    learning_style = Column(String(100))

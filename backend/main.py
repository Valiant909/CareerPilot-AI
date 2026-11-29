
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import engine, Base
from backend.models import Student
from backend.api.student import router as student_router
from backend.api.career import router as career_router
from backend.api.skill import router as skill_router
from backend.api.roadmap import router as roadmap_router

app = FastAPI(
    title="CareerPilot AI",
    description="Your Personal AI-Powered Student Growth Ecosystem",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(student_router)
app.include_router(career_router)
app.include_router(skill_router)
app.include_router(roadmap_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to CareerPilot AI",
        "status": "Running",
        "platform": "Student Growth Ecosystem"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "CareerPilot AI"
    }

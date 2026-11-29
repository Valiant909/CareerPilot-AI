
# ✦ CareerPilot AI
### Your Personal AI-Powered Student Growth Ecosystem

CareerPilot AI is a student-focused career development platform designed to bring academic information, technical skills, career guidance, and learning progress into one unified ecosystem.

Instead of using disconnected tools to manage career preparation, students can build their profile, track skills, explore career guidance, and follow a structured learning roadmap.

## 🎯 Problem Statement

Students often struggle to connect their academic background, technical skills, projects, and career goals into a clear development plan.

Career information is scattered across multiple platforms, making it difficult to identify skill gaps and track progress.

## 💡 Our Solution

CareerPilot AI provides a centralized platform that helps students:

- Build and maintain a student profile.
- Track technical skills and proficiency.
- Receive career guidance based on their profile.
- Follow a structured learning roadmap.
- Track roadmap completion and learning progress.

## 🚀 Key Features

### 1. Student Profile
- Academic and personal career information.
- College, degree, branch, semester, and CGPA.
- Interests, skills, and career goals.

### 2. Skill Tracking
- Add technical skills.
- Select proficiency levels.
- Track skill progress.

### 3. Career Intelligence
- Profile-based career assessment.
- Career recommendations.
- Guidance based on student information.

### 4. Learning Roadmap
- Week-wise learning tasks.
- Task completion tracking.
- Overall progress percentage.

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| AI Integration | Google Gemini API |
| API Testing | FastAPI Swagger UI |

## 🧠 AI Integration

CareerPilot AI integrates Google's Gemini API for career guidance.

A profile-based fallback mechanism is also included to maintain basic career guidance functionality when the AI service is temporarily unavailable.

## 📂 Project Structure

```text
CareerPilot-AI/
├── backend/
│   ├── api/
│   ├── models/
│   ├── services/
│   ├── database.py
│   ├── config.py
│   └── main.py
├── frontend/
│   ├── css/
│   ├── js/
│   └── index.html
├── database/
├── uploads/
├── .gitignore
├── requirements.txt
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Valiant909/CareerPilot-AI.git
cd CareerPilot-AI
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file in the project root and configure your Gemini API key using the variable expected by `backend/config.py`.

Never upload your API key to GitHub.

### 6. Start the backend

```bash
python -m uvicorn backend.main:app --reload
```

Backend API:
http://127.0.0.1:8000

API Documentation:
http://127.0.0.1:8000/docs

### 7. Start the frontend

Open another terminal:

```bash
cd frontend
python -m http.server 5500
```

Open:
http://localhost:5500

## 🔌 Main API Modules

- `/api/students/` — Student profile management.
- `/api/skills/` — Skill tracking.
- `/api/career/analyze/{student_id}` — Career analysis.
- `/api/roadmap/` — Learning roadmap management.
- `/health` — Backend health check.

## 🔮 Future Scope

- Resume and certificate management.
- Document-based skill verification.
- Project and internship recommendations.
- Adaptive learning plans based on student progress.
- AI-powered career opportunity matching.
- Personalized progress analytics.

## 👩‍💻 Project Information

**Project:** CareerPilot AI  
**Developer:** Monika Jaysawal  
**Domain:** Artificial Intelligence | EdTech | Career Development

---

*CareerPilot AI — Your Growth, Your Future.*

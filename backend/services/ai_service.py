
from google import genai
from backend.config import GEMINI_API_KEY


def generate_fallback_report(student):
    name = student.get("name") or "Student"
    goal = student.get("career_goal") or "Software Engineer"
    skills = student.get("skills") or "Not provided"
    interests = student.get("interests") or "Not provided"
    semester = student.get("semester") or "Not provided"
    cgpa = student.get("cgpa")

    return f"""
# CareerPilot Career Assessment

## 1. Student Profile

- **Name:** {name}
- **Semester:** {semester}
- **CGPA:** {cgpa if cgpa is not None else "Not provided"}
- **Current Skills:** {skills}
- **Interests:** {interests}
- **Career Goal:** {goal}

## 2. Recommended Career Paths

1. **{goal}**
   - Directly aligned with your stated career goal.
   - Build the foundational skills required for this role.
   - Complete practical projects to demonstrate your abilities.

2. **Backend Developer**
   - A possible complementary path for building APIs and software systems.
   - Explore databases, backend frameworks and deployment.

3. **Full-Stack Developer**
   - Can connect your technical interests with complete application development.
   - Learn frontend, backend and database integration.

## 3. Skill Gap Analysis

- **Programming:** Review your existing skills and practice problem solving.
- **Technical Foundations:** Strengthen data structures, algorithms and databases.
- **Career Skills:** Learn Git, GitHub and software development workflows.
- **Practical Experience:** Build projects and document your contributions.

Note: These are suggested areas to assess, not verified skill deficiencies.

## 4. Personalized 30-Day Roadmap

**Week 1 — Foundation**
- Review your current programming skills.
- Identify important skills required for {goal}.
- Set daily learning targets.

**Week 2 — Technical Development**
- Learn one important technology related to {goal}.
- Practice coding exercises.
- Create a small working application.

**Week 3 — Project Building**
- Develop a practical portfolio project.
- Use GitHub to track your work.
- Test and improve your application.

**Week 4 — Career Readiness**
- Complete your project documentation.
- Update your GitHub profile.
- Prepare your resume and identify relevant opportunities.

## 5. Suggested Portfolio Projects

1. **Career Skill Tracker**
   - Track skills, learning progress and career goals.

2. **Smart Student Dashboard**
   - Display academic details, projects and progress.

3. **Career Opportunity Platform**
   - Organize internships, projects and learning opportunities.

## 6. Immediate Next Actions

1. Identify the top five skills required for {goal}.
2. Select one skill to learn first.
3. Start a practical mini-project.
4. Maintain your GitHub activity.
5. Review your progress every week.

---

**Report Type:** Profile-based fallback assessment.
**AI Service:** Temporarily unavailable.
**Important:** Recommendations are preliminary and should be refined when AI analysis becomes available.
"""


def generate_career_guidance(student_data):

    if not GEMINI_API_KEY:
        return {
            "career_guidance": generate_fallback_report(student_data),
            "model_used": "CareerPilot Profile-Based Fallback"
        }

    client = genai.Client(api_key=GEMINI_API_KEY)

    prompt = f"""
    You are CareerPilot AI, a professional career mentor.

    Student profile:
    {student_data}

    Give a concise personalized report with:
    1. Three suitable career paths and reasons.
    2. Skill gap analysis.
    3. Four-week learning roadmap.
    4. Three practical portfolio projects.
    5. Five immediate next actions.

    Use only provided facts. Never invent skills, CGPA or experience.
    Clearly mark missing information.
    Keep the report under 500 words.
    Use Markdown headings and bullet points.
    """

    models = ["gemini-3.8-flash", "gemini-3.7-flash"]

    for model in models:
        try:
            print(f"Trying AI model: {model}")

            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config={
                    "http_options": {"timeout": 12000}
                }
            )

            if response.text:
                return {
                    "career_guidance": response.text,
                    "model_used": model
                }

        except Exception as e:
            print(f"{model} failed: {e}")

    print("Using CareerPilot profile-based fallback.")

    return {
        "career_guidance": generate_fallback_report(student_data),
        "model_used": "CareerPilot Profile-Based Fallback"
    }

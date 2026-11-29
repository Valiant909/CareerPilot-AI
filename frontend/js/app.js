
const API_URL = "http://127.0.0.1:8000";

const profileForm = document.getElementById("profileForm");
const resultBox = document.getElementById("result");
const loading = document.getElementById("loading");
const submitBtn = document.getElementById("submitBtn");

const skillForm = document.getElementById("skillForm");
const skillsList = document.getElementById("skillsList");
const skillMessage = document.getElementById("skillMessage");

let currentStudentId = localStorage.getItem("careerPilotStudentId") || "11";


// Safe HTML display
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// Convert AI Markdown into readable HTML
function formatAIReport(markdown) {
    const lines = markdown.split("\n");
    let html = "";
    let listOpen = false;

    function closeList() {
        if (listOpen) {
            html += "</ul>";
            listOpen = false;
        }
    }

    function cleanText(text) {
        return escapeHTML(text)
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/\*(.*?)\*/g, "<em>$1</em>")
            .replace(/`(.*?)`/g, "<code>$1</code>");
    }

    lines.forEach(line => {
        line = line.trim();

        if (!line) {
            closeList();
            return;
        }

        if (line.startsWith("### ")) {
            closeList();
            html += `<h3>${cleanText(line.replace(/^###\s*/, ""))}</h3>`;
        }
        else if (line.startsWith("## ")) {
            closeList();
            html += `<h2>${cleanText(line.replace(/^##\s*/, ""))}</h2>`;
        }
        else if (line.startsWith("# ")) {
            closeList();
            html += `<h2>${cleanText(line.replace(/^#\s*/, ""))}</h2>`;
        }
        else if (/^[-*•]\s/.test(line) || /^\d+\.\s/.test(line)) {
            if (!listOpen) {
                html += '<ul class="report-list">';
                listOpen = true;
            }

            const item = line
                .replace(/^[-*•]\s*/, "")
                .replace(/^\d+\.\s*/, "");

            html += `<li>${cleanText(item)}</li>`;
        }
        else {
            closeList();
            html += `<p>${cleanText(line)}</p>`;
        }
    });

    closeList();
    return html;
}


// Save profile and generate AI report
profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent = "Saving Profile...";
    loading.classList.remove("hidden");

    resultBox.innerHTML = `
        <div class="empty-state">
            <h3>CareerPilot AI is working...</h3>
            <p>Analysing your profile and preparing recommendations.</p>
        </div>
    `;

    const profile = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim() || null,
        college: document.getElementById("college").value.trim() || null,
        degree: document.getElementById("degree").value.trim() || null,
        branch: document.getElementById("branch").value.trim() || null,
        semester: Number(document.getElementById("semester").value) || null,
        cgpa: Number(document.getElementById("cgpa").value) || null,
        career_goal: document.getElementById("career_goal").value.trim() || null,
        interests: document.getElementById("interests").value.trim() || null,
        skills: document.getElementById("skills").value.trim() || null,
        learning_style: document.getElementById("learning_style").value.trim() || null
    };

    try {
        const profileResponse = await fetch(`${API_URL}/api/students/`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(profile)
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            throw new Error(profileData.detail || "Profile creation failed");
        }

        currentStudentId = profileData.student_id;
        localStorage.setItem("careerPilotStudentId", currentStudentId);

        document.getElementById("profileStatus").textContent = "Completed";
        submitBtn.textContent = "Generating AI Report...";

        const aiResponse = await fetch(
            `${API_URL}/api/career/analyze/${currentStudentId}`
        );

        const aiData = await aiResponse.json();

        if (!aiResponse.ok) {
            throw new Error(aiData.detail || "AI analysis failed");
        }

        document.getElementById("analysisStatus").textContent = "Generated";
        document.getElementById("roadmapStatus").textContent = "Ready";

        resultBox.innerHTML = `
            <div class="ai-result-heading">
                <p class="eyebrow">CAREERPILOT AI REPORT</p>
                <h3>Your Personalized Career Intelligence Report</h3>
                <p class="report-source">
                    ${aiData.model_used === "CareerPilot Profile-Based Fallback"
                        ? "Profile-Based Assessment · AI temporarily unavailable"
                        : "AI-Powered Personalized Assessment"}
                </p>
            </div>

            <div class="ai-content">
                ${formatAIReport(aiData.career_guidance || "No analysis generated.")}
            </div>
        `;

        await loadSkills();
        await loadRoadmap();

        document.getElementById("analysis").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        resultBox.innerHTML = `
            <div class="error-message">
                <h3>Something went wrong</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    } finally {
        loading.classList.add("hidden");
        submitBtn.disabled = false;
        submitBtn.textContent = "Save Profile & Generate AI Analysis →";
    }
});


// Display skills
function renderSkills(skills) {
    if (!skills.length) {
        skillsList.innerHTML = `
            <div class="empty-state">
                <h3>No skills added yet</h3>
                <p>Add your first skill to start tracking progress.</p>
            </div>
        `;
        return;
    }

    skillsList.innerHTML = skills.map(skill => `
        <div class="skill-card">
            <div class="skill-card-header">
                <div>
                    <h3>${escapeHTML(skill.skill_name)}</h3>
                    <p>${escapeHTML(skill.current_level)} · ${escapeHTML(skill.status)}</p>
                </div>
                <strong>${skill.progress}%</strong>
            </div>

            <div class="skill-progress-track">
                <div class="skill-progress-fill"
                     style="width: ${Math.min(100, Math.max(0, skill.progress))}%">
                </div>
            </div>

            <div class="skill-update">
                <label>
                    Update progress (%)
                    <input
                        type="number"
                        class="progress-input"
                        min="0"
                        max="100"
                        value="${skill.progress}"
                        data-id="${skill.id}"
                    >
                </label>

                <button
                    type="button"
                    class="update-skill-btn"
                    data-id="${skill.id}">
                    Update
                </button>
            </div>
        </div>
    `).join("");
}


// Get skills from backend
async function loadSkills() {
    if (!currentStudentId) {
        skillsList.innerHTML = `
            <div class="empty-state">
                <h3>Create your profile first</h3>
                <p>Your saved skills will appear here.</p>
            </div>
        `;
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/skills/${currentStudentId}`
        );

        if (!response.ok) {
            throw new Error("Could not load skills");
        }

        const skills = await response.json();
        renderSkills(skills);

    } catch (error) {
        skillMessage.textContent = error.message;
    }
}


// Add a new skill
skillForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentStudentId) {
        skillMessage.textContent = "Please save your student profile first.";
        return;
    }

    const skillData = {
        student_id: Number(currentStudentId),
        skill_name: document.getElementById("skillName").value.trim(),
        current_level: document.getElementById("skillLevel").value,
        progress: Number(document.getElementById("skillProgress").value),
        status: "Learning"
    };

    try {
        const response = await fetch(`${API_URL}/api/skills/`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(skillData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Could not add skill");
        }

        skillMessage.textContent = "Skill added successfully!";

        skillForm.reset();
        document.getElementById("skillProgress").value = 0;

        await loadSkills();

    } catch (error) {
        skillMessage.textContent = error.message;
    }
});


// Update skill progress
skillsList.addEventListener("click", async (event) => {
    const button = event.target.closest(".update-skill-btn");

    if (!button) return;

    const skillId = button.dataset.id;
    const progressInput = skillsList.querySelector(
        `.progress-input[data-id="${skillId}"]`
    );

    const progress = Number(progressInput.value);

    if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
        skillMessage.textContent = "Progress must be between 0 and 100.";
        return;
    }

    try {
        button.disabled = true;

        const response = await fetch(`${API_URL}/api/skills/${skillId}`, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                progress: progress,
                status: progress === 100 ? "Completed" : "Learning"
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Progress update failed");
        }

        skillMessage.textContent = "Progress updated successfully!";
        await loadSkills();

    } catch (error) {
        skillMessage.textContent = error.message;
    } finally {
        button.disabled = false;
    }
});


// Restore saved student session when page reloads
if (currentStudentId) {
    document.getElementById("profileStatus").textContent = "Completed";
    loadSkills();
}

const roadmapTasks = document.getElementById("roadmapTasks");
const roadmapMessage = document.getElementById("roadmapMessage");


// Starter roadmap based on student's career goal
function createStarterTasks(goal) {
    return [
        {
            week: 1,
            title: "Strengthen Programming Fundamentals",
            description: `Practice programming basics and problem solving for your ${goal} career goal.`,
            category: "Foundation"
        },
        {
            week: 1,
            title: "Practice Data Structures and Algorithms",
            description: "Solve beginner-level coding problems and understand arrays, strings and basic data structures.",
            category: "Coding"
        },
        {
            week: 2,
            title: "Learn Core Technical Concepts",
            description: `Study the essential technologies and concepts required for ${goal}.`,
            category: "Technical Skills"
        },
        {
            week: 2,
            title: "Build a Mini Practical Project",
            description: "Create a small working application using the technologies you have learned.",
            category: "Project"
        },
        {
            week: 3,
            title: "Build a Portfolio Project",
            description: "Develop a practical project that demonstrates your technical abilities.",
            category: "Project"
        },
        {
            week: 3,
            title: "Use Git and GitHub",
            description: "Upload your project, write a README and maintain a clean repository.",
            category: "Career Skills"
        },
        {
            week: 4,
            title: "Prepare Your Technical Portfolio",
            description: "Document your projects, skills and achievements in your portfolio.",
            category: "Portfolio"
        },
        {
            week: 4,
            title: "Prepare for Career Opportunities",
            description: "Update your resume, practice interview questions and explore relevant internships.",
            category: "Career Readiness"
        }
    ];
}


// Create starter tasks if student has no roadmap
async function generateStarterRoadmap() {
    const goal =
        document.getElementById("career_goal").value.trim() ||
        "Software Engineer";

    const tasks = createStarterTasks(goal);

    for (const task of tasks) {
        const response = await fetch(`${API_URL}/api/roadmap/generate`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                student_id: Number(currentStudentId),
                ...task
            })
        });

        if (!response.ok) {
            throw new Error("Could not generate roadmap tasks");
        }
    }
}


// Display roadmap
function renderRoadmap(data) {
    const tasks = data.tasks || [];

    document.getElementById("roadmapProgress").textContent =
        `${data.progress}%`;

    document.getElementById("roadmapTaskCount").textContent =
        `${data.completed_tasks} of ${data.total_tasks} tasks completed`;

    document.getElementById("roadmapProgressFill").style.width =
        `${data.progress}%`;

    if (!tasks.length) {
        roadmapTasks.innerHTML = `
            <div class="empty-state">
                <h3>No roadmap tasks available</h3>
                <p>Your learning plan will appear here.</p>
            </div>
        `;
        return;
    }

    const weeks = {};

    tasks.forEach(task => {
        if (!weeks[task.week]) {
            weeks[task.week] = [];
        }
        weeks[task.week].push(task);
    });

    roadmapTasks.innerHTML = Object.entries(weeks).map(([week, weekTasks]) => `
        <div class="roadmap-week">
            <div class="roadmap-week-heading">
                <h3>Week ${week}</h3>
                <span>
                    ${weekTasks.filter(task => task.completed).length}
                    / ${weekTasks.length} completed
                </span>
            </div>

            ${weekTasks.map(task => `
                <label class="roadmap-task ${task.completed ? "completed" : ""}">
                    <input
                        type="checkbox"
                        class="roadmap-checkbox"
                        data-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                    >

                    <span class="roadmap-task-content">
                        <strong>${escapeHTML(task.title)}</strong>
                        <small>${escapeHTML(task.description || "")}</small>
                        <span class="roadmap-category">
                            ${escapeHTML(task.category || "Learning")}
                        </span>
                    </span>
                </label>
            `).join("")}
        </div>
    `).join("");
}


// Load roadmap from database
async function loadRoadmap() {
    if (!currentStudentId) {
        return;
    }

    try {
        let response = await fetch(
            `${API_URL}/api/roadmap/${currentStudentId}`
        );

        if (!response.ok) {
            throw new Error("Could not load roadmap");
        }

        let data = await response.json();

        // Generate starter roadmap only once
        if (data.total_tasks === 0) {
            roadmapMessage.textContent = "Preparing your learning roadmap...";

            await generateStarterRoadmap();

            response = await fetch(
                `${API_URL}/api/roadmap/${currentStudentId}`
            );

            if (!response.ok) {
                throw new Error("Could not retrieve generated roadmap");
            }

            data = await response.json();
        }

        renderRoadmap(data);
        roadmapMessage.textContent = "Your learning progress is saved.";

    } catch (error) {
        roadmapMessage.textContent = error.message;
    }
}


// Save task completion
roadmapTasks.addEventListener("change", async (event) => {
    const checkbox = event.target.closest(".roadmap-checkbox");

    if (!checkbox) return;

    const taskId = checkbox.dataset.id;

    checkbox.disabled = true;
    roadmapMessage.textContent = "Updating your progress...";

    try {
        const response = await fetch(
            `${API_URL}/api/roadmap/task/${taskId}`,
            {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    completed: checkbox.checked
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Could not update task");
        }

        await loadRoadmap();

    } catch (error) {
        checkbox.checked = !checkbox.checked;
        roadmapMessage.textContent = error.message;
    } finally {
        checkbox.disabled = false;
    }
});


// Restore roadmap when dashboard is refreshed
if (currentStudentId) {
    loadRoadmap();
}
currentStudentId = "11";

fetch("http://127.0.0.1:8000/api/roadmap/11")
    .then(response => response.json())
    .then(data => {
        renderRoadmap(data);
        document.getElementById("roadmapMessage").textContent =
            "Roadmap loaded successfully!";
    })
    .catch(error => {
        document.getElementById("roadmapMessage").textContent =
            error.message;
    });
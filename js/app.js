/**
 * Main Application Orchestrator, SPA Router, and DOM View Controller
 */

import { initializeAuth, getCurrentUser, registerUser, loginUser, logoutUser, updateUserStats, getUserProfileResume, markResumeUploaded } from "./auth.js";
import { getSavedResumeData, simulateResumeParsing, getScoreColor } from "./resume.js";
import { startInterview, getActiveSession, resetActiveSession, formatDuration, speakQuestion, stopSpeechSynthesis, startSessionTimer, startVoiceSimulation, stopVoiceSimulation, submitAnswer, compileSessionFeedback } from "./interview.js";
import { getSessionHistory, saveSessionToHistory, renderAnnotatedTranscript, generateFeedbackChartSVG } from "./feedback.js";
import { ROLES } from "./mockData.js";
import { renderEvaluationCard } from "./evaluation.js";

// Global DOM references
const VIEWS = {
  login: document.getElementById("view-login"),
  dashboard: document.getElementById("view-dashboard"),
  resume: document.getElementById("view-resume"),
  practice: document.getElementById("view-practice"),
  feedback: document.getElementById("view-feedback"),
  profile: document.getElementById("view-profile")
};

const SIDEBAR = document.getElementById("app-sidebar");
const MOBILE_TOGGLE = document.getElementById("mobile-menu-toggle");
const USER_DISPLAY_NAME = document.getElementById("user-display-name");
const USER_ROLE_TITLE = document.getElementById("user-role-title");
const LOGOUT_BTN = document.getElementById("logout-btn");
const NAV_LINKS = document.querySelectorAll(".nav-link");

/**
 * Initialize Platform
 */
const init = () => {
  initializeAuth();
  setupEventListeners();

  // Setup Mozilla PDF.js Global Worker Src
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
  }

  handleRouting();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

/**
 * Global Router monitoring hash changes
 */
window.addEventListener("hashchange", handleRouting);

function handleRouting() {
  const hash = window.location.hash || "#dashboard";
  const user = getCurrentUser();

  // Route guarding - restrict dashboard & app actions to logged in users
  if (!user && hash !== "#login") {
    window.location.hash = "#login";
    return;
  }

  if (user && hash === "#login") {
    window.location.hash = "#dashboard";
    return;
  }

  // Update Nav visual indicators
  NAV_LINKS.forEach(link => {
    if (link.getAttribute("href") === hash) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Reset any active practice setups if leaving practice view
  if (hash !== "#practice") {
    resetActiveSession();
  }

  // Hide sidebar on mobile when navigating
  SIDEBAR.classList.remove("open");

  // Show selected view
  Object.keys(VIEWS).forEach(viewName => {
    const viewEl = VIEWS[viewName];
    if (viewEl) {
      if (`#${viewName}` === hash) {
        viewEl.classList.remove("hidden");
        viewEl.classList.add("fade-in");
        triggerViewInit(viewName);
      } else {
        viewEl.classList.add("hidden");
        viewEl.classList.remove("fade-in");
      }
    }
  });
}

/**
 * Initialize modules dynamic values per view
 */
function triggerViewInit(viewName) {
  const user = getCurrentUser();
  if (user) {
    USER_DISPLAY_NAME.textContent = user.name;
    USER_ROLE_TITLE.textContent = ROLES[user.role]?.title || "Candidate";
    document.body.classList.add("logged-in");
  } else {
    document.body.classList.remove("logged-in");
  }

  switch (viewName) {
    case "dashboard":
      initDashboard();
      break;
    case "resume":
      initResumeView();
      break;
    case "practice":
      initPracticeView();
      break;
    case "feedback":
      initFeedbackView();
      break;
    case "login":
      initLoginView();
      break;
    case "profile":
      initProfileView();
      break;
  }
}

/**
 * Global Event Bindings
 */
function setupEventListeners() {
  // Mobile drawer trigger
  if (MOBILE_TOGGLE) {
    MOBILE_TOGGLE.addEventListener("click", () => {
      SIDEBAR.classList.toggle("open");
    });
  }

  // Close sidebar overlay clicking outside
  document.addEventListener("click", (e) => {
    if (window.innerWidth <= 1024 && SIDEBAR.classList.contains("open") && !SIDEBAR.contains(e.target) && !MOBILE_TOGGLE.contains(e.target)) {
      SIDEBAR.classList.remove("open");
    }
  });

  // Logout routine
  if (LOGOUT_BTN) {
    LOGOUT_BTN.addEventListener("click", (e) => {
      e.preventDefault();
      logoutUser();
      showToast("Logged out successfully.", "info");
      window.location.hash = "#login";
    });
  }

  // Handle forms submits
  setupAuthFormEvents();
  setupResumeEvents();
  setupPracticeEvents();
}

/**
 * Custom Toast Alerts System
 */
export function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type} fade-in`;

  let icon = "info-circle";
  if (type === "success") icon = "check-circle";
  if (type === "error") icon = "exclamation-triangle";
  if (type === "warning") icon = "exclamation-circle";

  toast.innerHTML = `
    <i class="feather-icon feather-${icon}"></i>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Auto remove toast
  setTimeout(() => {
    toast.style.animation = "slideOut 0.3s forwards";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/**
 * Module 1: Auth view controls
 */
function initLoginView() {
  const cardLogin = document.getElementById("auth-login-card");
  const cardRegister = document.getElementById("auth-register-card");
  const toReg = document.getElementById("switch-to-register");
  const toLog = document.getElementById("switch-to-login");

  if (toReg && cardLogin && cardRegister) {
    toReg.addEventListener("click", (e) => {
      e.preventDefault();
      cardLogin.classList.add("hidden");
      cardRegister.classList.remove("hidden");
    });
  }

  if (toLog && cardLogin && cardRegister) {
    toLog.addEventListener("click", (e) => {
      e.preventDefault();
      cardRegister.classList.add("hidden");
      cardLogin.classList.remove("hidden");
    });
  }
}

function setupAuthFormEvents() {
  const formLogin = document.getElementById("login-form");
  const formRegister = document.getElementById("register-form");

  if (formLogin) {
    formLogin.addEventListener("submit", async (e) => {
      e.preventDefault();
      const userVal = document.getElementById("login-username").value;
      const passVal = document.getElementById("login-password").value;
      const res = await loginUser(userVal, passVal);
      if (res.success) {
        showToast(res.message, "success");
        window.location.hash = "#dashboard";
      } else {
        showToast(res.message, "error");
      }
    });
  }

  if (formRegister) {
    formRegister.addEventListener("submit", async (e) => {
      e.preventDefault();
      const userVal = document.getElementById("reg-username").value;
      const nameVal = document.getElementById("reg-fullname").value;
      const emailVal = document.getElementById("reg-email").value;
      const passVal = document.getElementById("reg-password").value;
      const roleVal = document.getElementById("reg-role").value;

      const res = await registerUser(userVal, nameVal, emailVal, passVal, roleVal);
      if (res.success) {
        showToast(res.message, "success");
        window.location.hash = "#dashboard";
      } else {
        showToast(res.message, "error");
      }
    });
  }
}

/**
 * Module 2: Dashboard — drives all 6 widgets
 */
function initDashboard() {
  const user = getCurrentUser();
  if (!user) return;

  // ── Greeting ──────────────────────────────────────────────
  const greetingEl = document.getElementById("dashboard-greeting");
  if (greetingEl) {
    const h = new Date().getHours();
    const prefix = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    greetingEl.textContent = `${prefix}, ${user.name}!`;
  }

  // ── Top Stats Row ─────────────────────────────────────────
  const history = getSessionHistory();
  document.getElementById("stat-interviews").textContent = user.stats.interviewsCompleted || history.length || 0;
  document.getElementById("stat-avg-score").textContent = user.stats.avgScore ? `${user.stats.avgScore}%` : "—";
  document.getElementById("stat-hours").textContent = user.stats.hoursPracticed ? `${user.stats.hoursPracticed}h` : "0h";

  const resumeStateEl = document.getElementById("stat-resume");
  if (resumeStateEl) {
    if (user.stats.resumeUploaded) {
      resumeStateEl.innerHTML = '<span class="status-badge success"><i class="feather-check"></i> Optimized</span>';
    } else {
      resumeStateEl.innerHTML = '<span class="status-badge alert"><i class="feather-alert-triangle"></i> Pending</span>';
    }
  }

  // ── Helper: animate SVG gauge ─────────────────────────────
  function animateGauge(gaugeId, numId, unitId, badgeId, value, color) {
    const circumference = 2 * Math.PI * 50; // r=50
    const gaugeEl = document.getElementById(gaugeId);
    const numEl = document.getElementById(numId);
    const unitEl = document.getElementById(unitId);
    const badgeEl = document.getElementById(badgeId);
    if (!gaugeEl || !numEl) return;

    if (value === null || value === undefined) {
      numEl.textContent = "—";
      numEl.classList.add("loading");
      if (unitEl) unitEl.textContent = "";
      return;
    }

    numEl.classList.remove("loading");
    const offset = circumference - (value / 100) * circumference;
    gaugeEl.style.strokeDashoffset = offset;
    numEl.textContent = value;
    if (unitEl) unitEl.textContent = "%";

    // Colour the number
    if (value >= 80) { numEl.className = "gauge-number score-high"; }
    else if (value >= 60) { numEl.className = "gauge-number score-mid"; }
    else { numEl.className = "gauge-number score-low"; }

    // Badge label
    if (badgeEl) {
      if (value >= 80) { badgeEl.textContent = "Excellent"; badgeEl.className = "score-widget-badge good"; }
      else if (value >= 60) { badgeEl.textContent = "Average"; badgeEl.className = "score-widget-badge average"; }
      else { badgeEl.textContent = "Needs Work"; badgeEl.className = "score-widget-badge needs-work"; }
    }
  }

  // ── Widget 1–4: Score Gauges ──────────────────────────────
  // Pull scores from resume data & session history averages
  const resumeData = getSavedResumeData ? getSavedResumeData() : null;
  const resumeScore = resumeData ? resumeData.atsScore : null;

  // Compute averages from history for Technical, HR, Communication
  let techAvg = null, hrAvg = null, commAvg = null;
  if (history.length > 0) {
    const recent = history.slice(0, 5); // last 5 sessions
    const avg = (key) => {
      const vals = recent.filter(s => s.categories && s.categories[key] != null).map(s => s.categories[key]);
      return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
    };
    techAvg = avg("technicalDepth") ?? avg("technical") ?? (recent[0]?.score ? Math.round(recent[0].score * 1.05) : null);
    hrAvg = avg("answerStructure") ?? avg("hr") ?? (recent[0]?.score ? Math.round(recent[0].score * 0.95) : null);
    commAvg = avg("communicationPolish") ?? avg("communication") ?? (recent[0]?.score ? Math.round(recent[0].score) : null);

    // Cap at 100
    if (techAvg) techAvg = Math.min(techAvg, 100);
    if (hrAvg) hrAvg = Math.min(hrAvg, 100);
    if (commAvg) commAvg = Math.min(commAvg, 100);
  }

  // Trigger gauge animations (with slight stagger for premium feel)
  setTimeout(() => animateGauge("gauge-resume", "gauge-num-resume", "gauge-unit-resume", "badge-resume", resumeScore, "var(--indigo-500)"), 80);
  setTimeout(() => animateGauge("gauge-technical", "gauge-num-technical", "gauge-unit-technical", "badge-technical", techAvg, "var(--purple-500)"), 200);
  setTimeout(() => animateGauge("gauge-hr", "gauge-num-hr", "gauge-unit-hr", "badge-hr", hrAvg, "var(--emerald-500)"), 320);
  setTimeout(() => animateGauge("gauge-comm", "gauge-num-comm", "gauge-unit-comm", "badge-comm", commAvg, "var(--amber-500)"), 440);

  // ── Widget 5: Interview History ───────────────────────────
  const historyList = document.getElementById("dashboard-history-list");
  if (historyList) {
    if (history.length === 0) {
      historyList.innerHTML = `
        <div class="history-empty-state">
          <div class="upload-icon" style="width:56px;height:56px;margin:0 auto 16px;font-size:1.5rem;">
            <i class="feather-inbox"></i>
          </div>
          <p>No interview sessions recorded yet.<br>Start your first practice session to track your progress.</p>
          <a href="#practice" class="btn primary btn-sm" style="display:inline-flex;">
            <i class="feather-play"></i> Start Practice
          </a>
        </div>`;
    } else {
      historyList.innerHTML = history.slice(0, 6).map(session => {
        const sc = session.score;
        let scoreBorderColor = sc >= 80 ? "var(--emerald-500)" : sc >= 60 ? "var(--amber-500)" : "var(--rose-500)";
        let scoreTextColor = scoreBorderColor;

        const typeKey = (session.type || "mixed").toLowerCase();
        let typeCls = "mixed";
        if (typeKey.includes("technical")) typeCls = "technical";
        else if (typeKey.includes("behavioral") || typeKey.includes("hr")) typeCls = "behavioral";

        return `
          <div class="history-item">
            <div class="history-meta">
              <div class="history-role">${session.roleTitle || "Interview Session"}</div>
              <div class="history-session-sub">${session.difficulty || "Mixed"} level</div>
            </div>
            <div class="history-date">${session.date || "—"}</div>
            <div class="history-duration"><i class="feather-clock"></i>${session.duration || "—"}</div>
            <div>
              <span class="history-score-pill" style="border-color:${scoreBorderColor};color:${scoreTextColor};">
                ${sc}%
              </span>
            </div>
            <div>
              <span class="history-type-badge ${typeCls}">${session.type || "Mixed"}</span>
            </div>
            <div>
              <button class="btn secondary btn-sm view-feedback-btn" data-id="${session.id}" style="padding:6px 12px;font-size:0.78rem;">
                Review
              </button>
            </div>
          </div>`;
      }).join("");

      // Bind review buttons
      historyList.querySelectorAll(".view-feedback-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-id");
          const session = history.find(h => h.id === id);
          if (session) {
            localStorage.setItem("ai_prep_active_feedback", JSON.stringify(session));
            window.location.hash = "#feedback";
          }
        });
      });
    }
  }

  // ── Widget 6: Recommended Practice Areas ─────────────────
  const practiceList = document.getElementById("practice-areas-list");
  if (practiceList) {
    // Derive recommendations: areas where scores are lowest (or not yet practiced)
    const practiceAreas = [
      {
        name: "System Design",
        icon: "feather-layers",
        iconBg: "rgba(99,102,241,0.15)",
        iconColor: "var(--indigo-500)",
        score: techAvg !== null ? Math.max(0, techAvg - 12) : null,
        priority: techAvg !== null && techAvg < 70 ? "high" : techAvg !== null && techAvg < 85 ? "medium" : "low",
        barColor: "var(--indigo-500)",
        action: "#practice"
      },
      {
        name: "Behavioral & STAR Method",
        icon: "feather-users",
        iconBg: "rgba(168,85,247,0.15)",
        iconColor: "var(--purple-500)",
        score: hrAvg !== null ? Math.max(0, hrAvg - 5) : null,
        priority: hrAvg !== null && hrAvg < 70 ? "high" : hrAvg !== null && hrAvg < 85 ? "medium" : "low",
        barColor: "var(--purple-500)",
        action: "#practice"
      },
      {
        name: "Communication Clarity",
        icon: "feather-message-square",
        iconBg: "rgba(245,158,11,0.15)",
        iconColor: "var(--amber-500)",
        score: commAvg,
        priority: commAvg !== null && commAvg < 70 ? "high" : commAvg !== null && commAvg < 85 ? "medium" : "low",
        barColor: "var(--amber-500)",
        action: "#practice"
      },
      {
        name: "Resume ATS Keywords",
        icon: "feather-file-text",
        iconBg: "rgba(16,185,129,0.15)",
        iconColor: "var(--emerald-500)",
        score: resumeScore,
        priority: !resumeScore ? "high" : resumeScore < 70 ? "high" : resumeScore < 85 ? "medium" : "low",
        barColor: "var(--emerald-500)",
        action: "#resume"
      },
      {
        name: "Data Structures & Algorithms",
        icon: "feather-cpu",
        iconBg: "rgba(244,63,94,0.15)",
        iconColor: "var(--rose-500)",
        score: techAvg !== null ? Math.max(0, techAvg - 18) : null,
        priority: "medium",
        barColor: "var(--rose-500)",
        action: "#practice"
      }
    ];

    // Sort: high → medium → low priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    practiceAreas.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    practiceList.innerHTML = practiceAreas.map((area, i) => {
      const pct = area.score !== null ? area.score : 0;
      const displayPct = area.score !== null ? `${pct}%` : "—";
      return `
        <a href="${area.action}" class="practice-area-card" style="text-decoration:none;" id="practice-area-${i}">
          <div class="practice-area-header">
            <div class="practice-area-info">
              <div class="practice-area-icon" style="background:${area.iconBg};">
                <i class="${area.icon}" style="color:${area.iconColor};font-size:0.9rem;"></i>
              </div>
              <div class="practice-area-name">${area.name}</div>
            </div>
            <span class="practice-area-priority priority-${area.priority}">
              ${area.priority === "high" ? "⚡ Focus" : area.priority === "medium" ? "Improve" : "Maintain"}
            </span>
          </div>
          <div class="practice-area-bar-wrap">
            <div class="practice-area-bar">
              <div class="practice-area-bar-fill" id="pabar-${i}"
                style="width:0%;background:${area.barColor};"></div>
            </div>
            <span class="practice-area-pct">${displayPct}</span>
          </div>
        </a>`;
    }).join("");

    // Animate progress bars with stagger
    practiceAreas.forEach((area, i) => {
      const pct = area.score !== null ? area.score : 0;
      setTimeout(() => {
        const barEl = document.getElementById(`pabar-${i}`);
        if (barEl) barEl.style.width = `${pct}%`;
      }, 300 + i * 100);
    });
  }
}


/**
 * Module 3: Resume upload controls
 */
function initResumeView() {
  const currentResume = getSavedResumeData();
  const formSection = document.getElementById("resume-upload-section");
  const analysisSection = document.getElementById("resume-analysis-results");

  if (currentResume) {
    formSection.classList.add("hidden");
    analysisSection.classList.remove("hidden");
    renderResumeAnalysis(currentResume);
  } else {
    formSection.classList.remove("hidden");
    analysisSection.classList.add("hidden");
  }
}

function setupResumeEvents() {
  const dropZone = document.getElementById("resume-drop-zone");
  const fileInput = document.getElementById("resume-file-input");
  const uploadProgress = document.getElementById("resume-upload-progress");
  const progressText = document.getElementById("progress-status-text");
  const progressBar = document.getElementById("progress-bar-fill");
  const resetBtn = document.getElementById("reset-resume-btn");

  if (dropZone && fileInput) {
    dropZone.addEventListener("click", () => fileInput.click());

    // Drag-over styling
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });

    ["dragleave", "drop"].forEach(event => {
      dropZone.addEventListener(event, () => dropZone.classList.remove("dragover"));
    });

    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      const files = e.dataTransfer.files;
      if (files.length > 0) handleResumeFile(files[0]);
    });

    fileInput.addEventListener("change", () => {
      if (fileInput.files.length > 0) handleResumeFile(fileInput.files[0]);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      const user = getCurrentUser();
      localStorage.removeItem(`ai_prep_resume_data_${user.username}`);
      markResumeUploaded(false);
      initResumeView();
    });
  }

  async function handleResumeFile(file) {
    const validExtensions = [".pdf", ".docx", ".txt"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(ext)) {
      showToast("Unsupported format. Please upload PDF, DOCX or TXT files.", "error");
      return;
    }

    // Toggle loader visual state
    dropZone.classList.add("hidden");
    uploadProgress.classList.remove("hidden");

    const runSimulateFallback = async (fallbackText = "") => {
      try {
        const results = await simulateResumeParsing(file.name, ext, (label, percent) => {
          progressText.textContent = label;
          progressBar.style.width = `${percent}%`;
        }, fallbackText);

        showToast("Resume analyzed & profile initialized successfully!", "success");
        initResumeView();
      } catch (err) {
        showToast("Error processing resume. Try again.", "error");
        dropZone.classList.remove("hidden");
        uploadProgress.classList.add("hidden");
      }
    };

    if (ext === ".pdf" && window.pdfjsLib) {
      const reader = new FileReader();
      reader.onload = async function () {
        try {
          progressText.textContent = "Extracting text from PDF pages...";
          progressBar.style.width = "15%";

          const typedarray = new Uint8Array(this.result);
          const pdf = await window.pdfjsLib.getDocument(typedarray).promise;
          let fullText = "";

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(" ");
            fullText += pageText + "\n";

            const percent = 15 + Math.round((i / pdf.numPages) * 15);
            progressText.textContent = `Extracting text: Page ${i} of ${pdf.numPages}...`;
            progressBar.style.width = `${percent}%`;
          }

          // Trigger simulated analyzer passing actual text!
          await runSimulateFallback(fullText);
        } catch (e) {
          console.warn("Failed to extract actual PDF text, running standard parser simulation...", e);
          await runSimulateFallback();
        }
      };
      reader.onerror = () => runSimulateFallback();
      reader.readAsArrayBuffer(file);
    } else {
      // General fallback for docx/txt
      await runSimulateFallback();
    }
  }
}

function renderResumeAnalysis(data) {
  // Scorer Dial gauge anims
  const scoreNum = document.getElementById("ats-score-num");
  const scoreDial = document.getElementById("ats-score-dial");
  scoreNum.textContent = data.atsScore;
  scoreNum.style.color = getScoreColor(data.atsScore);

  // Calculate dash offset for circular gauge
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (data.atsScore / 100) * circumference;
  scoreDial.style.strokeDasharray = circumference;
  scoreDial.style.strokeDashoffset = offset;
  scoreDial.style.stroke = getScoreColor(data.atsScore);

  // Overall critique
  document.getElementById("ats-rating-badge").textContent = data.structureRating;
  document.getElementById("ats-rating-badge").className = `status-badge ${data.atsScore >= 80 ? 'success' : 'alert'}`;
  document.getElementById("ats-critique-text").textContent = data.critique.overall;
  document.getElementById("ats-formatting-text").textContent = data.critique.formatting;

  // Identified Skills list tags
  const skillsList = document.getElementById("ats-skills-identified");
  skillsList.innerHTML = data.skillsIdentified.map(s => `
    <span class="skill-tag text-emerald"><i class="feather-check"></i> ${s}</span>
  `).join("");

  // Missing Skills/Keywords gap
  const missingList = document.getElementById("ats-skills-missing");
  missingList.innerHTML = data.missingKeywords.map(m => `
    <span class="skill-tag text-rose"><i class="feather-x"></i> ${m}</span>
  `).join("");

  // Before / After bullet points editor
  const bulletRevisions = document.getElementById("resume-bullet-revisions");
  bulletRevisions.innerHTML = data.critique.bullets.map(b => `
    <div class="bullet-revision-card glass-card">
      <div class="bullet-before">
        <span class="badge badge-rose">Original</span>
        <p class="bullet-text">${b.original}</p>
      </div>
      <div class="bullet-divider">
        <i class="feather-chevrons-down"></i>
      </div>
      <div class="bullet-after">
        <span class="badge badge-emerald"><i class="feather-zap"></i> Optimized AI Bullet</span>
        <p class="bullet-text">${b.improved}</p>
      </div>
    </div>
  `).join("");
}

/**
 * Module 4: Interview simulator views
 */
function initPracticeView() {
  const active = getActiveSession();

  const configCard = document.getElementById("practice-config-card");
  const arenaCard = document.getElementById("practice-arena-card");

  if (active) {
    configCard.classList.add("hidden");
    arenaCard.classList.remove("hidden");
    setupArenaUI();
  } else {
    configCard.classList.remove("hidden");
    arenaCard.classList.add("hidden");
    // Pre-populate configured user default values
    const user = getCurrentUser();
    if (user && document.getElementById("practice-role")) {
      document.getElementById("practice-role").value = user.role;
    }
  }
}

function setupPracticeEvents() {
  const startBtn = document.getElementById("start-practice-btn");
  const endBtn = document.getElementById("end-session-btn");
  const inputAns = document.getElementById("answer-input-text");
  const voiceRecordBtn = document.getElementById("mic-action-btn");
  const submitAnsBtn = document.getElementById("submit-answer-btn");
  const speakQuestionBtn = document.getElementById("speak-question-btn");
  const hintBtn = document.getElementById("question-hint-btn");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      const config = {
        role: document.getElementById("practice-role").value,
        type: document.getElementById("practice-type").value,
        difficulty: document.getElementById("practice-difficulty").value,
        questionCount: parseInt(document.getElementById("practice-qcount").value),
        answerMode: document.querySelector('input[name="practice-mode"]:checked').value
      };

      startInterview(config);
      showToast("Interview Session Started!", "success");
      initPracticeView();
    });
  }

  if (endBtn) {
    endBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to end this interview? Your progress will not be saved.")) {
        resetActiveSession();
        initPracticeView();
      }
    });
  }

  if (speakQuestionBtn) {
    speakQuestionBtn.addEventListener("click", () => {
      const session = getActiveSession();
      if (!session) return;

      const q = session.questions[session.currentIndex].question;
      const speakerIcon = speakQuestionBtn.querySelector("i");

      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        stopSpeechSynthesis();
        speakerIcon.className = "feather-volume-2";
      } else {
        speakerIcon.className = "feather-volume-x";
        speakQuestion(q, () => {
          // Boundary callbacks if needed or toggle visual active states
        });

        // Auto reset speaker icon when speaking finishes
        const checkSpeechInterval = setInterval(() => {
          if (!window.speechSynthesis || !window.speechSynthesis.speaking) {
            speakerIcon.className = "feather-volume-2";
            clearInterval(checkSpeechInterval);
          }
        }, 500);
      }
    });
  }

  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      const session = getActiveSession();
      if (!session) return;
      const q = session.questions[session.currentIndex];
      alert(`[AI Assistant Hint]\n\n${q.hint}`);
    });
  }

  if (voiceRecordBtn) {
    voiceRecordBtn.addEventListener("click", () => {
      const isRecording = voiceRecordBtn.classList.contains("recording");
      const waveform = document.getElementById("voice-visual-waveform");
      const subLabel = document.getElementById("mic-record-sublabel");

      if (!isRecording) {
        // Start recording simulator
        voiceRecordBtn.classList.add("recording");
        if (waveform) waveform.classList.remove("hidden");
        voiceRecordBtn.innerHTML = '<i class="feather-square"></i> Stop';
        if (subLabel) subLabel.textContent = "Processing speech-to-text...";
        inputAns.value = "";
        inputAns.disabled = true;

        startVoiceSimulation(
          (text) => {
            inputAns.value = text;
            triggerInputWordCount(text);
          },
          () => {
            // Stop naturally after speech scripts deplete
            stopRecordingSession();
          }
        );
      } else {
        stopRecordingSession();
      }
    });
  }

  function stopRecordingSession() {
    voiceRecordBtn.classList.remove("recording");
    const waveform = document.getElementById("voice-visual-waveform");
    const subLabel = document.getElementById("mic-record-sublabel");

    if (waveform) waveform.classList.add("hidden");
    voiceRecordBtn.innerHTML = '<i class="feather-mic"></i> Start Speaking';
    if (subLabel) subLabel.textContent = "Press start to transcribe your answer via voice simulator.";
    inputAns.disabled = false;
    stopVoiceSimulation();
  }

  if (inputAns) {
    inputAns.addEventListener("input", () => triggerInputWordCount(inputAns.value));
  }

  function triggerInputWordCount(text) {
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const counter = document.getElementById("answer-words-count");
    if (counter) counter.textContent = `${wordCount} words`;
  }

  if (submitAnsBtn) {
    submitAnsBtn.addEventListener("click", () => {
      const session = getActiveSession();
      if (!session) return;

      const text = inputAns.value.trim();
      if (!text || text.length < 10) {
        showToast("Please provide a more substantive response (minimum 10 characters).", "warning");
        return;
      }

      // Stop speech synthesizer if speaking
      stopSpeechSynthesis();

      // Submit
      const { sessionComplete, nextQuestion } = submitAnswer(text);

      // Reset text inputs
      inputAns.value = "";
      document.getElementById("answer-words-count").textContent = "0 words";

      // Reset voice buttons just in case
      voiceRecordBtn.classList.remove("recording");
      const waveform = document.getElementById("voice-visual-waveform");
      if (waveform) waveform.classList.add("hidden");
      voiceRecordBtn.innerHTML = '<i class="feather-mic"></i> Start Speaking';
      stopVoiceSimulation();

      if (sessionComplete) {
        showToast("Session Complete! Analysing results...", "success");
        processFinishedInterview();
      } else {
        setupArenaUI();
      }
    });
  }
}

function setupArenaUI() {
  const session = getActiveSession();
  if (!session) return;

  const currentQ = session.questions[session.currentIndex];

  // Update indexes
  document.getElementById("practice-q-index").textContent = `Question ${session.currentIndex + 1} of ${session.questions.length}`;

  // Render question text
  const qTextEl = document.getElementById("practice-q-text");
  qTextEl.textContent = currentQ.question;
  qTextEl.className = "question-prompt font-outfit fade-in";

  // Setup input panel modes
  const voicePanel = document.getElementById("arena-voice-recorder");
  const textPanel = document.getElementById("arena-text-input");
  const micSublabel = document.getElementById("mic-record-sublabel");

  if (session.answerMode === "voice") {
    voicePanel.classList.remove("hidden");
    textPanel.classList.remove("hidden"); // still show textarea for correction
    if (micSublabel) micSublabel.textContent = "Press start to transcribe your answer via voice simulator.";
  } else {
    voicePanel.classList.add("hidden");
    textPanel.classList.remove("hidden");
  }

  // Update progress bar width
  const progressPercent = ((session.currentIndex) / session.questions.length) * 100;
  document.getElementById("practice-progress-fill").style.width = `${progressPercent}%`;

  // Start general stopwatch timer if first question
  if (session.currentIndex === 0 && !session.timerInterval) {
    const timerLabel = document.getElementById("practice-timer");
    startSessionTimer((secs) => {
      timerLabel.textContent = formatDuration(secs);
    });
  }

  // Try to automatically trigger speaking of question
  speakQuestion(currentQ.question);
}

function processFinishedInterview() {
  const feedbackData = compileSessionFeedback();
  if (feedbackData) {
    // Save to user history database
    saveSessionToHistory(feedbackData);
    // Update dashboard statistics
    updateUserStats(feedbackData.score, feedbackData.elapsedSeconds / 60);

    // Save as active feedback payload and redirect
    localStorage.setItem("ai_prep_active_feedback", JSON.stringify(feedbackData));

    resetActiveSession();
    window.location.hash = "#feedback";
  }
}

/**
 * Module 5: Detailed Feedback views
 */
function initFeedbackView() {
  const feedbackStr = localStorage.getItem("ai_prep_active_feedback");
  const activeReportEl = document.getElementById("feedback-active-report");
  const errorReportEl = document.getElementById("feedback-empty-state");

  if (feedbackStr) {
    activeReportEl.classList.remove("hidden");
    errorReportEl.classList.add("hidden");
    renderFeedbackReport(JSON.parse(feedbackStr));
  } else {
    activeReportEl.classList.add("hidden");
    errorReportEl.classList.remove("hidden");
  }
}

function renderFeedbackReport(data) {
  // Title & Headers
  document.getElementById("feedback-role-title").textContent = data.roleTitle;
  document.getElementById("feedback-date-label").textContent = `${data.date} • ${data.type}`;
  document.getElementById("feedback-duration-label").textContent = `Duration: ${data.duration}`;

  // Scorer Badge gauge
  const scoreEl = document.getElementById("feedback-score-radial");
  scoreEl.textContent = `${data.score}%`;
  scoreEl.style.color = getScoreColor(data.score);

  const outerBorder = document.getElementById("feedback-score-border");
  if (outerBorder) {
    outerBorder.style.borderColor = getScoreColor(data.score);
  }

  // Analysis description
  document.getElementById("feedback-overall-critique").textContent = data.feedback.overall;

  // Categories bars
  const cats = data.feedback.categories;
  updateCategoryProgress("bar-technical", cats.technical);
  updateCategoryProgress("bar-structure", cats.structure);
  updateCategoryProgress("bar-delivery", cats.delivery);
  updateCategoryProgress("bar-communication", cats.communication);

  function updateCategoryProgress(id, val) {
    const fill = document.getElementById(`${id}-fill`);
    const txt = document.getElementById(`${id}-text`);
    if (fill && txt) {
      fill.style.width = `${val}%`;
      fill.style.backgroundColor = getScoreColor(val);
      txt.textContent = `${val}%`;
    }
  }

  // Renders visual SVG Spider Chart
  const svgContainer = document.getElementById("feedback-svg-chart-container");
  if (svgContainer) {
    svgContainer.innerHTML = generateFeedbackChartSVG(cats);
  }

  // Strengths list
  const strengthsList = document.getElementById("feedback-strengths-list");
  strengthsList.innerHTML = data.feedback.strengths.map(s => `
    <li><i class="feather-check text-emerald"></i> <span>${s}</span></li>
  `).join("");

  // Improvements list
  const improvementsList = document.getElementById("feedback-improvements-list");
  improvementsList.innerHTML = data.feedback.improvements.map(i => `
    <li><i class="feather-arrow-up-right text-rose"></i> <span>${i}</span></li>
  `).join("");

  // Renders interactive transcripts
  const transcriptTimeline = document.getElementById("feedback-transcript-timeline");
  transcriptTimeline.innerHTML = data.feedback.transcript.map((t, idx) => {
    const isYou = t.speaker === "You";
    const avatar = isYou ? "U" : "AI";
    const bubbleClass = isYou ? "bubble-you" : "bubble-interviewer";
    const textRender = isYou ? renderAnnotatedTranscript(t.text) : t.text;

    let evalCardHtml = "";
    if (isYou && data.feedback.perQuestion) {
      const qIdx = Math.floor(idx / 2);
      const qEval = data.feedback.perQuestion[qIdx];
      if (qEval) {
        evalCardHtml = `
          <div class="eval-btn-container" style="margin-top: 12px; width: 100%;">
            <button class="toggle-eval-btn" data-index="${qIdx}">
              <i class="feather-zap"></i> View AI Answer Evaluation
            </button>
            <div class="eval-report-collapsible hidden" id="eval-report-${qIdx}" style="margin-top: 12px; width: 100%;">
              ${renderEvaluationCard(qEval)}
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="transcript-bubble-wrapper ${isYou ? 'user-align' : ''}">
        <div class="transcript-avatar ${isYou ? 'bg-indigo' : 'bg-purple'}">${avatar}</div>
        <div class="transcript-bubble glass-card ${bubbleClass}">
          <h5 class="speaker-label">${t.speaker}</h5>
          <p class="speaker-text">${textRender}</p>
          ${evalCardHtml}
        </div>
      </div>
    `;
  }).join("");

  // Setup click handlers for evaluation toggle buttons
  const toggleButtons = transcriptTimeline.querySelectorAll(".toggle-eval-btn");
  toggleButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const qIdx = btn.getAttribute("data-index");
      const reportDiv = document.getElementById(`eval-report-${qIdx}`);
      if (reportDiv) {
        const isHidden = reportDiv.classList.contains("hidden");
        if (isHidden) {
          reportDiv.classList.remove("hidden");
          btn.innerHTML = `<i class="feather-chevron-up"></i> Hide AI Answer Evaluation`;
          btn.classList.add("active");
        } else {
          reportDiv.classList.add("hidden");
          btn.innerHTML = `<i class="feather-zap"></i> View AI Answer Evaluation`;
          btn.classList.remove("active");
        }
      }
    });
  });

  // Suggested resources
  const resourcesList = document.getElementById("feedback-resources-list");
  resourcesList.innerHTML = data.feedback.suggestedResources.map(r => `
    <a href="${r.link}" class="resource-card glass-card">
      <div class="resource-icon"><i class="feather-book-open"></i></div>
      <div class="resource-meta">
        <h5>${r.title}</h5>
        <span>Skill Development Course • Free access</span>
      </div>
      <i class="feather-chevron-right"></i>
    </a>
  `).join("");
}

/**
 * Module 6: User Profile view controls
 */
function initProfileView() {
  const profile = getUserProfileResume();
  const emptyState = document.getElementById("profile-empty-state");
  const activeDetails = document.getElementById("profile-active-details");

  if (!profile) {
    emptyState.classList.remove("hidden");
    activeDetails.classList.add("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  activeDetails.classList.remove("hidden");

  const user = getCurrentUser();

  // Banner details
  document.getElementById("prof-name").textContent = user.name;
  document.getElementById("prof-email").innerHTML = `<i class="feather-mail"></i> ${user.email}`;
  document.getElementById("prof-role-badge").innerHTML = `<i class="feather-briefcase"></i> ${ROLES[user.role]?.title || "Candidate"}`;

  // Set avatar initials
  const initials = user.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  document.getElementById("prof-avatar").textContent = initials;

  // File widget details
  document.getElementById("prof-resume-name").innerHTML = `<i class="feather-file-text"></i> ${profile.fileName}`;
  document.getElementById("prof-resume-score").textContent = `ATS Compatibility Score: ${profile.atsScore}%`;

  // Skills chips tags
  const skillsList = document.getElementById("profile-skills-tags");
  skillsList.innerHTML = profile.skills.map(s => `
    <span class="skill-tag text-emerald"><i class="feather-check"></i> ${s}</span>
  `).join("");

  // Experience timeline list
  const experienceTimeline = document.getElementById("profile-experience-timeline");
  experienceTimeline.innerHTML = profile.experience.map(exp => `
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="timeline-header">
        <div class="timeline-title-group">
          <h4>${exp.title}</h4>
          <div class="timeline-company">${exp.company}</div>
        </div>
        <span class="timeline-date-tag">${exp.date}</span>
      </div>
      <p class="timeline-desc">${exp.description}</p>
      ${exp.bullets && exp.bullets.length > 0 ? `
        <ul class="timeline-bullets">
          ${exp.bullets.map(b => `<li>${b}</li>`).join("")}
        </ul>
      ` : ""}
    </div>
  `).join("");

  // Projects Grid deck cards
  const projectsGrid = document.getElementById("profile-projects-deck");
  projectsGrid.innerHTML = profile.projects.map(proj => `
    <div class="project-card glass-card">
      <div>
        <h4>${proj.title}</h4>
        <p>${proj.description}</p>
      </div>
      <div class="project-tech-tags">
        ${proj.tech.map(t => `<span class="project-tech-tag">${t}</span>`).join("")}
      </div>
    </div>
  `).join("");

  // Education list details
  const educationList = document.getElementById("profile-education-list");
  educationList.innerHTML = profile.education.map(edu => `
    <div class="education-item">
      <div class="education-school">${edu.school}</div>
      <div class="education-degree">${edu.degree}</div>
      <div class="education-meta">
        <span>${edu.date}</span>
        <span class="status-badge success" style="padding: 2px 8px;">${edu.gpa}</span>
      </div>
    </div>
  `).join("");
}

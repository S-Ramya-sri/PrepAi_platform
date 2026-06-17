/**
 * Client-Side Authentication and Session Manager
 */

export const AUTH_KEYS = {
  USERS: "ai_prep_users",
  SESSION: "ai_prep_current_session"
};

const AUTH_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Initial default user for seamless demo loading
const DEFAULT_DEMO_USER = {
  username: "johndoe",
  name: "John Doe",
  email: "john.doe@example.com",
  role: "frontend",
  createdAt: "2026-05-20",
  stats: {
    interviewsCompleted: 2,
    avgScore: 78.5,
    hoursPracticed: 2.5,
    resumeUploaded: true
  },
  resumeProfile: {
    fileName: "John_Doe_Frontend_Resume.pdf",
    uploadDate: "2026-05-29",
    atsScore: 78,
    skills: ["HTML5", "CSS3", "JavaScript (ES6)", "React", "Redux", "Webpack", "Git", "TypeScript"],
    experience: [
      {
        title: "Frontend Engineer",
        company: "PixelCraft Agency",
        date: "2023 - Present",
        description: "Leading frontend development for e-commerce and marketing platforms using React and modular CSS.",
        bullets: [
          "Developed 15+ reusable UI components, boosting development speed by 25%.",
          "Optimized Core Web Vitals (LCP, FID), raising Google Lighthouse performance scores from 64 to 92."
        ]
      },
      {
        title: "Junior Web Developer",
        company: "WebStarts Ventures",
        date: "2021 - 2023",
        description: "Assisted in building custom WordPress themes and high-traffic landing pages for client operations.",
        bullets: [
          "Delivered 40+ responsive client websites on-schedule using semantic HTML and flexbox layouts.",
          "Integrated REST APIs and resolved complex state-management issues."
        ]
      }
    ],
    projects: [
      {
        title: "Interactive Analytics Deck",
        description: "A beautiful web dashboard parsing client metrics and rendering SVG responsive charts with real-time sockets updates.",
        tech: ["React", "D3.js", "WebSockets", "CSS Modules"]
      },
      {
        title: "Glassmorphism UI Framework",
        description: "A modular, lightweight CSS utility library providing out-of-the-box glass card properties and variables.",
        tech: ["CSS3", "HTML5", "PostCSS"]
      }
    ],
    education: [
      {
        school: "State University of Technology",
        degree: "Bachelor of Science in Computer Science",
        date: "2017 - 2021",
        gpa: "3.7 GPA"
      }
    ]
  }
};

/**
 * Initializes the database with a default user if empty
 */
export function initializeAuth() {
  const users = localStorage.getItem(AUTH_KEYS.USERS);
  if (!users) {
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify({
      [DEFAULT_DEMO_USER.username]: {
        ...DEFAULT_DEMO_USER,
        passwordHash: "demo123" // Simple demo pass
      }
    }));
  }
  
  // Do NOT auto-login on startup. Keep demo user available in USERS store only.
  // The app will navigate to the login view when no active session exists.
}

/**
 * Register a new user
 * @returns { {success: boolean, message: string, user?: Object} }
 */
export async function registerUser(username, name, email, password, role) {
  const cleanUsername = username.trim().toLowerCase();

  // Try server-side registration first
  try {
    const resp = await fetch(`${AUTH_API_BASE_URL}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: cleanUsername, name, email, password, role })
    });

    if (resp.ok) {
      const data = await resp.json();
      const user = data.user;
      sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(user));
      return { success: true, message: 'Registration successful!', user };
    }

    const errorData = await resp.json().catch(() => ({}));
    return { success: false, message: errorData.error || 'Registration failed.' };
  } catch (e) {
    // network/server not available — fall back to client-only storage
  }

  // Fallback: client-side registration (localStorage)
  const usersStr = localStorage.getItem(AUTH_KEYS.USERS) || "{}";
  const users = JSON.parse(usersStr);

  if (users[cleanUsername]) {
    return { success: false, message: "Username already exists." };
  }

  const newUser = {
    username: cleanUsername,
    name: name.trim(),
    email: email.trim(),
    role: role || "frontend",
    createdAt: new Date().toISOString().split("T")[0],
    stats: {
      interviewsCompleted: 0,
      avgScore: 0,
      hoursPracticed: 0,
      resumeUploaded: false
    }
  };

  users[cleanUsername] = {
    ...newUser,
    passwordHash: password // simple mock hashing
  };

  localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));
  
  // Automatically sign in the registered user
  sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(newUser));

  return { success: true, message: "Registration successful!", user: newUser };
}

/**
 * Login an existing user
 * @returns { {success: boolean, message: string, user?: Object} }
 */
export async function loginUser(username, password) {
  const cleanUsername = username.trim().toLowerCase();

  // Try server-side login first
  try {
    const resp = await fetch(`${AUTH_API_BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: cleanUsername, password })
    });

    if (resp.ok) {
      const data = await resp.json();
      const user = data.user;
      sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(user));
      return { success: true, message: 'Welcome back!', user };
    }

    const errorData = await resp.json().catch(() => ({}));
    return { success: false, message: errorData.error || 'Invalid username or password.' };
  } catch (e) {
    // network/server not available — fall back to client-only storage
  }

  // Fallback: client-side login (localStorage)
  const usersStr = localStorage.getItem(AUTH_KEYS.USERS) || "{}";
  const users = JSON.parse(usersStr);

  const userRecord = users[cleanUsername];

  if (!userRecord || userRecord.passwordHash !== password) {
    return { success: false, message: "Invalid username or password." };
  }

  // Separate hash from session details
  const { passwordHash, ...sessionUser } = userRecord;
  sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(sessionUser));

  return { success: true, message: "Welcome back!", user: sessionUser };
}

/**
 * Logs out the current user
 */
export function logoutUser() {
  sessionStorage.removeItem(AUTH_KEYS.SESSION);
}

/**
 * Gets the current active session user
 * @returns { Object|null }
 */
export function getCurrentUser() {
  const session = sessionStorage.getItem(AUTH_KEYS.SESSION);
  return session ? JSON.parse(session) : null;
}

/**
 * Update the user stats after completing activities
 */
export function updateUserStats(score, sessionDurationMinutes) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const usersStr = localStorage.getItem(AUTH_KEYS.USERS) || "{}";
  const users = JSON.parse(usersStr);
  const userRecord = users[currentUser.username];

  if (userRecord) {
    const prevCount = userRecord.stats.interviewsCompleted;
    const prevAvg = userRecord.stats.avgScore;

    userRecord.stats.interviewsCompleted += 1;
    userRecord.stats.hoursPracticed = parseFloat((userRecord.stats.hoursPracticed + (sessionDurationMinutes / 60)).toFixed(1));
    userRecord.stats.avgScore = Math.round(((prevAvg * prevCount) + score) / userRecord.stats.interviewsCompleted);

    // Save back to both database and active session
    users[currentUser.username] = userRecord;
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));

    const { passwordHash, ...sessionUser } = userRecord;
    sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(sessionUser));
  }
}

/**
 * Set the state indicating the user has uploaded their resume
 */
export function markResumeUploaded(hasUploaded = true) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const usersStr = localStorage.getItem(AUTH_KEYS.USERS) || "{}";
  const users = JSON.parse(usersStr);
  const userRecord = users[currentUser.username];

  if (userRecord) {
    userRecord.stats.resumeUploaded = hasUploaded;
    users[currentUser.username] = userRecord;
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));

    const { passwordHash, ...sessionUser } = userRecord;
    sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(sessionUser));
  }
}

/**
 * Saves extracted resume profile to active user in localStorage
 */
export function saveUserProfileResume(profileData) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const usersStr = localStorage.getItem(AUTH_KEYS.USERS) || "{}";
  const users = JSON.parse(usersStr);
  const userRecord = users[currentUser.username];

  if (userRecord) {
    userRecord.resumeProfile = profileData;
    userRecord.stats.resumeUploaded = true;
    
    // Save to users database
    users[currentUser.username] = userRecord;
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));

    // Update active session
    const { passwordHash, ...sessionUser } = userRecord;
    sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(sessionUser));
  }
}

/**
 * Retrieves the extracted resume profile for the active user
 * @returns { Object|null }
 */
export function getUserProfileResume() {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  const usersStr = localStorage.getItem(AUTH_KEYS.USERS) || "{}";
  const users = JSON.parse(usersStr);
  const userRecord = users[currentUser.username];

  if (userRecord && userRecord.resumeProfile) {
    return userRecord.resumeProfile;
  }

  // Fallback to DEFAULT_DEMO_USER if logged in as johndoe
  if (currentUser.username === "johndoe") {
    return DEFAULT_DEMO_USER.resumeProfile;
  }

  return null;
}

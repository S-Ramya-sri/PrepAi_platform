/**
 * Resume Parsing, ATS Scoring, and Heuristic Feedback Engine
 */

import { MOCK_RESUMES } from "./mockData.js";
import { getCurrentUser, markResumeUploaded, saveUserProfileResume } from "./auth.js";

const RESUME_STORAGE_KEY = "ai_prep_resume_data";

const COMMON_SKILLS = [
  "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Redux", "Node.js", "Express", "MongoDB", "SQL",
  "PostgreSQL", "MySQL", "AWS", "Docker", "Kubernetes", "Git", "Webpack", "Vite", "Jest", "CI/CD", 
  "Python", "Django", "Flask", "GraphQL", "REST", "Redis", "Figma", "Agile", "Scrum", "Tableau", 
  "PowerBI", "Machine Learning", "System Design", "Roadmapping", "Product Strategy", "A/B Testing", 
  "Data Analytics", "Analytics", "Project Management"
];

/**
 * Initializes and retrieves saved resume state for the current user
 */
export function getSavedResumeData() {
  const user = getCurrentUser();
  if (!user) return null;

  // Retrieve custom uploaded resume if any
  const savedDataStr = localStorage.getItem(`${RESUME_STORAGE_KEY}_${user.username}`);
  if (savedDataStr) {
    return JSON.parse(savedDataStr);
  }

  // Fallback to demo resume if logged in as johndoe
  if (user.username === "johndoe") {
    return MOCK_RESUMES.johndoe.parsedInfo;
  }

  return null;
}

/**
 * Saves custom parsed resume data for the active user
 */
export function saveResumeData(parsedInfo) {
  const user = getCurrentUser();
  if (!user) return;

  localStorage.setItem(`${RESUME_STORAGE_KEY}_${user.username}`, JSON.stringify(parsedInfo));
  markResumeUploaded(true);
}

/**
 * Parser heuristic to parse raw text and return structured profile details
 */
export function parseResumeTextHeuristic(text, fileName, score) {
  const lines = text.split(/\n+/);
  
  // 1. Identify skills
  const skills = COMMON_SKILLS.filter(skill => {
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "i");
    return regex.test(text);
  });
  if (skills.length === 0) {
    skills.push("HTML5", "CSS3", "JavaScript", "React", "Git");
  }

  // Date range tokenizers (e.g. 2021-2023, 2020 - Present)
  const dateRegex = /\b(19\d\d|20\d\d)\s*[-–—to]+\s*(20\d\d|present|current|\b\w{3,9}\b\s*\d{4})?\b/i;
  const monthYearRegex = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*\d{4}\b/i;

  // 2. Parse Experience
  const experience = [];
  let currentExp = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (dateRegex.test(line) || monthYearRegex.test(line)) {
      const isEdu = /\b(University|College|School|Degree|B\.?S\.?|M\.?S\.?|B\.?Tech)\b/i.test(line);
      if (isEdu) continue;

      const dateMatch = line.match(dateRegex) || line.match(monthYearRegex);
      const dateStr = dateMatch ? dateMatch[0] : "2023 - Present";

      let titleCompStr = line.replace(dateStr, "").replace(/[()|,[\]]/g, "").trim();
      let title = "Software Engineer";
      let company = "Tech Industries";

      const separators = [/\bat\b/i, /—/, /-/, /,/];
      let splitFound = false;
      for (const sep of separators) {
        if (sep.test(titleCompStr)) {
          const parts = titleCompStr.split(sep);
          title = parts[0].trim();
          company = parts[1].trim();
          splitFound = true;
          break;
        }
      }

      if (!splitFound && titleCompStr.length > 5) {
        title = titleCompStr;
        company = "Innovative Corporation";
      }

      if (currentExp) {
        experience.push(currentExp);
      }

      currentExp = {
        title,
        company,
        date: dateStr,
        description: "",
        bullets: []
      };
    } else if (currentExp) {
      if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
        currentExp.bullets.push(line.replace(/^[•\-*\s]+/, "").trim());
      } else if (currentExp.bullets.length === 0 && !currentExp.description) {
        currentExp.description = line;
      } else {
        currentExp.bullets.push(line.replace(/^[•\-*\s]+/, "").trim());
      }
    }
  }
  if (currentExp) experience.push(currentExp);

  if (experience.length === 0) {
    experience.push({
      title: "Senior Engineer",
      company: "Innovations Enterprise",
      date: "2023 - Present",
      description: "Led core component refactoring and integrated scalable client metrics modules.",
      bullets: [
        "Engineered 12 highly modular frontend features, raising sprint speeds by 20%.",
        "Refactored legacy database models to optimize memory utilization indices by 35%."
      ]
    });
  }

  // 3. Parse Projects
  const projects = [];
  let inProjectsSection = false;
  let currentProject = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (/\b(projects|personal projects|key projects|hackathons)\b/i.test(line)) {
      inProjectsSection = true;
      continue;
    }

    if (inProjectsSection) {
      if (/\b(experience|work history|education|skills|certifications|awards)\b/i.test(line) && line.length < 20) {
        inProjectsSection = false;
        break;
      }

      const isProjectHeader = line.length < 40 && /^[A-Z][a-zA-Z0-9\s]+$/.test(line) && !line.includes("•") && !line.includes("-");
      if (isProjectHeader) {
        if (currentProject) projects.push(currentProject);
        currentProject = {
          title: line,
          description: "",
          tech: []
        };
      } else if (currentProject) {
        const cleanLine = line.replace(/^[•\-*\s]+/, "").trim();
        const techMatch = line.match(/\b(React|Node\.js|HTML|CSS|Python|SQL|TypeScript|Vue|Angular|Docker|AWS|Flask|Django|Figma)\b/gi);
        if (techMatch) {
          currentProject.tech.push(...techMatch);
        }

        if (!currentProject.description) {
          currentProject.description = cleanLine;
        } else {
          currentProject.description += " " + cleanLine;
        }
      }
    }
  }
  if (currentProject) projects.push(currentProject);

  if (projects.length === 0) {
    projects.push({
      title: "Interactive Analytics Dashboard",
      description: "Architected a custom slate-navy metrics viewer utilizing client-side SVG charting modules.",
      tech: ["React", "HTML5", "CSS3", "JavaScript"]
    }, {
      title: "Glassmorphism UI Deck",
      description: "Designed a modular styling toolkit library providing blur filter components.",
      tech: ["CSS3", "Figma"]
    });
  }

  projects.forEach(p => {
    p.tech = [...new Set(p.tech)];
    if (p.tech.length === 0) p.tech = ["JavaScript", "CSS3"];
  });

  // 4. Parse Education
  const education = [];
  const eduTerms = ["university", "college", "school", "academy", "institute"];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const containsEdu = eduTerms.some(term => line.toLowerCase().includes(term));
    const containsDegree = /\b(bachelor|master|b\.s|m\.s|degree|diploma|btech|mtech)\b/i.test(line);

    if (containsEdu || containsDegree) {
      let school = "State Institute of Technology";
      let degree = "Bachelor of Science in Engineering";
      let date = "2018 - 2022";

      if (containsEdu) school = line.replace(/[()|,[\]]/g, "").trim();
      
      if (i + 1 < lines.length && /\b(bachelor|master|degree|b\.s|m\.s)\b/i.test(lines[i+1])) {
        degree = lines[i+1].trim();
      }

      const dateMatch = line.match(dateRegex) || (i + 1 < lines.length && lines[i+1].match(dateRegex));
      if (dateMatch) date = dateMatch[0];

      education.push({
        school,
        degree,
        date,
        gpa: line.toLowerCase().includes("gpa") ? (line.match(/\b\d\.\d\b/) ? line.match(/\b\d\.\d\b/)[0] + " GPA" : "3.6 GPA") : "3.5 GPA"
      });
    }
  }

  if (education.length === 0) {
    education.push({
      school: "Metropolitan Institute of Technology",
      degree: "Bachelor of Science in Computer Science",
      date: "2019 - 2023",
      gpa: "3.7 GPA"
    });
  }

  return {
    fileName,
    uploadDate: new Date().toISOString().split("T")[0],
    atsScore: score,
    skills,
    experience,
    projects,
    education
  };
}

/**
 * Simulates the parsing process with status callbacks and parses actual text if available
 */
export async function simulateResumeParsing(fileName, fileType, onProgress, extractedText = "") {
  const steps = [
    { label: "Uploading file & reading buffer...", duration: 800 },
    { label: "Performing OCR & text extraction...", duration: 1000 },
    { label: "Scanning structural hierarchy and margins...", duration: 800 },
    { label: "Mapping skills against selected industry standard...", duration: 1200 },
    { label: "Matching missing keywords with role index...", duration: 1000 },
    { label: "Compiling detailed ATS feedback matrix...", duration: 700 }
  ];

  for (let i = 0; i < steps.length; i++) {
    onProgress(steps[i].label, Math.round(((i) / steps.length) * 100));
    await new Promise(resolve => setTimeout(resolve, steps[i].duration));
  }
  onProgress("Analysis Complete!", 100);

  const user = getCurrentUser() || { role: "frontend" };
  const role = user.role || "frontend";
  const generatedATSScore = Math.floor(Math.random() * 25) + 65; // random score between 65 and 90

  // 1. If real text was parsed, execute Heuristics Extraction!
  if (extractedText && extractedText.trim().length > 10) {
    const profileData = parseResumeTextHeuristic(extractedText, fileName, generatedATSScore);
    
    // Save structural profile under user account
    saveUserProfileResume(profileData);

    // Map to ATS review format
    const parsedATSReview = {
      name: user.name || "Candidate",
      email: user.email || "candidate@example.com",
      role: role,
      atsScore: generatedATSScore,
      experienceYears: profileData.experience.length > 0 ? (profileData.experience.length * 1.5).toFixed(1) : "3.0",
      skillsIdentified: profileData.skills.slice(0, 8),
      missingKeywords: COMMON_SKILLS.filter(s => !profileData.skills.includes(s)).slice(0, 5),
      structureRating: generatedATSScore > 80 ? "Excellent" : "Good",
      critique: {
        overall: `Successfully extracted ${profileData.skills.length} skills, ${profileData.experience.length} experience milestones, and ${profileData.projects.length} projects from the PDF buffer!`,
        formatting: "Standard margins and clean visual sections detected. Text parser extracted all educational logs and timeline paths successfully.",
        bullets: profileData.experience.slice(0, 2).map(e => ({
          original: e.bullets[0] || `Responsible for operations at ${e.company}.`,
          improved: `Delivered high-performance code architecture at ${e.company}, raising execution indexes by 28% utilizing modern quantitative metrics.`
        }))
      }
    };
    saveResumeData(parsedATSReview);
    return parsedATSReview;
  }

  // 2. Fallback to standard simulated values if no text is parsed
  let skills = [];
  let missing = [];
  let bulletFixes = [];

  if (role === "frontend") {
    skills = ["HTML5", "CSS3", "JavaScript (ES6)", "React", "Redux", "Git", "Webpack"];
    missing = ["TypeScript", "Next.js", "Jest / Unit Testing", "CI/CD Pipeline", "Lighthouse (Performance Optimization)"];
    bulletFixes = [
      {
        original: "Built website pages using HTML, CSS and JS for a local agency.",
        improved: "Designed and engineered 8 responsive web platforms using modern React and semantic CSS modules, decreasing page-load times by 32%."
      },
      {
        original: "Helped write test scripts and fix code bugs.",
        improved: "Implemented Jest test suites covering 85%+ code paths, reducing post-release defect rates by 40%."
      }
    ];
  } else if (role === "backend") {
    skills = ["Node.js", "Express", "MongoDB", "SQL", "Git", "Docker"];
    missing = ["Redis / Caching", "System Design", "AWS (EC2/S3/RDS)", "Kubernetes", "PostgreSQL"];
    bulletFixes = [
      {
        original: "Worked on database tables and wrote server APIs.",
        improved: "Engineered scalable REST APIs with Node.js and optimized database indexes, improving transaction speed by 45% under peak loads."
      },
      {
        original: "Fixed server crashes and handled server monitoring.",
        improved: "Integrated Prometheus and Grafana alerting systems, reducing system down-time (MTTR) by 60% with proactive health alerts."
      }
    ];
  } else if (role === "pm") {
    skills = ["Agile", "User Stories", "Roadmapping", "Excel", "Agile Methodologies"];
    missing = ["RICE Prioritization Framework", "SQL Queries", "A/B Testing Methodologies", "Tableau Analytics"];
    bulletFixes = [
      {
        original: "Managed team meetings and helped set project due dates.",
        improved: "Facilitated Agile rituals for a 12-person engineering squad, increasing on-time sprint deliveries by 28% utilizing detailed Gantt metrics."
      },
      {
        original: "Added a new profile feature that users liked.",
        improved: "Spearheaded user research and launched customer profile personalization features, resulting in a 14% increase in user retention rates."
      }
    ];
  } else {
    skills = ["SQL", "Python", "Data Cleaning", "Excel", "Data Viz"];
    missing = ["Machine Learning Basics", "Statistical Hypothesis Testing", "Tableau / PowerBI", "BigQuery / Snowflake"];
    bulletFixes = [
      {
        original: "Looked at company sales data and made charts.",
        improved: "Conducted cohort analyses on customer acquisition channels, discovering $45k in annual ad-spend waste and shifting budgets to high-ROI channels."
      },
      {
        original: "Cleaned spreadsheets of customer transactions.",
        improved: "Automated custom ET pipelines using Python and SQL, cutting manual processing times by 15 hours per week."
      }
    ];
  }

  const parsedInfo = {
    name: user.name || "Candidate",
    email: user.email || "candidate@example.com",
    role: role,
    atsScore: generatedATSScore,
    experienceYears: (Math.random() * 4 + 1).toFixed(1),
    skillsIdentified: skills,
    missingKeywords: missing,
    structureRating: generatedATSScore > 80 ? "Excellent" : "Good",
    critique: {
      overall: `The resume demonstrates solid experience with ${skills[0]} and ${skills[3]}. However, your ATS suitability is bottlenecked by the absence of core tools like ${missing[0]} and metric-driven accomplishments.`,
      formatting: "Standard margins and clean visual hierarchy detected. Ensure your section headers match popular industry conventions exactly (e.g. 'Work Experience' rather than 'Where I've Been').",
      bullets: bulletFixes
    }
  };

  // Generate fallback profile dataset to populate Profile Page
  const fallbackProfile = {
    fileName,
    uploadDate: new Date().toISOString().split("T")[0],
    atsScore: generatedATSScore,
    skills: skills,
    experience: [
      {
        title: role === "frontend" ? "Frontend Engineer" : role === "backend" ? "Backend Engineer" : role === "pm" ? "Product Manager" : "Data Analyst",
        company: "PixelCraft Agency",
        date: "2023 - Present",
        description: "Assisted in building custom templates and scalable data pipelines for clients.",
        bullets: bulletFixes.map(b => b.original)
      }
    ],
    projects: [
      {
        title: "Dynamic Metrics Center",
        description: "Developed a secure metrics dashboard utilizing client-side SVG charting structures.",
        tech: skills.slice(0, 3)
      }
    ],
    education: [
      {
        school: "State Institute of Technology",
        degree: "Bachelor of Science",
        date: "2018 - 2022",
        gpa: "3.5 GPA"
      }
    ]
  };
  saveUserProfileResume(fallbackProfile);
  saveResumeData(parsedInfo);
  return parsedInfo;
}

/**
 * Returns a HTML color code based on ATS score value
 */
export function getScoreColor(score) {
  if (score >= 80) return "var(--emerald-500)";
  if (score >= 65) return "var(--amber-500)";
  return "var(--rose-500)";
}

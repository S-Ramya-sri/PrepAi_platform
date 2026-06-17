/**
 * Mock Data Repository for AI Interview Preparation Platform
 */

export const ROLES = {
  frontend: {
    title: "Frontend Engineer",
    icon: "code",
    skills: ["React", "JavaScript", "CSS Grid/Flexbox", "TypeScript", "Web Performance", "State Management"]
  },
  backend: {
    title: "Backend Engineer",
    icon: "database",
    skills: ["Node.js", "System Design", "Databases (SQL/NoSQL)", "REST/GraphQL APIs", "Caching", "Microservices"]
  },
  pm: {
    title: "Product Manager",
    icon: "briefcase",
    skills: ["Product Roadmap", "User Research", "Metrics & Analytics", "A/B Testing", "Agile Methodologies", "Stakeholder Mgmt"]
  },
  analyst: {
    title: "Data Analyst",
    icon: "bar-chart-2",
    skills: ["SQL", "Python/R", "Data Visualization", "Statistical Analysis", "Tableau/PowerBI", "Predictive Modeling"]
  }
};

export const MOCK_QUESTIONS = {
  frontend: {
    technical: [
      {
        id: "fe_tech_1",
        question: "Explain the concept of event delegation in JavaScript and why it is useful.",
        suggestedKeywords: ["event bubbling", "target", "parent element", "event listener", "memory footprint"],
        hint: "Think about how events propagate up the DOM tree and how we can use a single event listener to manage multiple child elements."
      },
      {
        id: "fe_tech_2",
        question: "How do you optimize a web application's performance, specifically focusing on Core Web Vitals like LCP and FID?",
        suggestedKeywords: ["lazy loading", "code splitting", "compression", "render-blocking", "CDN", "caching"],
        hint: "Address image optimization, bundle sizes, critical rendering paths, and third-party script loading."
      },
      {
        id: "fe_tech_3",
        question: "What is the difference between client-side rendering (CSR), server-side rendering (SSR), and static site generation (SSG)? When would you use each?",
        suggestedKeywords: ["SEO", "initial load time", "hydration", "TTFB", "build time", "dynamic content"],
        hint: "Compare SEO requirements, data dynamism, deployment complexity, and initial loading experiences."
      }
    ],
    behavioral: [
      {
        id: "fe_beh_1",
        question: "Tell me about a time when you had to work with a designer or product manager whose specifications were unclear or contradictory. How did you handle it?",
        suggestedKeywords: ["collaboration", "communication", "wireframes", "clarification", "active listening", "compromise"],
        hint: "Structure your response using the STAR method: Situation, Task, Action, and Result. Highlight proactive alignment."
      },
      {
        id: "fe_beh_2",
        question: "Describe a challenging technical bug you encountered in a frontend project. How did you debug it, and what did you learn?",
        suggestedKeywords: ["debugging tools", "root cause", "isolation", "reproduction", "hotfix", "preventative measures"],
        hint: "Explain your methodical diagnostic approach, how you resolved it without breaking side effects, and post-mortem steps."
      }
    ]
  },
  backend: {
    technical: [
      {
        id: "be_tech_1",
        question: "How would you design a database schema and indexing strategy for a high-traffic e-commerce order system? How do you prevent race conditions?",
        suggestedKeywords: ["transactions", "ACID", "optimistic locking", "indexes", "foreign keys", "isolation levels"],
        hint: "Discuss read/write ratios, partitioning, horizontal scaling, and transactional guarantees for stock allocation."
      },
      {
        id: "be_tech_2",
        question: "Explain the difference between SQL and NoSQL databases. In a system design scenario, how do you decide which one to choose?",
        suggestedKeywords: ["relational", "normalization", "horizontal scaling", "flexibility", "joins", "schema-less"],
        hint: "Focus on data relationships, scalability vectors, consistency requirements, and write-heavy vs. read-heavy architectures."
      },
      {
        id: "be_tech_3",
        question: "How do caching mechanisms (like Redis) improve backend performance? What are caching invalidation strategies, and what is cache stampede?",
        suggestedKeywords: ["TTL", "cache-aside", "write-through", "invalidation", "latency", "distributed cache"],
        hint: "Discuss cache eviction policies, stale data tolerance, cache invalidation triggers, and safeguarding databases under high concurrent loads."
      }
    ],
    behavioral: [
      {
        id: "be_beh_1",
        question: "Describe a situation where a service you were responsible for went down or suffered a severe degradation in production. What were your immediate actions, and how did you prevent it from happening again?",
        suggestedKeywords: ["monitoring", "triage", "incident response", "post-mortem", "rollback", "redundancy"],
        hint: "Use the STAR method. Focus on quick mitigation, clear communications during the incident, and solid systemic fixes afterward."
      },
      {
        id: "be_beh_2",
        question: "Explain how you manage technical debt in a backend codebase when business demands require you to ship features rapidly.",
        suggestedKeywords: ["refactoring", "technical debt", "documentation", "automated testing", "trade-offs", "prioritization"],
        hint: "Detail how you negotiate milestones with product, isolate fast-hacks, schedule repayment blocks, and track debt metrics."
      }
    ]
  },
  pm: {
    technical: [
      {
        id: "pm_tech_1",
        question: "Imagine you are the PM for a popular music streaming app. User engagement (minutes listened per user) has dropped by 8% over the last month. How would you investigate this and formulate a response?",
        suggestedKeywords: ["data segmentation", "cohort analysis", "funnel metrics", "competitor analysis", "hypothesis testing"],
        hint: "Break down the metric systematically: is it a platform issue, regional, associated with a recent release, or external factors?"
      },
      {
        id: "pm_tech_2",
        question: "How do you prioritize your product roadmap when you have competing, high-priority requests from Sales, Engineering, and active Customers?",
        suggestedKeywords: ["RICE framework", "ROI", "impact vs effort", "customer feedback", "strategic alignment", "MVP"],
        hint: "Detail a structured prioritization framework and explain how you communicate 'no' or 'not now' to passionate stakeholders."
      }
    ],
    behavioral: [
      {
        id: "pm_beh_1",
        question: "Tell me about a product feature you launched that failed to meet expectations. What did you learn from it, and how did you pivot?",
        suggestedKeywords: ["retrospective", "KPIs", "user feedback", "pivot", "learning", "data-driven decisions"],
        hint: "Be honest about the failure, show analytical introspection, detail how you collected user insights, and explain the subsequent success."
      }
    ]
  },
  analyst: {
    technical: [
      {
        id: "da_tech_1",
        question: "Explain how you would approach a dataset with 20% missing values in critical columns. What techniques would you use to clean or impute the data?",
        suggestedKeywords: ["mean/median imputation", "K-nearest neighbors", "predictive modeling", "drop missing", "bias assessment"],
        hint: "Analyze why the data is missing (MCAR, MAR, MNAR) and explain the statistical implications of each handling strategy."
      },
      {
        id: "da_tech_2",
        question: "What is an A/B test, and how do you determine if the difference in conversion rate between group A and group B is statistically significant?",
        suggestedKeywords: ["p-value", "statistical significance", "t-test", "sample size", "null hypothesis", "confidence interval"],
        hint: "Discuss power analysis, significance levels, choosing the correct statistical test, and preventing common pitfalls like p-hacking."
      }
    ],
    behavioral: [
      {
        id: "da_beh_1",
        question: "Describe a time when your analysis led to a business recommendation that contradicted the intuition of senior leadership. How did you present your findings to persuade them?",
        suggestedKeywords: ["data storytelling", "visualization", "stakeholder management", "business impact", "persuasion"],
        hint: "Focus on how you translated complex statistics into clear, actionable business insights and graphical representations."
      }
    ]
  }
};

// Initial state representing historical user activities, helping the UI feel populated and alive
export const INITIAL_USER_HISTORY = [
  {
    id: "session_1",
    role: "frontend",
    roleTitle: "Frontend Engineer",
    date: "2026-05-25",
    type: "Technical Practice",
    duration: "14m 20s",
    questionsCount: 3,
    score: 82,
    feedback: {
      overall: "Excellent technical depth in JavaScript mechanics. Communication is smooth, but response structure could benefit from stronger behavioral alignment.",
      categories: {
        technical: 88,
        structure: 76,
        communication: 84,
        delivery: 80
      },
      transcript: [
        {
          speaker: "Interviewer",
          text: "Explain the concept of event delegation in JavaScript and why it is useful."
        },
        {
          speaker: "You",
          text: "Event delegation is a design pattern in JS where we attach a single event listener to a parent element rather than attaching individual listeners to each child. When an event fires on a child, it bubbled up to the parent element, where the listener catches it. This is super helpful because it saves memory since we don't have dozens of listeners, and it handles dynamically added elements seamlessly without needing to bind new listeners."
        }
      ],
      strengths: ["Great explanation of memory benefits", "Correct description of event propagation/bubbling", "Clear real-world application examples"],
      improvements: ["Use the exact keyword 'target property' to show DOM knowledge", "Slow down slightly when explaining dynamic loading", "Keep posture steady and project voice clearly"],
      suggestedResources: [
        { title: "Understanding DOM Event Flow & Bubbling", link: "#" },
        { title: "Advanced Memory Profiling in Chrome DevTools", link: "#" }
      ]
    }
  },
  {
    id: "session_2",
    role: "frontend",
    roleTitle: "Frontend Engineer",
    date: "2026-05-28",
    type: "Behavioral Practice",
    duration: "10m 15s",
    questionsCount: 2,
    score: 75,
    feedback: {
      overall: "Good storytelling alignment. Answers are engaging, but you are utilizing filler words ('like', 'you know') quite frequently when searching for technical terms.",
      categories: {
        technical: 72,
        structure: 80,
        communication: 70,
        delivery: 78
      },
      transcript: [
        {
          speaker: "Interviewer",
          text: "Tell me about a time when you had to work with a designer whose specs were contradictory. How did you handle it?"
        },
        {
          speaker: "You",
          text: "So, there was this project where the designer created a really cool mobile layout, but it totally contradicted the desktop design in terms of component styling and user journey flows, like it was completely different. So, you know, I decided to set up a quick sync-up session with them. I brought wireframes to show the technical constraints and, like, we aligned on a unified design tokens system, which made coding it a lot easier and faster in the end."
        }
      ],
      strengths: ["Structured layout following the STAR framework", "Proactive conflict resolution attitude", "Collaborative outcome emphasizing design tokens"],
      improvements: ["Avoid excessive filler words like 'like', 'so', and 'you know'", "Articulate the precise conflict metrics (e.g. state management deviations) to emphasize impact"],
      suggestedResources: [
        { title: "Mastering the STAR Method for Behavioral Interviews", link: "#" },
        { title: "Reducing Speech Disfluencies and Fillers", link: "#" }
      ]
    }
  }
];

export const MOCK_RESUMES = {
  johndoe: {
    fileName: "John_Doe_Frontend_Resume.pdf",
    uploadDate: "2026-05-29",
    parsedInfo: {
      name: "John Doe",
      email: "john.doe@example.com",
      role: "frontend",
      atsScore: 78,
      experienceYears: 3.5,
      skillsIdentified: ["JavaScript", "HTML5", "CSS3", "React", "Redux", "Webpack", "Git"],
      missingKeywords: ["TypeScript", "Next.js", "Web Performance Optimization", "Unit Testing (Jest)", "CI/CD"],
      structureRating: "Good",
      critique: {
        overall: "Clean functional structure, but lacks quantitative achievements. Modern ATS parsers prefer metric-driven statements rather than simple task descriptions.",
        formatting: "Standard margins and clean lists. Avoid multi-column layouts as older ATS engines struggle to parse them in sequence.",
        bullets: [
          {
            original: "Responsible for building the frontend user interface components using React.",
            improved: "Architected and delivered 15+ highly reusable React UI library modules, accelerating development velocity by 25% across 3 internal squads."
          },
          {
            original: "Improved web load speeds for users.",
            improved: "Optimized critical rendering path and implemented lazy loading, boosting Google Lighthouse performance scores from 64 to 92 and reducing bounce rates by 12%."
          }
        ]
      }
    }
  }
};

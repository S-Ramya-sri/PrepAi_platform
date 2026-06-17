/**
 * Interview Simulator and Session State Machine
 */

import { MOCK_QUESTIONS } from "./mockData.js";
import { getSavedResumeData } from "./resume.js";
import { evaluateSession } from "./evaluation.js";

// Session State Variable
let activeSession = null;
let speechSynth = window.speechSynthesis;
let speechUtterance = null;
let recordInterval = null;

const SPEECH_MOCK_PHRASES = [
  "Well, in my experience, dealing with event delegation relies heavily on understanding how JavaScript event propagation works.",
  "Normally, I would first check if the target matches the specific selector using element matches.",
  "This approach prevents attaching separate handlers to each child element, reducing the total memory footprint.",
  "In a real-world scenario, this becomes highly apparent when managing dynamic grid systems or lists where elements are constantly appended or deleted.",
  "So, to summarize, this design pattern solves performance bottlenecks and simplifies code structure significantly."
];

const SPEECH_MOCK_BEHAVIORAL = [
  "In my previous role, I was working on a dashboard feature where the designer created contradictory specs regarding tablet layouts.",
  "I scheduled a brief 15-minute alignment sync with them to walk through the technical limitations and visual inconsistencies.",
  "By bringing concrete interactive wireframes, we easily compromised and established shared design tokens for the interface.",
  "This unified standard saved our engineering team at least 20 hours of code revisions.",
  "The project was successfully delivered on schedule, resulting in a cohesive product experience across all responsive platforms."
];

/**
 * Begins a new interview practice session
 */
export function startInterview(config) {
  const { role, type, difficulty, questionCount, answerMode } = config;
  
  // Pull baseline questions
  let availableQuestions = [];
  const roleBank = MOCK_QUESTIONS[role];
  
  if (roleBank) {
    if (type === "mixed") {
      availableQuestions = [...(roleBank.technical || []), ...(roleBank.behavioral || [])];
    } else {
      availableQuestions = [...(roleBank[type] || [])];
    }
  }

  // Shuffle and slice questions
  availableQuestions = availableQuestions.sort(() => 0.5 - Math.random()).slice(0, questionCount);

  // If we have an uploaded resume, let's inject a custom resume-matched question!
  const resume = getSavedResumeData();
  if (resume && resume.role === role) {
    // Replace the last question with a customized resume check
    const resumeQuestion = {
      id: "resume_matched_q",
      question: `Looking at your resume, you list experience with ${resume.skillsIdentified.slice(0, 3).join(", ")}. Can you elaborate on how you utilized these tools to solve a complex engineering challenge?`,
      suggestedKeywords: [...resume.skillsIdentified.slice(0, 3), "scalable", "architecture", "impact"],
      hint: "Explain the setup, your direct contribution, structural decisions, and quantifiable business outcomes."
    };
    if (availableQuestions.length > 0) {
      availableQuestions[availableQuestions.length - 1] = resumeQuestion;
    } else {
      availableQuestions.push(resumeQuestion);
    }
  }

  // If no questions are found, fallback to standard general questions
  if (availableQuestions.length === 0) {
    availableQuestions = [
      {
        id: "gen_tech_1",
        question: "Can you introduce yourself and discuss what drew you to apply for this specific role?",
        suggestedKeywords: ["background", "interests", "experience", "cultural fit"],
        hint: "Mention your recent successes, career interests, and positive aspects of your professional work."
      }
    ];
  }

  activeSession = {
    role,
    roleTitle: role === "frontend" ? "Frontend Engineer" : role === "backend" ? "Backend Engineer" : role === "pm" ? "Product Manager" : "Data Analyst",
    type,
    difficulty,
    answerMode,
    questions: availableQuestions,
    currentIndex: 0,
    startTime: Date.now(),
    timerInterval: null,
    elapsedSeconds: 0,
    answers: [],
    speechTextSimTimer: null
  };

  return activeSession;
}

/**
 * Returns active interview state
 */
export function getActiveSession() {
  return activeSession;
}

/**
 * Resets active session to null
 */
export function resetActiveSession() {
  if (activeSession) {
    clearInterval(activeSession.timerInterval);
    if (activeSession.speechTextSimTimer) clearInterval(activeSession.speechTextSimTimer);
  }
  stopSpeechSynthesis();
  activeSession = null;
  if (recordInterval) clearInterval(recordInterval);
}

/**
 * Synthesizes speech for the current question (AI Speaking)
 */
export function speakQuestion(text, onBoundary) {
  if (!speechSynth) return;
  
  stopSpeechSynthesis();

  speechUtterance = new SpeechSynthesisUtterance(text);
  
  // Try to pick an elegant sounding English voice if available
  const voices = speechSynth.getVoices();
  const femaleVoice = voices.find(v => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural")));
  if (femaleVoice) {
    speechUtterance.voice = femaleVoice;
  }
  
  speechUtterance.rate = 1.05;
  speechUtterance.pitch = 1.0;

  speechUtterance.onboundary = (e) => {
    if (onBoundary) onBoundary(e);
  };

  speechSynth.speak(speechUtterance);
}

/**
 * Stops any active speech synthesis
 */
export function stopSpeechSynthesis() {
  if (speechSynth && speechSynth.speaking) {
    speechSynth.cancel();
  }
}

/**
 * Starts real-time answer timer
 */
export function startSessionTimer(onTick) {
  if (!activeSession) return;
  
  activeSession.timerInterval = setInterval(() => {
    activeSession.elapsedSeconds += 1;
    if (onTick) onTick(activeSession.elapsedSeconds);
  }, 1000);
}

/**
 * Format dynamic seconds count to elegant string
 */
export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

/**
 * Simulates speech recording converting audio to text dynamically with typing effect
 */
export function startVoiceSimulation(onTextUpdate, onComplete) {
  if (recordInterval) clearInterval(recordInterval);
  
  const isBehavioral = activeSession && activeSession.questions[activeSession.currentIndex].id.includes("beh");
  const pool = isBehavioral ? SPEECH_MOCK_BEHAVIORAL : SPEECH_MOCK_PHRASES;

  let sentenceIdx = 0;
  let wordIdx = 0;
  let accumulatedText = "";

  recordInterval = setInterval(() => {
    if (sentenceIdx >= pool.length) {
      clearInterval(recordInterval);
      if (onComplete) onComplete();
      return;
    }

    const currentSentence = pool[sentenceIdx];
    const words = currentSentence.split(" ");
    
    if (wordIdx < words.length) {
      accumulatedText += (accumulatedText ? " " : "") + words[wordIdx];
      onTextUpdate(accumulatedText);
      wordIdx++;
    } else {
      // Move to next sentence
      sentenceIdx++;
      wordIdx = 0;
      accumulatedText += " ";
    }
  }, 220); // Simulates typing natural word rates
}

/**
 * Stops voice record simulation
 */
export function stopVoiceSimulation() {
  if (recordInterval) {
    clearInterval(recordInterval);
    recordInterval = null;
  }
}

/**
 * Submits answer for current question and advances
 * @returns { {sessionComplete: boolean, nextQuestion?: Object} }
 */
export function submitAnswer(answerText) {
  if (!activeSession) return { sessionComplete: true };

  const currentQuestion = activeSession.questions[activeSession.currentIndex];
  activeSession.answers.push({
    questionId: currentQuestion.id,
    questionText: currentQuestion.question,
    answerText: answerText.trim() || "No response provided.",
    suggestedKeywords: currentQuestion.suggestedKeywords
  });

  activeSession.currentIndex += 1;

  if (activeSession.currentIndex >= activeSession.questions.length) {
    clearInterval(activeSession.timerInterval);
    return { sessionComplete: true };
  }

  return {
    sessionComplete: false,
    nextQuestion: activeSession.questions[activeSession.currentIndex]
  };
}

/**
 * Compiles a detailed feedback report simulation based on session answers
 */
export function compileSessionFeedback() {
  if (!activeSession) return null;

  const durationStr = formatDuration(activeSession.elapsedSeconds);
  
  // Call evaluateSession on the answers collected during the session
  const evalResult = evaluateSession(activeSession.answers);
  if (!evalResult) return null;

  const transcript = [];
  activeSession.answers.forEach(ans => {
    transcript.push({
      speaker: "Interviewer",
      text: ans.questionText
    });
    transcript.push({
      speaker: "You",
      text: ans.answerText
    });
  });

  // Map evaluateSession categories (relevance, technical, communication, grammar)
  // to categories expected by front-end (technical, structure, delivery, communication)
  const categories = {
    technical: evalResult.dimensions.technical,
    structure: evalResult.dimensions.relevance,   // Structure maps to Relevance
    delivery: evalResult.dimensions.grammar,      // Delivery maps to Grammar
    communication: evalResult.dimensions.communication // Communication maps to Communication
  };

  // Compile overall feedback summary
  let feedbackSummary = "";
  if (evalResult.overall >= 85) {
    feedbackSummary = "Exceptional interview session! You demonstrated outstanding technical depth, highly relevant responses, and clear, structured communication with professional grammar.";
  } else if (evalResult.overall >= 70) {
    feedbackSummary = "Solid performance! You showed a strong foundation in the topic. To improve, work on incorporating more specific technical metrics and further polishing your grammar and transition phrasing.";
  } else {
    feedbackSummary = "Good effort! While you engaged well, focus on directly addressing key question keywords using the STAR method, varying your vocabulary, and reducing conversational filler words.";
  }

  // Build training resources recommendations based on weakest areas
  const resources = [
    { title: "Structuring Answers via the STAR Method", link: "#" }
  ];
  if (categories.technical < 75) {
    resources.push({ title: "Deep Dive into System Design Architectures", link: "#" });
  }
  if (categories.communication < 75) {
    resources.push({ title: "Mastering Active Listening & Professional Delivery", link: "#" });
  }
  if (categories.delivery < 75) {
    resources.push({ title: "Business Writing & Professional Communications", link: "#" });
  }

  return {
    id: `session_${Date.now()}`,
    role: activeSession.role,
    roleTitle: activeSession.roleTitle,
    date: new Date().toISOString().split("T")[0],
    type: activeSession.type === "mixed" ? "Comprehensive Session" : activeSession.type === "technical" ? "Technical Practice" : "Behavioral Practice",
    duration: durationStr,
    questionsCount: activeSession.questions.length,
    score: evalResult.overall,
    feedback: {
      overall: feedbackSummary,
      categories,
      transcript,
      strengths: evalResult.strengths,
      improvements: evalResult.improvements,
      suggestedResources: resources,
      perQuestion: evalResult.perQuestion // Expose detailed per-question evaluations!
    }
  };
}

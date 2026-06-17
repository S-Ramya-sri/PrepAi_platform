/**
 * Detailed Performance Feedback, Annotations, and SVG Analytics Charts
 */

import { INITIAL_USER_HISTORY } from "./mockData.js";
import { getCurrentUser } from "./auth.js";

const HISTORY_STORAGE_KEY = "ai_prep_session_history";

// Custom dictionary of highlighted terms for the interactive transcript critique
const HIGHLIGHTS = {
  fillers: [
    { word: "like", suggestion: "Filler - Try a brief pause instead of 'like'." },
    { word: "you know", suggestion: "Filler - Weakens authority. State your fact directly." },
    { word: "um", suggestion: "Pause filler - Practice silent breathing pauses." },
    { word: "uh", suggestion: "Pause filler - Speak in shorter segments." },
    { word: "basically", suggestion: "Adverb bloat - State the mechanism directly." },
    { word: "so yeah", suggestion: "Conversational tag - Conclude sentences with finality." }
  ],
  strong: [
    { word: "design tokens system", tip: "Excellent phrasing showing modern design-to-code understanding." },
    { word: "memory footprint", tip: "Great technical vocab mapping system performance assets." },
    { word: "event bubbling", tip: "Perfect categorization of DOM propagation." },
    { word: "single event listener", tip: "Clear conceptual precision for browser interaction." },
    { word: "dynamically added elements", tip: "Identifies core real-world application advantages." },
    { word: "wireframes", tip: "Indicates excellent visual communication practices." },
    { word: "schedules", tip: "Highlights timeline alignment." },
    { word: "compromise", tip: "Excellent behavioral descriptor for collaborative success." }
  ]
};

/**
 * Gets all session history for the current user (includes default mock items)
 */
export function getSessionHistory() {
  const user = getCurrentUser();
  if (!user) return [];

  const storedHistoryStr = localStorage.getItem(`${HISTORY_STORAGE_KEY}_${user.username}`);
  let storedHistory = [];
  
  if (storedHistoryStr) {
    storedHistory = JSON.parse(storedHistoryStr);
  }

  // If johndoe, append default mock files
  if (user.username === "johndoe") {
    return [...storedHistory, ...INITIAL_USER_HISTORY];
  }

  return storedHistory;
}

/**
 * Saves a new feedback session to history
 */
export function saveSessionToHistory(sessionData) {
  const user = getCurrentUser();
  if (!user) return;

  const currentHistory = getSessionHistory();
  // Filter out any duplicates just in case
  const updatedHistory = [sessionData, ...currentHistory.filter(h => h.id !== sessionData.id)];

  localStorage.setItem(`${HISTORY_STORAGE_KEY}_${user.username}`, JSON.stringify(updatedHistory));
}

/**
 * Renders a highly interactive annotated transcript body
 * Wraps filler words in red highlights and strong expressions in green highlights,
 * injecting absolute-positioned tooltip indicators.
 */
export function renderAnnotatedTranscript(text) {
  let annotated = text;

  // 1. Highlight Strong Phrasing
  HIGHLIGHTS.strong.forEach(item => {
    const regex = new RegExp(`\\b(${item.word})\\b`, "gi");
    annotated = annotated.replace(regex, `<span class="hl-strong" data-tooltip="${item.tip}">$1</span>`);
  });

  // 2. Highlight Filler Words
  HIGHLIGHTS.fillers.forEach(item => {
    const regex = new RegExp(`\\b(${item.word})\\b`, "gi");
    annotated = annotated.replace(regex, `<span class="hl-filler" data-tooltip="${item.suggestion}">$1</span>`);
  });

  return annotated;
}

/**
 * Dynamically draws an SVG performance polar radar/spider chart in a responsive container
 */
export function generateFeedbackChartSVG(categories) {
  const width = 360;
  const height = 280;
  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = 90;

  // Metric points
  const metrics = [
    { label: "Technical Correctness", val: categories.technical || 50 },
    { label: "Relevance", val: categories.structure || 50 },
    { label: "Grammar & Tone", val: categories.delivery || 50 },
    { label: "Communication Quality", val: categories.communication || 50 }
  ];

  const totalPoints = metrics.length;
  const bgCircles = [0.25, 0.5, 0.75, 1];
  
  // Calculate coordinates for points
  const points = metrics.map((m, idx) => {
    const angle = (idx * (2 * Math.PI) / totalPoints) - (Math.PI / 2);
    const valueRatio = m.val / 100;
    const r = valueRatio * maxRadius;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    
    // Label coordinate (further out)
    const lr = maxRadius + 28;
    const lx = cx + lr * Math.cos(angle);
    const ly = cy + lr * Math.sin(angle);
    
    return { ...m, angle, x, y, lx, ly };
  });

  // Draw background circular rings
  let bgHtml = "";
  bgCircles.forEach(ratio => {
    const r = ratio * maxRadius;
    bgHtml += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255, 255, 255, 0.08)" stroke-width="1" />`;
  });

  // Draw grid spokes (cross axes)
  let axisLines = "";
  points.forEach(p => {
    const outerX = cx + maxRadius * Math.cos(p.angle);
    const outerY = cy + maxRadius * Math.sin(p.angle);
    axisLines += `<line x1="${cx}" y1="${cy}" x2="${outerX}" y2="${outerY}" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1.5" />`;
  });

  // Draw filled polygon for candidate score
  const polyPointsString = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  
  // Draw label texts and score callouts
  let labelsHtml = "";
  points.forEach(p => {
    // Offset adjustments for proper alignment based on coordinate quadrants
    let textAnchor = "middle";
    let dy = "0.3em";
    if (Math.cos(p.angle) > 0.1) textAnchor = "start";
    else if (Math.cos(p.angle) < -0.1) textAnchor = "end";
    
    if (Math.sin(p.angle) > 0.8) dy = "1em";
    else if (Math.sin(p.angle) < -0.8) dy = "-0.4em";

    labelsHtml += `
      <text x="${p.lx}" y="${p.ly}" fill="#94a3b8" font-size="11" font-family="'Outfit', sans-serif" font-weight="500" text-anchor="${textAnchor}" dy="${dy}">
        ${p.label}
      </text>
      <text x="${p.lx}" y="${p.ly + 13}" fill="#a855f7" font-size="10" font-family="'Inter', sans-serif" font-weight="600" text-anchor="${textAnchor}" dy="${dy}">
        ${p.val}%
      </text>
    `;
  });

  // Highlight points
  let scorePointsHtml = "";
  points.forEach(p => {
    scorePointsHtml += `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#a855f7" stroke="#ffffff" stroke-width="1.5" />`;
  });

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" class="svg-radar-chart">
      <!-- Background Circles -->
      ${bgHtml}
      
      <!-- Axis Lines -->
      ${axisLines}
      
      <!-- Score Polygon Area -->
      <polygon points="${polyPointsString}" fill="url(#purpleGrad)" stroke="#a855f7" stroke-width="2" opacity="0.45" />
      
      <!-- Score Points -->
      ${scorePointsHtml}
      
      <!-- Axis Labels -->
      ${labelsHtml}
      
      <!-- Gradients Definitions -->
      <defs>
        <radialGradient id="purpleGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#6366f1" />
          <stop offset="100%" stop-color="#a855f7" />
        </radialGradient>
      </defs>
    </svg>
  `;
}

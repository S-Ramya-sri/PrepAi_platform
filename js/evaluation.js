/**
 * AI Evaluation Engine — Answer Analysis Module
 * 
 * Analyzes interview answers across 4 core dimensions:
 *   1. Relevance       — How well the answer addresses the question
 *   2. Technical Depth — Correctness & depth of technical terminology
 *   3. Communication   — Clarity, structure, and persuasiveness
 *   4. Grammar         — Language quality, filler words, professional tone
 *
 * Generates: Overall Score, Strengths list, Areas for Improvement list
 */

// ─── DICTIONARIES ───────────────────────────────────────────

const TECHNICAL_TERMS = [
  "algorithm", "api", "architecture", "async", "authentication", "cache", "callback",
  "cdn", "ci/cd", "closure", "component", "concurrency", "container", "cors", "crud",
  "css grid", "database", "debounce", "dependency injection", "deployment", "dom",
  "encryption", "endpoint", "event loop", "flexbox", "framework", "git", "graphql",
  "hashing", "hook", "http", "hydration", "immutable", "index", "inheritance",
  "javascript", "json", "jwt", "kubernetes", "latency", "lazy loading", "library",
  "load balancing", "logging", "microservice", "middleware", "module", "monitoring",
  "mutation", "node", "nosql", "oauth", "optimization", "orm", "pagination",
  "promise", "proxy", "query", "queue", "react", "redis", "refactoring", "regex",
  "replication", "rest", "rollback", "routing", "scalability", "schema", "sdk",
  "serverless", "sharding", "singleton", "socket", "sql", "ssr", "state management",
  "terraform", "testing", "thread", "throttle", "token", "transaction", "typescript",
  "unit test", "virtualization", "webpack", "websocket"
];

const STAR_KEYWORDS = [
  "situation", "task", "action", "result", "challenge", "goal", "approach",
  "outcome", "decided", "implemented", "delivered", "resolved", "achieved",
  "impact", "consequence", "because", "therefore", "led to", "resulting in",
  "measured", "improved", "reduced", "increased", "collaborated"
];

const TRANSITION_WORDS = [
  "additionally", "furthermore", "moreover", "however", "consequently",
  "therefore", "specifically", "for example", "in particular", "first",
  "second", "third", "finally", "in conclusion", "as a result",
  "on the other hand", "meanwhile", "subsequently", "overall"
];

const FILLER_WORDS = [
  "like", "um", "uh", "you know", "basically", "actually", "literally",
  "so yeah", "kind of", "sort of", "i mean", "right", "okay so",
  "just", "stuff", "things", "whatever", "i guess", "pretty much"
];

const GRAMMAR_ISSUES = [
  { pattern: /\bi dont\b/gi, label: "Missing apostrophe: \"I don't\"" },
  { pattern: /\bcant\b/gi, label: "Missing apostrophe: \"can't\"" },
  { pattern: /\bwont\b/gi, label: "Missing apostrophe: \"won't\"" },
  { pattern: /\bdidnt\b/gi, label: "Missing apostrophe: \"didn't\"" },
  { pattern: /\bwasnt\b/gi, label: "Missing apostrophe: \"wasn't\"" },
  { pattern: /\bthier\b/gi, label: "Spelling: \"their\"" },
  { pattern: /\bteh\b/gi, label: "Spelling: \"the\"" },
  { pattern: /\brecieve\b/gi, label: "Spelling: \"receive\"" },
  { pattern: /\bseperately\b/gi, label: "Spelling: \"separately\"" },
  { pattern: /\bme and\b/gi, label: "Grammar: Consider \"[Person] and I\"" },
  { pattern: /\balot\b/gi, label: "Spelling: \"a lot\" (two words)" },
  { pattern: /\bcould of\b/gi, label: "Grammar: \"could have\"" },
  { pattern: /\bshould of\b/gi, label: "Grammar: \"should have\"" },
  { pattern: /\bwould of\b/gi, label: "Grammar: \"would have\"" },
  { pattern: /\btheir is\b/gi, label: "Grammar: \"there is\"" },
  { pattern: /\beffect\b/gi, label: "Check: \"affect\" vs \"effect\" usage" },
];

const PROFESSIONAL_VOCAB = [
  "scalable", "architecture", "optimize", "implement", "collaborate",
  "stakeholder", "deliverable", "agile", "sprint", "methodology",
  "infrastructure", "deployment", "monitoring", "iterative", "cross-functional",
  "leverage", "analytics", "benchmark", "pipeline", "framework",
  "impact", "metric", "initiative", "alignment", "ownership"
];

// ─── CORE ANALYSIS FUNCTIONS ────────────────────────────────

/**
 * Analyzes answer relevance to the question
 */
function analyzeRelevance(questionText, answerText, suggestedKeywords = []) {
  const answerLower = answerText.toLowerCase();
  const questionLower = questionText.toLowerCase();

  // 1. Keyword matching against suggested keywords
  const matchedKeywords = suggestedKeywords.filter(kw =>
    answerLower.includes(kw.toLowerCase())
  );
  const keywordRatio = suggestedKeywords.length > 0
    ? matchedKeywords.length / suggestedKeywords.length
    : 0.5;

  // 2. Question-answer topic overlap (extract significant words from question)
  const questionWords = questionLower
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 3 && !["what", "when", "where", "which", "that", "this", "have", "been", "with", "from", "your", "about", "would", "could", "tell", "describe", "explain"].includes(w));
  
  const topicOverlap = questionWords.filter(w => answerLower.includes(w)).length;
  const topicRatio = questionWords.length > 0 ? Math.min(topicOverlap / Math.min(questionWords.length, 5), 1) : 0.5;

  // 3. Answer length adequacy (too short = likely irrelevant)
  const wordCount = answerText.split(/\s+/).filter(Boolean).length;
  let lengthFactor = 1.0;
  if (wordCount < 20) lengthFactor = 0.5;
  else if (wordCount < 40) lengthFactor = 0.75;
  else if (wordCount > 200) lengthFactor = 0.95; // slight penalty for over-verbose

  // 4. Specificity check — does the answer have concrete details?
  const hasNumbers = /\d+/.test(answerText);
  const hasExamples = /for example|for instance|such as|e\.g\.|specifically/i.test(answerText);
  const specificityBonus = (hasNumbers ? 0.05 : 0) + (hasExamples ? 0.05 : 0);

  // Composite score
  let score = (keywordRatio * 40) + (topicRatio * 30) + (lengthFactor * 20) + (specificityBonus * 100 * 0.1);
  score = Math.round(Math.min(Math.max(score + 30, 35), 100)); // floor at 35, cap at 100

  const details = {
    matchedKeywords,
    totalKeywords: suggestedKeywords.length,
    topicOverlap,
    wordCount,
    hasExamples,
    hasNumbers
  };

  return { score, details };
}

/**
 * Analyzes technical correctness and depth
 */
function analyzeTechnical(answerText, suggestedKeywords = []) {
  const answerLower = answerText.toLowerCase();
  const wordCount = answerText.split(/\s+/).filter(Boolean).length;

  // 1. Technical terminology density
  const techTermsFound = TECHNICAL_TERMS.filter(term =>
    answerLower.includes(term)
  );
  const techDensity = Math.min(techTermsFound.length / 5, 1); // normalize to max 5 terms

  // 2. Suggested keyword usage
  const kwMatches = suggestedKeywords.filter(kw =>
    answerLower.includes(kw.toLowerCase())
  );
  const kwRatio = suggestedKeywords.length > 0
    ? kwMatches.length / suggestedKeywords.length
    : 0.5;

  // 3. Depth indicators (explanations, comparisons, trade-offs)
  const depthPatterns = [
    /because|since|due to|reason/i,
    /trade-?off|advantage|disadvantage|pros?\b|cons?\b/i,
    /compared to|versus|unlike|differ/i,
    /step \d|first.*then|after that/i,
    /\d+%|\d+ (ms|seconds|hours|minutes|users|requests)/i,
    /consider|approach|strategy|pattern/i
  ];
  const depthMatches = depthPatterns.filter(p => p.test(answerText)).length;
  const depthRatio = Math.min(depthMatches / 3, 1);

  // 4. Answer completeness (word count factor)
  let completeness = 1.0;
  if (wordCount < 25) completeness = 0.5;
  else if (wordCount < 50) completeness = 0.75;
  else if (wordCount > 100) completeness = 1.0;

  // Composite
  let score = (techDensity * 30) + (kwRatio * 25) + (depthRatio * 25) + (completeness * 20);
  score = Math.round(Math.min(Math.max(score + 30, 30), 100));

  const details = {
    techTermsFound,
    keywordsMatched: kwMatches,
    depthIndicators: depthMatches,
    wordCount
  };

  return { score, details };
}

/**
 * Analyzes communication quality and clarity
 */
function analyzeCommunication(answerText) {
  const answerLower = answerText.toLowerCase();
  const sentences = answerText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const wordCount = answerText.split(/\s+/).filter(Boolean).length;

  // 1. STAR method adherence
  const starMatches = STAR_KEYWORDS.filter(kw =>
    answerLower.includes(kw)
  );
  const starScore = Math.min(starMatches.length / 5, 1);

  // 2. Transition word usage (logical flow)
  const transitionsUsed = TRANSITION_WORDS.filter(tw =>
    answerLower.includes(tw)
  );
  const transitionScore = Math.min(transitionsUsed.length / 3, 1);

  // 3. Sentence variety (avg sentence length variation)
  let sentenceVariety = 0.5;
  if (sentences.length > 1) {
    const lengths = sentences.map(s => s.trim().split(/\s+/).length);
    const avgLen = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avgLen, 2), 0) / lengths.length;
    sentenceVariety = Math.min(Math.sqrt(variance) / 8, 1); // normalized
  }

  // 4. Professional vocabulary usage
  const proVocab = PROFESSIONAL_VOCAB.filter(v =>
    answerLower.includes(v)
  );
  const proVocabScore = Math.min(proVocab.length / 4, 1);

  // 5. Structure check (multiple sentences, not a wall of text)
  let structureScore = 0.7;
  if (sentences.length >= 3 && sentences.length <= 8) structureScore = 1.0;
  else if (sentences.length >= 2) structureScore = 0.8;
  else if (sentences.length >= 1 && wordCount > 30) structureScore = 0.6;

  // Composite
  let score = (starScore * 25) + (transitionScore * 20) + (sentenceVariety * 15) + (proVocabScore * 20) + (structureScore * 20);
  score = Math.round(Math.min(Math.max(score + 30, 30), 100));

  const details = {
    starKeywordsUsed: starMatches,
    transitionsUsed,
    sentenceCount: sentences.length,
    professionalVocab: proVocab,
    avgSentenceLength: sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0
  };

  return { score, details };
}

/**
 * Analyzes grammar quality and professional tone
 */
function analyzeGrammar(answerText) {
  const answerLower = answerText.toLowerCase();
  const wordCount = answerText.split(/\s+/).filter(Boolean).length;

  // 1. Filler word detection
  let totalFillers = 0;
  const fillersFound = [];
  FILLER_WORDS.forEach(filler => {
    const regex = new RegExp(`\\b${filler.replace(/\s+/g, "\\s+")}\\b`, "gi");
    const matches = answerText.match(regex);
    if (matches) {
      totalFillers += matches.length;
      fillersFound.push({ word: filler, count: matches.length });
    }
  });
  const fillerPenalty = Math.min(totalFillers * 5, 40);

  // 2. Grammar error detection
  const grammarIssues = [];
  GRAMMAR_ISSUES.forEach(issue => {
    if (issue.pattern.test(answerText)) {
      grammarIssues.push(issue.label);
      issue.pattern.lastIndex = 0; // reset regex state
    }
  });
  const grammarPenalty = Math.min(grammarIssues.length * 6, 30);

  // 3. Capitalization check (first letter of sentences)
  const sentences = answerText.split(/[.!?]\s+/);
  let capsIssues = 0;
  sentences.forEach(s => {
    const trimmed = s.trim();
    if (trimmed.length > 0 && trimmed[0] !== trimmed[0].toUpperCase()) {
      capsIssues++;
    }
  });
  const capsPenalty = Math.min(capsIssues * 3, 15);

  // 4. Repetition check (repeated words in proximity)
  const words = answerLower.split(/\s+/).filter(w => w.length > 4);
  const wordFreq = {};
  words.forEach(w => { wordFreq[w] = (wordFreq[w] || 0) + 1; });
  const repeatedWords = Object.entries(wordFreq)
    .filter(([, count]) => count > 3)
    .map(([word]) => word);
  const repetitionPenalty = Math.min(repeatedWords.length * 4, 15);

  // 5. Professional tone bonus
  const toneIndicators = [
    /\bi believe\b/i, /\bin my experience\b/i, /\bspecifically\b/i,
    /\beffectively\b/i, /\bsuccessfully\b/i, /\bstrategically\b/i
  ];
  const toneBonus = toneIndicators.filter(p => p.test(answerText)).length * 3;

  // Composite
  let score = 95 - fillerPenalty - grammarPenalty - capsPenalty - repetitionPenalty + toneBonus;
  score = Math.round(Math.min(Math.max(score, 25), 100));

  const details = {
    fillersFound,
    totalFillers,
    grammarIssues,
    capsIssues,
    repeatedWords,
    toneBonus: toneBonus > 0
  };

  return { score, details };
}


// ─── STRENGTHS & IMPROVEMENTS GENERATOR ─────────────────────

function generateStrengths(relevance, technical, communication, grammar) {
  const strengths = [];

  // Relevance strengths
  if (relevance.score >= 80) {
    strengths.push("Excellent focus on the question topic with strong keyword coverage.");
  }
  if (relevance.details.hasExamples) {
    strengths.push("Effective use of concrete examples to illustrate points.");
  }
  if (relevance.details.hasNumbers) {
    strengths.push("Strong quantitative backing with specific metrics and numbers.");
  }

  // Technical strengths
  if (technical.score >= 80) {
    strengths.push("Deep technical understanding demonstrated with industry-standard terminology.");
  }
  if (technical.details.techTermsFound.length >= 4) {
    strengths.push(`Rich technical vocabulary: ${technical.details.techTermsFound.slice(0, 5).join(", ")}.`);
  }
  if (technical.details.depthIndicators >= 3) {
    strengths.push("Thorough analysis with trade-offs and comparative reasoning.");
  }

  // Communication strengths
  if (communication.score >= 80) {
    strengths.push("Well-structured response with logical flow and clear organization.");
  }
  if (communication.details.starKeywordsUsed.length >= 3) {
    strengths.push("Strong STAR methodology adherence for behavioral framing.");
  }
  if (communication.details.professionalVocab.length >= 3) {
    strengths.push("Professional and polished vocabulary choices throughout.");
  }
  if (communication.details.transitionsUsed.length >= 2) {
    strengths.push("Smooth logical transitions between ideas enhance readability.");
  }

  // Grammar strengths
  if (grammar.score >= 85) {
    strengths.push("Clean language with minimal filler words and strong grammar.");
  }
  if (grammar.details.toneBonus) {
    strengths.push("Confident, professional tone that conveys authority.");
  }

  // Ensure at least 2 strengths
  if (strengths.length < 2) {
    strengths.push("Engaged confidently with the question prompt.");
    strengths.push("Demonstrated willingness to share relevant perspective.");
  }

  return strengths.slice(0, 6);
}

function generateImprovements(relevance, technical, communication, grammar) {
  const improvements = [];

  // Relevance improvements
  if (relevance.score < 70) {
    if (relevance.details.matchedKeywords.length < relevance.details.totalKeywords / 2) {
      improvements.push(`Address more key concepts: "${relevance.details.totalKeywords - relevance.details.matchedKeywords.length}" suggested keywords were missed.`);
    }
    if (!relevance.details.hasExamples) {
      improvements.push("Include concrete examples (e.g., \"for instance…\") to strengthen relevance.");
    }
    if (!relevance.details.hasNumbers) {
      improvements.push("Add quantifiable metrics or statistics to ground your arguments.");
    }
  }

  // Technical improvements
  if (technical.score < 70) {
    improvements.push("Incorporate more domain-specific technical terminology to demonstrate expertise.");
    if (technical.details.depthIndicators < 2) {
      improvements.push("Discuss trade-offs, comparisons, or step-by-step reasoning for greater depth.");
    }
  }

  // Communication improvements
  if (communication.score < 70) {
    if (communication.details.starKeywordsUsed.length < 2) {
      improvements.push("Structure answers using the STAR method (Situation, Task, Action, Result).");
    }
    if (communication.details.transitionsUsed.length < 2) {
      improvements.push("Use transition phrases (\"therefore\", \"additionally\") for smoother logical flow.");
    }
    if (communication.details.sentenceCount < 3) {
      improvements.push("Expand your response into multiple well-formed sentences for clarity.");
    }
  }

  // Grammar improvements
  if (grammar.score < 80) {
    if (grammar.details.totalFillers > 2) {
      const topFillers = grammar.details.fillersFound.slice(0, 3).map(f => `"${f.word}"`).join(", ");
      improvements.push(`Reduce filler words (${topFillers}) — ${grammar.details.totalFillers} instances detected.`);
    }
    if (grammar.details.grammarIssues.length > 0) {
      improvements.push(`Grammar check: ${grammar.details.grammarIssues[0]}.`);
    }
    if (grammar.details.repeatedWords.length > 0) {
      improvements.push(`Vary vocabulary — "${grammar.details.repeatedWords[0]}" is used excessively.`);
    }
  }

  // Ensure at least 2 improvements
  if (improvements.length < 2) {
    improvements.push("Consider adding more specific metrics (percentages, timelines) to strengthen claims.");
    improvements.push("Practice structuring key points into a beginning-middle-conclusion format.");
  }

  return improvements.slice(0, 6);
}


// ─── PUBLIC API ──────────────────────────────────────────────

/**
 * Evaluates a single answer against a question.
 * Returns detailed per-dimension scores, overall score, strengths, and improvements.
 */
export function evaluateAnswer(questionText, answerText, suggestedKeywords = []) {
  const relevance = analyzeRelevance(questionText, answerText, suggestedKeywords);
  const technical = analyzeTechnical(answerText, suggestedKeywords);
  const communication = analyzeCommunication(answerText);
  const grammar = analyzeGrammar(answerText);

  // Weighted overall score
  const overall = Math.round(
    (relevance.score * 0.30) +
    (technical.score * 0.25) +
    (communication.score * 0.25) +
    (grammar.score * 0.20)
  );

  const strengths = generateStrengths(relevance, technical, communication, grammar);
  const improvements = generateImprovements(relevance, technical, communication, grammar);

  // Generate a concise AI summary
  let summary = "";
  if (overall >= 85) {
    summary = "Outstanding response! You demonstrated strong domain knowledge, clear structure, and professional delivery. Keep this standard for all future answers.";
  } else if (overall >= 70) {
    summary = "Solid answer with good foundations. Strengthen your response by adding more technical depth and concrete examples to push into the excellent range.";
  } else if (overall >= 55) {
    summary = "Decent attempt, but there's significant room for improvement. Focus on directly addressing the question keywords and structuring your response with the STAR method.";
  } else {
    summary = "This response needs considerable work. Revisit the core question, include relevant technical terminology, and organize your thoughts clearly before responding.";
  }

  return {
    overall,
    summary,
    dimensions: {
      relevance: { score: relevance.score, label: "Relevance", icon: "feather-target", color: "var(--indigo-500)", details: relevance.details },
      technical: { score: technical.score, label: "Technical Depth", icon: "feather-cpu", color: "var(--purple-500)", details: technical.details },
      communication: { score: communication.score, label: "Communication", icon: "feather-message-circle", color: "var(--emerald-500)", details: communication.details },
      grammar: { score: grammar.score, label: "Grammar & Tone", icon: "feather-edit-3", color: "var(--amber-500)", details: grammar.details }
    },
    strengths,
    improvements
  };
}

/**
 * Evaluates all answers in a completed session.
 * Returns aggregate results for the full session.
 */
export function evaluateSession(answersArray) {
  if (!answersArray || answersArray.length === 0) return null;

  const results = answersArray.map(ans =>
    evaluateAnswer(ans.questionText, ans.answerText, ans.suggestedKeywords || [])
  );

  // Aggregate dimension averages
  const dimKeys = ["relevance", "technical", "communication", "grammar"];
  const avgDimensions = {};
  dimKeys.forEach(key => {
    const avg = Math.round(
      results.reduce((sum, r) => sum + r.dimensions[key].score, 0) / results.length
    );
    avgDimensions[key] = avg;
  });

  const overallAvg = Math.round(
    results.reduce((sum, r) => sum + r.overall, 0) / results.length
  );

  // Merge unique strengths and improvements (deduplicated)
  const allStrengths = [...new Set(results.flatMap(r => r.strengths))].slice(0, 6);
  const allImprovements = [...new Set(results.flatMap(r => r.improvements))].slice(0, 6);

  return {
    overall: overallAvg,
    dimensions: avgDimensions,
    perQuestion: results,
    strengths: allStrengths,
    improvements: allImprovements,
    questionCount: answersArray.length
  };
}

/**
 * Returns a letter grade and badge style based on score
 */
export function getGradeInfo(score) {
  if (score >= 90) return { grade: "A+", label: "Exceptional", badgeClass: "eval-badge-excellent" };
  if (score >= 80) return { grade: "A", label: "Excellent", badgeClass: "eval-badge-excellent" };
  if (score >= 70) return { grade: "B+", label: "Good", badgeClass: "eval-badge-good" };
  if (score >= 60) return { grade: "B", label: "Solid", badgeClass: "eval-badge-good" };
  if (score >= 50) return { grade: "C+", label: "Average", badgeClass: "eval-badge-average" };
  if (score >= 40) return { grade: "C", label: "Below Average", badgeClass: "eval-badge-poor" };
  return { grade: "D", label: "Needs Work", badgeClass: "eval-badge-poor" };
}

/**
 * Renders the HTML for a per-answer evaluation card
 */
export function renderEvaluationCard(evaluation) {
  const { overall, summary, dimensions, strengths, improvements } = evaluation;
  const grade = getGradeInfo(overall);

  const dimensionBars = Object.values(dimensions).map(dim => {
    const barWidth = dim.score;
    return `
      <div class="eval-dim-row">
        <div class="eval-dim-info">
          <i class="${dim.icon}" style="color:${dim.color};font-size:0.85rem;"></i>
          <span class="eval-dim-label">${dim.label}</span>
        </div>
        <div class="eval-dim-bar-wrap">
          <div class="eval-dim-bar">
            <div class="eval-dim-bar-fill" style="width:${barWidth}%;background:${dim.color};"></div>
          </div>
          <span class="eval-dim-score" style="color:${dim.color};">${dim.score}</span>
        </div>
      </div>`;
  }).join("");

  const strengthsHtml = strengths.slice(0, 4).map(s =>
    `<li><i class="feather-check-circle" style="color:var(--emerald-500);flex-shrink:0;margin-top:2px;"></i><span>${s}</span></li>`
  ).join("");

  const improvementsHtml = improvements.slice(0, 4).map(i =>
    `<li><i class="feather-arrow-up-right" style="color:var(--amber-500);flex-shrink:0;margin-top:2px;"></i><span>${i}</span></li>`
  ).join("");

  return `
    <div class="eval-card glass-card fade-in" id="eval-card-latest">
      <div class="eval-card-header">
        <div class="eval-card-title-row">
          <div class="eval-card-icon">
            <i class="feather-zap"></i>
          </div>
          <div>
            <h3 class="eval-card-title">AI Evaluation Report</h3>
            <span class="eval-card-subtitle">Real-time answer analysis</span>
          </div>
        </div>
        <div class="eval-score-ring-wrap">
          <div class="eval-score-ring ${grade.badgeClass}">
            <span class="eval-score-value">${overall}</span>
            <span class="eval-score-unit">%</span>
          </div>
          <span class="eval-grade-badge ${grade.badgeClass}">${grade.grade} — ${grade.label}</span>
        </div>
      </div>

      <p class="eval-summary">${summary}</p>

      <div class="eval-dimensions">
        ${dimensionBars}
      </div>

      <div class="eval-feedback-grid">
        <div class="eval-feedback-section eval-strengths">
          <h4><i class="feather-star" style="color:var(--emerald-500);"></i> Strengths</h4>
          <ul class="eval-list">${strengthsHtml}</ul>
        </div>
        <div class="eval-feedback-section eval-improvements">
          <h4><i class="feather-trending-up" style="color:var(--amber-500);"></i> Areas to Improve</h4>
          <ul class="eval-list">${improvementsHtml}</ul>
        </div>
      </div>
    </div>`;
}

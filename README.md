# PrepAI - AI Interview Preparation Platform

PrepAI is a feature-rich, high-performance web platform built with a premium glassmorphic visual aesthetic. It enables candidates to optimize their resumes for ATS systems and engage in dynamic, real-time mock interviews with immediate metric feedback.

---

## Key Features

1. **User Accounts & Session Persistence**:
   - Secure login and registration flows built with state persistence in `localStorage`.
   - Populated with a high-fidelity default profile (`johndoe`) to enable instant preview of stats and historical interview logs.

2. **Resume Optimizer (ATS Evaluator)**:
   - Drag-and-drop file upload simulator mapping skill profiles and keyword alignments.
   - Comprehensive score indicators pointing out missing industry buzzwords.
   - AI-driven before/after metric-aligned bullet optimizer suggestions.

3. **Interview Simulator**:
   - Customizable focus tracks (Behavioral, Technical, or Mixed) across different experience tiers (Junior, Mid, Senior).
   - Dynamic question parsing linked directly to target role structures and skills fetched from uploaded resumes.
   - Integrated browser-native Speech Synthesis (Text-to-Speech) playing back AI questions.
   - Integrated speech-to-text recorders simulating real-world conversational transcribers.
   - Stopwatches, word counters, and quick hints helper widgets.

4. **Coaching & Feedback Dashboard**:
   - Overall competency analytics (Technical, Structure, Delivery, and Polish).
   - Responsive custom SVG spider/radar graphs demonstrating performance visually.
   - Core strengths lists and actionable optimization tracks.
   - Highly interactive annotated transcripts highlighting disfluencies / verbal fillers (red warnings) and robust keywords (green tags) with custom hoverable tooltip tips.

---

## Technical Architecture

Built as a Single Page Application (SPA) using standard modern web conventions:
- **Core Engine**: HTML5 / ES6 JavaScript modules.
- **Design System**: Vanilla CSS featuring responsive flex layouts, grid layers, custom animations, keyframe loops, HSL themes, and fluid glassmorphism layers.
- **Icon Libraries**: Feather Icons webfont, Bootstrap Icons SVG.
- **Zero Heavy Installs**: Minimal configuration requirements.

---

## Getting Started Locally

Modern browsers enforce CORS safety bounds, preventing ES6 modules from loading via the `file://` protocol. To run the platform locally, launch a basic local development server:

### Option A: NPM & Vite (Recommended)
1. Ensure you have [Node.js](https://nodejs.org/) installed.
2. Initialize developer dependencies:
   ```bash
   npm install
   ```
3. Boot the lightning-fast dev server:
   ```bash
   npm run dev
   ```
4. Open the displayed local address (e.g. `http://localhost:5173`) in your browser.

### Option B: Python (No Installations)
If you already have Python installed, launch a local server immediately without downloading anything:
- **Python 3.x**:
  ```bash
  python -m http.server 8000
  ```
- **Python 2.x**:
  ```bash
  python -m SimpleHTTPServer 8000
  ```
Then open `http://localhost:8000` in your web browser.

### Option C: VS Code Live Server
If you use Visual Studio Code, right-click `index.html` and click **Open with Live Server**.

---

## Optional Backend (Local Authentication)

This project includes a lightweight Node.js + SQLite backend for storing user credentials.

- Install dependencies:

```bash
npm install
```

- Start the auth server:

```bash
npm run start-server
```

The server runs on `http://localhost:3000` by default and exposes `/api/register` and `/api/login` endpoints. The frontend will automatically attempt to use these endpoints; if the server is not running the app falls back to the built-in client-side `localStorage` mock user store.

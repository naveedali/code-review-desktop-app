# Code Review Desktop App

An AI-powered code review desktop app for macOS, built with Electron + React. A desktop port of the [claude-code-review](https://github.com/naveedali163/claude-code-review) Android app.

## Features

- **AI Code Review** — paste any code and get structured issues + optimization suggestions
- **Multiple AI providers** — Claude (claude-opus-4-6), ChatGPT (gpt-4o), Gemini (gemini-1.5-pro)
- **AI Refactoring** — one-click refactored version with confirmation before applying
- **Split-pane layout** — code editor on the left, results on the right
- **Issues tab** — severity badges (ERROR / WARNING / INFO) with line numbers and fix suggestions
- **Optimizations tab** — type chips (PERFORMANCE / READABILITY / MEMORY / BEST PRACTICE) with before/after code
- **Settings screen** — switch providers and manage API keys (stored locally on-device)
- **Dark / Light theme** — toggle via the top-bar ☀ button

## Setup

### 1. Install dependencies

```bash
cd code-review-desktop-app
npm install
```

### 2. Run in development mode

```bash
npm run dev
```

This starts the Vite dev server and opens Electron simultaneously.

### 3. Build for production

```bash
npm start
```

This builds the React app then launches Electron loading the built files.

## Adding your API Key

1. Launch the app and click the **⚙** (Settings) button in the top bar
2. Select your preferred AI provider
3. Paste your API key into the corresponding field
4. Click **Save Settings**

API keys are stored locally in `~/Library/Application Support/code-review-desktop/settings.json` and are never sent anywhere except the chosen provider's own API.

| Provider | Where to get a key |
|---|---|
| Claude | console.anthropic.com/settings/keys |
| ChatGPT | platform.openai.com/api-keys |
| Gemini | aistudio.google.com/app/apikey |

## Project structure

```
├── electron/
│   ├── main.cjs          Electron main process — window, IPC, AI API calls
│   └── preload.cjs       Context bridge exposing safe IPC methods to React
├── src/
│   ├── App.jsx            Root app: state, routing, dialogs, snackbar
│   ├── index.css          Full design system (CSS custom properties, dark+light)
│   ├── components/
│   │   ├── TopBar.jsx
│   │   ├── CodeEditorPanel.jsx
│   │   ├── ResultsPanel.jsx
│   │   ├── IssueCard.jsx
│   │   └── OptimizationCard.jsx
│   │   └── SettingsScreen.jsx
│   └── services/
│       └── aiService.js   Thin IPC wrapper (reviewCode, refactorCode, settings)
├── index.html
├── vite.config.js
└── package.json
```

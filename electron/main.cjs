const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const fs = require('fs')
const https = require('https')

const isDev = process.env.ELECTRON_ENV === 'development'

// ── Settings persistence ──────────────────────────────────────────────────────

const settingsPath = path.join(app.getPath('userData'), 'settings.json')

function readSettings() {
  try {
    if (fs.existsSync(settingsPath)) {
      return JSON.parse(fs.readFileSync(settingsPath, 'utf-8'))
    }
  } catch {}
  return { selectedProvider: 'OPENAI', apiKeys: { OPENAI: '', CLAUDE: '', GEMINI: '' } }
}

function writeSettings(settings) {
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8')
}

// ── HTTP helper ───────────────────────────────────────────────────────────────

function httpsPost(url, headers, body) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
    }
    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', (chunk) => (data += chunk))
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data)
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`))
        }
      })
    })
    req.on('error', reject)
    req.setTimeout(90000, () => { req.destroy(); reject(new Error('Request timed out')) })
    req.write(JSON.stringify(body))
    req.end()
  })
}

// ── AI prompts ────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT_REVIEW = `You are an expert code reviewer. Analyse the provided code and return ONLY a raw JSON object — no markdown, no code fences, no commentary.
Use exactly this structure:
{
  "issues": [
    {
      "id": "issue_1",
      "severity": "ERROR | WARNING | INFO",
      "line_number": <integer or null>,
      "title": "<short headline>",
      "description": "<full explanation>",
      "suggestion": "<optional fix>"
    }
  ],
  "optimizations": [
    {
      "id": "opt_1",
      "type": "PERFORMANCE | READABILITY | MEMORY | BEST_PRACTICE",
      "title": "<short headline>",
      "description": "<why it matters>",
      "before_code": "<optional snippet>",
      "after_code": "<optional improved snippet>"
    }
  ],
  "summary": "<one-sentence summary e.g. Found 3 issues · 2 optimizations>"
}
Rules:
- severity must be ERROR, WARNING, or INFO (uppercase)
- type must be PERFORMANCE, READABILITY, MEMORY, or BEST_PRACTICE
- Return the raw JSON object only — no markdown code fences`

const SYSTEM_PROMPT_REFACTOR = `You are an expert developer. Refactor the provided code applying best practices, idiomatic patterns, and optimisations.
Return ONLY a raw JSON object — no markdown, no code fences:
{
  "issues": [],
  "optimizations": [],
  "refactored_code": "<complete refactored source code>",
  "summary": "Code has been refactored."
}
Return the raw JSON object only — no markdown code fences.`

// ── AI service implementations ────────────────────────────────────────────────

function parseAiJson(text) {
  // Strip markdown code fences if present
  let clean = text.trim()
  clean = clean.replace(/^```json\s*/i, '').replace(/^```\s*/i, '')
  clean = clean.replace(/\s*```$/, '').trim()
  // Find the outermost JSON object
  const start = clean.indexOf('{')
  const end = clean.lastIndexOf('}')
  if (start !== -1 && end !== -1) {
    clean = clean.slice(start, end + 1)
  }
  return JSON.parse(clean)
}

async function callOpenAI(apiKey, model, systemPrompt, userMessage) {
  const raw = await httpsPost(
    'https://api.openai.com/v1/chat/completions',
    { Authorization: `Bearer ${apiKey}` },
    {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,
    }
  )
  const resp = JSON.parse(raw)
  const content = resp.choices?.[0]?.message?.content
  if (!content) throw new Error('OpenAI returned no content')
  return parseAiJson(content)
}

async function callClaude(apiKey, model, systemPrompt, userMessage) {
  const raw = await httpsPost(
    'https://api.anthropic.com/v1/messages',
    { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    {
      model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }
  )
  const resp = JSON.parse(raw)
  const text = resp.content?.find((b) => b.type === 'text')?.text
  if (!text) throw new Error('Claude returned no text content')
  return parseAiJson(text)
}

async function callGemini(apiKey, model, systemPrompt, userMessage) {
  const raw = await httpsPost(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {},
    {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { temperature: 0.3 },
    }
  )
  const resp = JSON.parse(raw)
  const text = resp.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('Gemini returned no content')
  return parseAiJson(text)
}

const PROVIDERS = {
  OPENAI:  { displayName: 'ChatGPT', model: 'gpt-4o',              call: callOpenAI  },
  CLAUDE:  { displayName: 'Claude',  model: 'claude-opus-4-6',     call: callClaude  },
  GEMINI:  { displayName: 'Gemini',  model: 'gemini-1.5-pro',      call: callGemini  },
}

async function runAiCall(provider, apiKey, systemPrompt, code) {
  const p = PROVIDERS[provider]
  if (!p) throw new Error(`Unknown provider: ${provider}`)
  const userMessage = `Review this code:\n\n\`\`\`\n${code}\n\`\`\``
  const dto = await p.call(apiKey, p.model, systemPrompt, userMessage)

  // Map DTO to domain model
  const issues = (dto.issues || []).map((i) => ({
    id:          i.id || `issue_${Math.random()}`,
    severity:    ['ERROR', 'WARNING', 'INFO'].includes(i.severity) ? i.severity : 'INFO',
    lineNumber:  i.line_number ?? null,
    title:       i.title || '',
    description: i.description || '',
    suggestion:  i.suggestion || null,
  }))

  const optimizations = (dto.optimizations || []).map((o) => ({
    id:          o.id || `opt_${Math.random()}`,
    type:        ['PERFORMANCE', 'READABILITY', 'MEMORY', 'BEST_PRACTICE'].includes(o.type)
                   ? o.type : 'BEST_PRACTICE',
    title:       o.title || '',
    description: o.description || '',
    beforeCode:  o.before_code || null,
    afterCode:   o.after_code  || null,
  }))

  return {
    issues,
    optimizations,
    refactoredCode: dto.refactored_code || null,
    summary: dto.summary || `Found ${issues.length} issues · ${optimizations.length} optimizations`,
  }
}

// ── IPC handlers ──────────────────────────────────────────────────────────────

ipcMain.handle('get-settings', () => readSettings())

ipcMain.handle('save-settings', (_event, settings) => {
  writeSettings(settings)
  return { ok: true }
})

ipcMain.handle('review-code', async (_event, { code, provider, apiKey }) => {
  return runAiCall(provider, apiKey, SYSTEM_PROMPT_REVIEW, code)
})

ipcMain.handle('refactor-code', async (_event, { code, provider, apiKey }) => {
  return runAiCall(provider, apiKey, SYSTEM_PROMPT_REFACTOR, code)
})

// ── Window ────────────────────────────────────────────────────────────────────

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#130808',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

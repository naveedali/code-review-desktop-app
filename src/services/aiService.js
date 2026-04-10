/**
 * AI service — thin wrapper over Electron IPC.
 * In a browser context (non-Electron) it throws a clear error.
 */

function getAPI() {
  if (typeof window !== 'undefined' && window.electronAPI) return window.electronAPI
  throw new Error('electronAPI not available — are you running in Electron?')
}

export async function getSettings() {
  return getAPI().getSettings()
}

export async function saveSettings(settings) {
  return getAPI().saveSettings(settings)
}

/**
 * @param {string} code
 * @param {string} provider  'OPENAI' | 'CLAUDE' | 'GEMINI'
 * @param {string} apiKey
 * @returns {Promise<ReviewResult>}
 */
export async function reviewCode(code, provider, apiKey) {
  return getAPI().reviewCode({ code, provider, apiKey })
}

/**
 * @param {string} code
 * @param {string} provider
 * @param {string} apiKey
 * @returns {Promise<ReviewResult>}
 */
export async function refactorCode(code, provider, apiKey) {
  return getAPI().refactorCode({ code, provider, apiKey })
}

export const PROVIDERS = [
  {
    id:          'OPENAI',
    displayName: 'ChatGPT',
    modelName:   'gpt-4o',
    keyHint:     'sk-...',
    keyUrl:      'platform.openai.com/api-keys',
  },
  {
    id:          'CLAUDE',
    displayName: 'Claude',
    modelName:   'claude-opus-4-6',
    keyHint:     'sk-ant-...',
    keyUrl:      'console.anthropic.com/settings/keys',
  },
  {
    id:          'GEMINI',
    displayName: 'Gemini',
    modelName:   'gemini-1.5-pro',
    keyHint:     'AIza...',
    keyUrl:      'aistudio.google.com/app/apikey',
  },
]

import { useState, useEffect, useCallback } from 'react'
import TopBar from './components/TopBar'
import CodeEditorPanel from './components/CodeEditorPanel'
import ResultsPanel from './components/ResultsPanel'
import SettingsScreen from './components/SettingsScreen'
import { getSettings, reviewCode, refactorCode } from './services/aiService'
import './App.css'

const SCREEN_MAIN     = 'main'
const SCREEN_SETTINGS = 'settings'

export default function App() {
  // ── Theme ─────────────────────────────────────────────────────────────────
  const [isDark, setIsDark] = useState(true)
  const toggleTheme = () => setIsDark(d => !d)

  // ── Settings ──────────────────────────────────────────────────────────────
  const [settings, setSettings] = useState({
    selectedProvider: 'OPENAI',
    apiKeys: { OPENAI: '', CLAUDE: '', GEMINI: '' },
  })

  useEffect(() => {
    getSettings()
      .then(s => setSettings(s))
      .catch(() => {}) // ignore in non-Electron env
  }, [])

  // ── Navigation ────────────────────────────────────────────────────────────
  const [screen, setScreen] = useState(SCREEN_MAIN)

  // ── Code editor state ─────────────────────────────────────────────────────
  const [code, setCode] = useState('')

  // ── Review state ──────────────────────────────────────────────────────────
  const [reviewResult, setReviewResult]   = useState(null)
  const [lastResult,   setLastResult]     = useState(null)
  const [isLoading,    setIsLoading]      = useState(false)

  // ── Dialogs ───────────────────────────────────────────────────────────────
  const [showNoKeyDialog,       setShowNoKeyDialog]       = useState(false)
  const [pendingRefactoredCode, setPendingRefactoredCode] = useState(null)

  // ── Snackbar ──────────────────────────────────────────────────────────────
  const [snackbar, setSnackbar] = useState(null) // { message, id }

  const showSnackbar = useCallback((message) => {
    const id = Date.now()
    setSnackbar({ message, id })
    setTimeout(() => setSnackbar(prev => prev?.id === id ? null : prev), 4000)
  }, [])

  // ── Actions ───────────────────────────────────────────────────────────────
  function activeApiKey() {
    return settings.apiKeys[settings.selectedProvider] || ''
  }

  async function handleReview() {
    if (!code.trim()) { showSnackbar('Please enter some code before reviewing.'); return }
    const key = activeApiKey()
    if (!key) { setShowNoKeyDialog(true); return }

    setIsLoading(true)
    setReviewResult(null)
    try {
      const result = await reviewCode(code, settings.selectedProvider, key)
      setReviewResult(result)
      setLastResult(result)
      if (result.refactoredCode) setPendingRefactoredCode(result.refactoredCode)
    } catch (e) {
      showSnackbar(`Review failed: ${e.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleRefactor() {
    if (!lastResult) { showSnackbar('Run a review first before refactoring.'); return }
    const key = activeApiKey()
    if (!key) { setShowNoKeyDialog(true); return }

    setIsLoading(true)
    try {
      const result = await refactorCode(code, settings.selectedProvider, key)
      const merged = { ...lastResult, refactoredCode: result.refactoredCode }
      setReviewResult(merged)
      setLastResult(merged)
      if (result.refactoredCode) setPendingRefactoredCode(result.refactoredCode)
    } catch (e) {
      showSnackbar(`Refactor failed: ${e.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  function handleApplyRefactor() {
    if (pendingRefactoredCode) setCode(pendingRefactoredCode)
    setPendingRefactoredCode(null)
  }

  // ── Provider display name ─────────────────────────────────────────────────
  const providerNames = { OPENAI: 'ChatGPT', CLAUDE: 'Claude', GEMINI: 'Gemini' }
  const activeProviderName = providerNames[settings.selectedProvider] || settings.selectedProvider

  return (
    <div className={`app ${isDark ? 'dark' : 'light'}`}>
      {screen === SCREEN_SETTINGS ? (
        <SettingsScreen
          isDark={isDark}
          settings={settings}
          onSettingsChange={setSettings}
          onBack={() => setScreen(SCREEN_MAIN)}
        />
      ) : (
        <>
          <TopBar
            isDark={isDark}
            activeProviderName={activeProviderName}
            onToggleTheme={toggleTheme}
            onOpenSettings={() => setScreen(SCREEN_SETTINGS)}
          />

          <div className="split-pane">
            <CodeEditorPanel
              code={code}
              onCodeChange={setCode}
              onReviewClick={handleReview}
              isLoading={isLoading}
              isDark={isDark}
            />
            <div className="split-divider" />
            <ResultsPanel
              result={reviewResult}
              onRefactorClick={handleRefactor}
              isLoading={isLoading}
              isDark={isDark}
            />
          </div>
        </>
      )}

      {/* No API Key Dialog */}
      {showNoKeyDialog && (
        <div className="dialog-overlay" onClick={() => setShowNoKeyDialog(false)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-icon">🔑</div>
            <h2 className="dialog-title">API Key Required</h2>
            <p className="dialog-body">
              No API key is configured for {activeProviderName}.
              Add your key in Settings to enable AI-powered code review.
            </p>
            <div className="dialog-actions">
              <button
                className="btn btn-primary"
                onClick={() => { setShowNoKeyDialog(false); setScreen(SCREEN_SETTINGS) }}
              >
                ⚙ Add Key
              </button>
              <button className="btn btn-outlined" onClick={() => setShowNoKeyDialog(false)}>
                Not Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Refactored Code Dialog */}
      {pendingRefactoredCode && (
        <div className="dialog-overlay" onClick={() => setPendingRefactoredCode(null)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <h2 className="dialog-title">Apply Refactored Code?</h2>
            <p className="dialog-body">
              The AI has produced a refactored version of your code.
              Apply it to the editor? Your original code will be replaced.
            </p>
            <div className="dialog-actions">
              <button className="btn btn-primary" onClick={handleApplyRefactor}>Apply</button>
              <button className="btn btn-outlined" onClick={() => setPendingRefactoredCode(null)}>
                Keep Original
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      {snackbar && (
        <div className="snackbar">
          <span>{snackbar.message}</span>
          <button className="snackbar-close" onClick={() => setSnackbar(null)}>✕</button>
        </div>
      )}
    </div>
  )
}

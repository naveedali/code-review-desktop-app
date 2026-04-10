import { useState, useEffect } from 'react'
import { saveSettings, PROVIDERS } from '../services/aiService'

export default function SettingsScreen({ isDark, settings, onSettingsChange, onBack }) {
  const [localSettings, setLocalSettings] = useState(settings)
  const [showKeys,      setShowKeys]       = useState({})
  const [savedBanner,   setSavedBanner]    = useState(false)

  // Sync if parent settings change (e.g. first load)
  useEffect(() => { setLocalSettings(settings) }, [settings])

  function setProvider(id) {
    setLocalSettings(prev => ({ ...prev, selectedProvider: id }))
  }

  function setApiKey(providerId, value) {
    setLocalSettings(prev => ({
      ...prev,
      apiKeys: { ...prev.apiKeys, [providerId]: value },
    }))
  }

  function toggleKeyVisibility(providerId) {
    setShowKeys(prev => ({ ...prev, [providerId]: !prev[providerId] }))
  }

  async function handleSave() {
    try {
      await saveSettings(localSettings)
      onSettingsChange(localSettings)
      setSavedBanner(true)
      setTimeout(() => setSavedBanner(false), 3000)
    } catch (e) {
      console.error('Failed to save settings:', e)
    }
  }

  return (
    <div className="settings-screen">
      {/* Top bar */}
      <header className="topbar topbar--settings">
        <div style={{ width: 32 }} /> {/* spacer — keeps title centred */}
        <span className="topbar-title">Settings</span>
        <button className="icon-btn close-btn" onClick={onBack} title="Close Settings">
          ✕
        </button>
      </header>

      <div className="settings-body">
        {/* Provider selection */}
        <section className="settings-section">
          <h3 className="settings-section-title">AI Provider</h3>
          <div className="provider-list">
            {PROVIDERS.map(p => (
              <button
                key={p.id}
                className={`provider-card ${localSettings.selectedProvider === p.id ? 'provider-card--selected' : ''}`}
                onClick={() => setProvider(p.id)}
              >
                <div className="provider-card-radio">
                  <div className={`radio-outer ${localSettings.selectedProvider === p.id ? 'radio-outer--selected' : ''}`}>
                    {localSettings.selectedProvider === p.id && <div className="radio-inner" />}
                  </div>
                </div>
                <div className="provider-card-info">
                  <span className="provider-name">{p.displayName}</span>
                  <span className="provider-model">{p.modelName}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* API Keys */}
        <section className="settings-section">
          <h3 className="settings-section-title">API Keys</h3>
          <p className="settings-hint">Keys are stored only on this device and never shared.</p>
          <div className="api-key-list">
            {PROVIDERS.map(p => (
              <div key={p.id} className="api-key-field">
                <label className="api-key-label">{p.displayName} API Key</label>
                <div className="api-key-input-row">
                  <input
                    className="api-key-input"
                    type={showKeys[p.id] ? 'text' : 'password'}
                    value={localSettings.apiKeys[p.id] || ''}
                    onChange={e => setApiKey(p.id, e.target.value)}
                    placeholder={p.keyHint}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button
                    className="icon-btn show-hide-btn"
                    onClick={() => toggleKeyVisibility(p.id)}
                    title={showKeys[p.id] ? 'Hide key' : 'Show key'}
                  >
                    {showKeys[p.id] ? '🙈' : '👁'}
                  </button>
                </div>
                <span className="api-key-url">Get key at {p.keyUrl}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Saved banner */}
        {savedBanner && (
          <div className="saved-banner">
            <span>✓</span>
            <span>Settings saved. Using {PROVIDERS.find(p => p.id === localSettings.selectedProvider)?.displayName}.</span>
          </div>
        )}

        {/* Save button */}
        <button className="btn btn-primary save-btn" onClick={handleSave}>
          Save Settings
        </button>
      </div>
    </div>
  )
}

export default function TopBar({ isDark, activeProviderName, onToggleTheme, onOpenSettings }) {
  return (
    <header className="topbar">
      <div className="topbar-title-group">
        <span className="topbar-title">Code Review</span>
        <span className="topbar-provider-badge">{activeProviderName}</span>
      </div>
      <div className="topbar-actions">
        <button
          className="icon-btn"
          onClick={onToggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀' : '🌙'}
        </button>
        <button className="icon-btn" onClick={onOpenSettings} title="Settings">
          ⚙
        </button>
      </div>
    </header>
  )
}

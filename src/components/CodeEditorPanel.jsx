export default function CodeEditorPanel({ code, onCodeChange, onReviewClick, isLoading, isDark }) {
  const lineCount = code ? code.split('\n').length : 1

  return (
    <div className="editor-panel">
      {/* Panel header */}
      <div className="panel-header">
        <span className="panel-header-title">Code Editor</span>
        <span className="panel-header-subtitle">
          {code.trim() ? `${lineCount} line${lineCount !== 1 ? 's' : ''}` : 'Paste your code here'}
        </span>
      </div>

      {/* Editor area */}
      <div className="editor-body">
        <div className="editor-gutter">
          {Array.from({ length: Math.max(lineCount, 1) }, (_, i) => (
            <div key={i + 1} className="line-number">{i + 1}</div>
          ))}
        </div>
        <textarea
          className="editor-textarea"
          value={code}
          onChange={e => onCodeChange(e.target.value)}
          placeholder="// Paste your code here and click Review Code"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
      </div>

      {/* Review button bar */}
      <div className="editor-footer">
        {code.trim() && (
          <button className="btn btn-ghost btn-sm" onClick={() => onCodeChange('')}>
            Clear
          </button>
        )}
        <button
          className="btn btn-primary review-btn"
          onClick={onReviewClick}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Analysing…
            </>
          ) : (
            <>
              <span className="review-icon">▶</span>
              Review Code
            </>
          )}
        </button>
      </div>
    </div>
  )
}

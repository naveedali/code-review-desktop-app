import { useState } from 'react'

const SEVERITY_META = {
  ERROR:   { label: 'ERROR',   className: 'severity-error'   },
  WARNING: { label: 'WARNING', className: 'severity-warning' },
  INFO:    { label: 'INFO',    className: 'severity-info'    },
}

export default function IssueCard({ issue }) {
  const [expanded, setExpanded] = useState(false)
  const meta = SEVERITY_META[issue.severity] || SEVERITY_META.INFO

  return (
    <div
      className={`card issue-card issue-card--${issue.severity.toLowerCase()}`}
      onClick={() => setExpanded(e => !e)}
    >
      <div className="card-header">
        <div className="card-header-left">
          <span className={`severity-badge ${meta.className}`}>{meta.label}</span>
          {issue.lineNumber != null && (
            <span className="line-badge">Line {issue.lineNumber}</span>
          )}
        </div>
        <span className="card-chevron">{expanded ? '▲' : '▼'}</span>
      </div>

      <div className="card-title">{issue.title}</div>
      <p className="card-description">{issue.description}</p>

      {expanded && issue.suggestion && (
        <div className="card-suggestion">
          <span className="card-suggestion-label">Suggestion</span>
          <p className="card-suggestion-text">{issue.suggestion}</p>
        </div>
      )}
    </div>
  )
}

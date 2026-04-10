import { useState } from 'react'

const TYPE_META = {
  PERFORMANCE:   { label: 'PERFORMANCE',    className: 'opt-performance'  },
  READABILITY:   { label: 'READABILITY',    className: 'opt-readability'  },
  MEMORY:        { label: 'MEMORY',         className: 'opt-memory'       },
  BEST_PRACTICE: { label: 'BEST PRACTICE',  className: 'opt-best-practice'},
}

export default function OptimizationCard({ optimization }) {
  const [expanded, setExpanded] = useState(false)
  const meta = TYPE_META[optimization.type] || TYPE_META.BEST_PRACTICE
  const hasCode = optimization.beforeCode || optimization.afterCode

  return (
    <div
      className="card optimization-card"
      onClick={() => setExpanded(e => !e)}
    >
      <div className="card-header">
        <span className={`opt-type-chip ${meta.className}`}>{meta.label}</span>
        <span className="card-chevron">{expanded ? '▲' : '▼'}</span>
      </div>

      <div className="card-title">{optimization.title}</div>
      <p className="card-description">{optimization.description}</p>

      {expanded && hasCode && (
        <div className="opt-code-compare">
          {optimization.beforeCode && (
            <div className="code-block code-block--before">
              <span className="code-block-label">Before</span>
              <pre className="code-pre">{optimization.beforeCode}</pre>
            </div>
          )}
          {optimization.afterCode && (
            <div className="code-block code-block--after">
              <span className="code-block-label">After</span>
              <pre className="code-pre">{optimization.afterCode}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

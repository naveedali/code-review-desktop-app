import { useState } from 'react'
import IssueCard from './IssueCard'
import OptimizationCard from './OptimizationCard'

const TAB_ISSUES        = 0
const TAB_OPTIMIZATIONS = 1

export default function ResultsPanel({ result, onRefactorClick, isLoading }) {
  const [activeTab, setActiveTab] = useState(TAB_ISSUES)

  const issues        = result?.issues        || []
  const optimizations = result?.optimizations || []
  const summary       = result?.summary       || ''

  return (
    <div className="results-panel">
      {/* Header */}
      <div className="panel-header">
        <span className="panel-header-title">Review Results</span>
        {summary && (
          <span className="panel-header-subtitle">{summary}</span>
        )}
      </div>

      {/* Tab row */}
      <div className="tab-row">
        <button
          className={`tab-btn ${activeTab === TAB_ISSUES ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab(TAB_ISSUES)}
        >
          Issues
          {issues.length > 0 && (
            <span className="tab-badge tab-badge--error">{issues.length}</span>
          )}
        </button>
        <button
          className={`tab-btn ${activeTab === TAB_OPTIMIZATIONS ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab(TAB_OPTIMIZATIONS)}
        >
          Optimizations
          {optimizations.length > 0 && (
            <span className="tab-badge tab-badge--opt">{optimizations.length}</span>
          )}
        </button>
      </div>

      <div className="divider" />

      {/* Card list */}
      <div className="results-list">
        {isLoading ? (
          <div className="empty-state">
            <div className="spinner spinner--large" />
            <p className="empty-state-text">Analysing your code…</p>
          </div>
        ) : activeTab === TAB_ISSUES ? (
          issues.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">✓</span>
              <p className="empty-state-text">
                {result ? 'No issues detected.\nYour code looks clean!' : 'Run a review to see results.'}
              </p>
            </div>
          ) : (
            <div className="card-list">
              {issues.map(issue => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          )
        ) : (
          optimizations.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">✦</span>
              <p className="empty-state-text">
                {result ? 'No optimizations found.' : 'Run a review to see results.'}
              </p>
            </div>
          ) : (
            <div className="card-list">
              {optimizations.map(opt => (
                <OptimizationCard key={opt.id} optimization={opt} />
              ))}
            </div>
          )
        )}
      </div>

      <div className="divider" />

      {/* Refactor button bar */}
      <div className="refactor-bar">
        <button
          className="btn btn-brand"
          onClick={onRefactorClick}
          disabled={isLoading}
        >
          <span>🔧</span>
          Refactor Code
        </button>
      </div>
    </div>
  )
}

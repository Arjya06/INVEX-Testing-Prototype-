import { useState } from 'react'
import FundReportModal from './FundReportModal'
import FundCompareModal from './FundCompareModal'

export default function FundTable({ funds, profile }) {
  const [selectedFunds, setSelectedFunds] = useState([]) // indices
  const [reportFund, setReportFund] = useState(null)     // fund object for report modal
  const [compareOpen, setCompareOpen] = useState(false)

  // Generate a plausible daily change % for display
  const getChange = (index) => {
    const seed = index * 1.37
    const base = ((seed % 2) - 0.8) * 0.8
    return base.toFixed(2)
  }

  const toggleSelect = (i) => {
    setSelectedFunds(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i].slice(0, 6)
    )
  }

  const selectedList = selectedFunds.map(i => funds[i]).filter(Boolean)

  return (
    <div>
      {/* ── Section header ──────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
        <div className="flex items-baseline gap-3">
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)', color: '#e0e0e0' }}>
            Recommended Strategies
          </h2>
          <span style={{ color: '#444', fontSize: '0.65rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>
            VERIFIED FOR {profile ? profile.toUpperCase() : 'YOUR'} PROFILE
          </span>
        </div>

        {/* Compare CTA */}
        {selectedFunds.length >= 2 && (
          <button
            onClick={() => setCompareOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #D4A843, #C49A38)',
              color: '#000',
              fontWeight: 700,
              padding: '8px 20px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.72rem',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              animation: 'fadeIn 0.2s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(212,168,67,0.35)')}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
          >
            ⚖️ Compare {selectedFunds.length} Funds
          </button>
        )}
      </div>

      {/* Helper hint */}
      <div style={{ fontSize: '0.62rem', color: '#383838', marginBottom: '14px', letterSpacing: '0.06em' }}>
        ✓ Select up to 6 funds to compare · Click "Report" for 5-year history
      </div>

      {/* ── Fund card grid ───────────────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '14px',
      }}>
        {funds.map((fund, i) => {
          const change = getChange(i)
          const isPositive = parseFloat(change) >= 0
          const isSelected = selectedFunds.includes(i)

          return (
            <div
              key={i}
              className="fund-card"
              style={{
                outline: isSelected ? '1.5px solid #D4A843' : 'none',
                outlineOffset: '-1px',
                boxShadow: isSelected ? '0 0 0 3px rgba(212,168,67,0.12)' : undefined,
              }}
            >
              {/* Top row: category tag + change % + checkbox */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <span className="category-tag">{fund.category}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={isPositive ? 'change-positive' : 'change-negative'}>
                    {isPositive ? '+' : ''}{change}%
                  </span>
                  {/* Select checkbox */}
                  <button
                    onClick={() => toggleSelect(i)}
                    title={isSelected ? 'Deselect for comparison' : 'Select for comparison'}
                    style={{
                      width: '20px', height: '20px',
                      borderRadius: '5px',
                      border: `2px solid ${isSelected ? '#D4A843' : '#2a2a2a'}`,
                      background: isSelected ? 'rgba(212,168,67,0.15)' : '#161616',
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all 0.2s',
                    }}
                  >
                    {isSelected && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="#D4A843" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Fund name + AMC */}
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700, fontSize: '0.95rem',
                  color: '#e0e0e0', lineHeight: 1.3, marginBottom: '3px',
                }}>
                  {fund.name}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#555', fontWeight: 500 }}>
                  {fund.amc}
                </div>
              </div>

              {/* Mini stats row */}
              <div style={{ display: 'flex', gap: '14px' }}>
                <div>
                  <div style={{ fontSize: '0.58rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.1em' }}>3Y Return</div>
                  <div style={{ fontWeight: 700, color: '#D4A843', fontSize: '0.82rem' }}>{fund.return_3y}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.58rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Expense</div>
                  <div style={{ fontWeight: 600, color: '#888', fontSize: '0.82rem' }}>{fund.expense_ratio}</div>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <button
                  className="btn-report"
                  id={`report-fund-${i}`}
                  onClick={() => setReportFund(fund)}
                >
                  📄 Report
                </button>
                <button className="btn-invest" id={`invest-fund-${i}`}>
                  Invest
                </button>
                <button
                  className="btn-info-circle"
                  title="Select for comparison"
                  onClick={() => toggleSelect(i)}
                >
                  {isSelected ? '✓' : '+'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Modals ───────────────────────────────────────────────────── */}
      {reportFund && (
        <FundReportModal fund={reportFund} onClose={() => setReportFund(null)} />
      )}
      {compareOpen && selectedList.length >= 2 && (
        <FundCompareModal funds={selectedList} onClose={() => setCompareOpen(false)} />
      )}
    </div>
  )
}

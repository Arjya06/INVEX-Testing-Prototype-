import { useEffect, useState, useRef } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, AreaChart,
} from 'recharts'

const API_BASE = 'http://localhost:8000'

// ── Deterministic seeded RNG (mulberry32) ────────────────────────────────────
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function generateHistory(fund) {
  const seed = fund.name.split('').reduce((s, c) => s + c.charCodeAt(0), 0)
  const rng = mulberry32(seed)

  const rawReturn = parseFloat(fund.return_3y) || 12
  // Back-calculate an annual return from 3Y
  const annualReturn = rawReturn / 100

  const months = []
  const now = new Date()
  let nav = 100 * Math.pow(1 + annualReturn, -(60 / 12)) // start ~5 years ago

  for (let m = 60; m >= 0; m--) {
    const date = new Date(now.getFullYear(), now.getMonth() - m, 1)
    const label = date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
    // Monthly drift + noise
    const drift = annualReturn / 12
    const noise = (rng() - 0.48) * 0.045
    nav = nav * (1 + drift + noise)
    months.push({ label, nav: parseFloat(nav.toFixed(2)) })
  }
  return months
}

// ── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#161616',
      border: '1px solid #2a2a2a',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '0.78rem',
    }}>
      <div style={{ color: '#666', marginBottom: '4px' }}>{label}</div>
      <div style={{ color: '#D4A843', fontWeight: 700 }}>
        ₹{payload[0].value.toFixed(2)}
      </div>
    </div>
  )
}

// ── Metric pill ──────────────────────────────────────────────────────────────
function Metric({ label, value, accent }) {
  return (
    <div style={{
      flex: '1 1 120px',
      background: '#161616',
      border: '1px solid #222',
      borderRadius: '10px',
      padding: '12px 14px',
    }}>
      <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444', marginBottom: '6px' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: accent || '#e0e0e0' }}>{value}</div>
    </div>
  )
}

// ── Year-return summary ──────────────────────────────────────────────────────
function computeYearReturns(history) {
  const years = []
  for (let y = 1; y <= 5; y++) {
    const endIdx = history.length - 1
    const startIdx = Math.max(0, endIdx - y * 12)
    const start = history[startIdx]?.nav
    const end = history[endIdx]?.nav
    if (start && end) {
      const ret = (((end / start) ** (1 / y)) - 1) * 100
      years.push({ label: `${y}Y`, value: ret.toFixed(1) + '%' })
    }
  }
  return years.reverse()
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function FundReportModal({ fund, onClose }) {
  const [history, setHistory] = useState([])
  const overlayRef = useRef()

  useEffect(() => {
    if (!fund) return
    // Try backend first, fall back to client-side generation
    fetch(`${API_BASE}/api/fund-history?name=${encodeURIComponent(fund.name)}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.history) {
          setHistory(data.history)
        } else {
          setHistory(generateHistory(fund))
        }
      })
      .catch(() => setHistory(generateHistory(fund)))
  }, [fund])

  // Close on backdrop click
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose()
  }

  // Close on Escape
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  if (!fund) return null

  const startNav = history[0]?.nav || 100
  const endNav = history[history.length - 1]?.nav || 100
  const totalReturn = (((endNav / startNav) - 1) * 100).toFixed(1)
  const isPositive = parseFloat(totalReturn) >= 0
  const yearReturns = computeYearReturns(history)

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.88)',
        backdropFilter: 'blur(6px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div style={{
        background: '#0f0f0f',
        border: '1px solid #222',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '720px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '28px',
        animation: 'fadeInUp 0.3s ease',
        position: 'relative',
      }}>

        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '18px', right: '18px',
            background: '#1a1a1a', border: '1px solid #2a2a2a',
            borderRadius: '50%', width: '32px', height: '32px',
            cursor: 'pointer', color: '#777',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#fff'}
          onMouseLeave={e => e.currentTarget.style.color = '#777'}
        >×</button>

        {/* Header */}
        <div style={{ marginBottom: '6px' }}>
          <span className="category-tag">{fund.category}</span>
        </div>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700,
          fontSize: '1.2rem', color: '#e0e0e0', lineHeight: 1.3,
          marginBottom: '2px',
        }}>{fund.name}</h2>
        <div style={{ fontSize: '0.72rem', color: '#444', marginBottom: '20px' }}>{fund.amc}</div>

        {/* Metrics Row */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <Metric label="3Y Return" value={fund.return_3y} accent="#D4A843" />
          <Metric label="Expense Ratio" value={fund.expense_ratio} />
          <Metric label="Risk Level" value={fund.risk_level} />
          <Metric label="5Y Total Return" value={`${isPositive ? '+' : ''}${totalReturn}%`}
            accent={isPositive ? '#22c55e' : '#ef4444'} />
        </div>

        {/* Year-by-year returns */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '0.62rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#444', marginBottom: '10px' }}>
            Annualised Returns
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {yearReturns.map(yr => {
              const val = parseFloat(yr.value)
              return (
                <div key={yr.label} style={{
                  flex: '1 1 60px',
                  background: '#131313',
                  border: '1px solid #1e1e1e',
                  borderRadius: '8px',
                  padding: '10px',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '0.6rem', color: '#555', marginBottom: '4px' }}>{yr.label}</div>
                  <div style={{
                    fontFamily: 'var(--font-display)', fontWeight: 700,
                    fontSize: '0.95rem',
                    color: val >= 0 ? '#22c55e' : '#ef4444',
                  }}>{yr.value}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 5-Year Chart */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#444' }}>
              5-Year NAV Performance (₹100 invested)
            </div>
            <div style={{
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem',
              color: isPositive ? '#22c55e' : '#ef4444',
            }}>
              {isPositive ? '▲' : '▼'} {Math.abs(totalReturn)}%
            </div>
          </div>

          {history.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={history} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="navGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4A843" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#D4A843" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1a1a1a" strokeDasharray="4 4" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#444', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={11}
                />
                <YAxis
                  tick={{ fill: '#444', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => `₹${Math.round(v)}`}
                  domain={['auto', 'auto']}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={100} stroke="#333" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="nav"
                  stroke="#D4A843"
                  strokeWidth={2}
                  fill="url(#navGrad)"
                  dot={false}
                  activeDot={{ r: 5, fill: '#D4A843', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333' }}>
              Loading chart…
            </div>
          )}
          <div style={{ fontSize: '0.6rem', color: '#333', textAlign: 'center', marginTop: '10px' }}>
            * Historical performance simulated from 3Y CAGR + statistical noise. For educational purposes only.
          </div>
        </div>
      </div>
    </div>
  )
}

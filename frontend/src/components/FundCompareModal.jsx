import { useEffect, useState, useRef } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

const API_BASE = 'http://localhost:8000'

// ── Seeded RNG ───────────────────────────────────────────────────────────────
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
  const annualReturn = (parseFloat(fund.return_3y) || 12) / 100
  const months = []
  const now = new Date()
  let nav = 100 * Math.pow(1 + annualReturn, -(60 / 12))
  for (let m = 60; m >= 0; m--) {
    const date = new Date(now.getFullYear(), now.getMonth() - m, 1)
    const label = date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
    const drift = annualReturn / 12
    const noise = (rng() - 0.48) * 0.045
    nav = nav * (1 + drift + noise)
    months.push({ label, nav: parseFloat(nav.toFixed(2)) })
  }
  return months
}

// Palette for up to 6 funds
const LINE_COLORS = ['#D4A843', '#60a5fa', '#f472b6', '#34d399', '#fb923c', '#a78bfa']

// ── Custom Tooltip ───────────────────────────────────────────────────────────
function CompareTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#161616', border: '1px solid #2a2a2a',
      borderRadius: '8px', padding: '10px 14px', fontSize: '0.78rem',
    }}>
      <div style={{ color: '#555', marginBottom: '6px' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '2px' }}>
          <span style={{ color: p.color, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {p.name}
          </span>
          <span style={{ fontWeight: 700, color: p.color }}>₹{p.value.toFixed(1)}</span>
        </div>
      ))}
    </div>
  )
}

// ── Short name (first 3 words) for chart legend ──────────────────────────────
function shortName(name, idx) {
  return name.split(' ').slice(0, 3).join(' ') || `Fund ${idx + 1}`
}

// ── Stat table ───────────────────────────────────────────────────────────────
function StatTable({ funds, histories, colors }) {
  const getReturn = (history, years) => {
    const end = history[history.length - 1]?.nav
    const startIdx = Math.max(0, history.length - 1 - years * 12)
    const start = history[startIdx]?.nav
    if (!start || !end) return 'N/A'
    const ret = (((end / start) ** (1 / years)) - 1) * 100
    return (ret >= 0 ? '+' : '') + ret.toFixed(1) + '%'
  }

  return (
    <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
        <thead>
          <tr>
            {['Fund', '3Y Return', 'Exp. Ratio', 'Risk', '1Y Ann.', '3Y Ann.', '5Y Ann.'].map(h => (
              <th key={h} style={{
                padding: '8px 10px', textAlign: 'left',
                fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase',
                color: '#555', borderBottom: '1px solid #1e1e1e', whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {funds.map((fund, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #141414' }}>
              <td style={{ padding: '10px 10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: colors[i], flexShrink: 0 }} />
                  <div>
                    <div style={{ color: '#d0d0d0', fontWeight: 600, fontSize: '0.82rem', lineHeight: 1.2 }}>
                      {shortName(fund.name, i)}
                    </div>
                    <div style={{ color: '#444', fontSize: '0.65rem' }}>{fund.amc}</div>
                  </div>
                </div>
              </td>
              <td style={{ color: '#D4A843', fontWeight: 700, padding: '10px 10px' }}>{fund.return_3y}</td>
              <td style={{ color: '#888', padding: '10px 10px' }}>{fund.expense_ratio}</td>
              <td style={{ padding: '10px 10px' }}>
                <span style={{
                  fontSize: '0.6rem', padding: '2px 7px', borderRadius: '4px',
                  background: '#1a1a1a', color: '#777', border: '1px solid #252525',
                  textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600,
                }}>
                  {fund.risk_level}
                </span>
              </td>
              {[1, 3, 5].map(y => {
                const h = histories[i] || []
                const val = getReturn(h, y)
                const isPos = val.startsWith('+')
                const isNA = val === 'N/A'
                return (
                  <td key={y} style={{
                    color: isNA ? '#333' : isPos ? '#22c55e' : '#ef4444',
                    fontWeight: isNA ? 400 : 700,
                    padding: '10px 10px',
                  }}>{val}</td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function FundCompareModal({ funds, onClose }) {
  const [histories, setHistories] = useState([])
  const [chartData, setChartData] = useState([])
  const overlayRef = useRef()

  useEffect(() => {
    if (!funds?.length) return

    // Generate history for each fund
    const hs = funds.map(f => generateHistory(f))
    setHistories(hs)

    // Merge into a single array keyed by label
    const labelSet = hs[0]?.map(p => p.label) || []
    const merged = labelSet.map((label, idx) => {
      const point = { label }
      hs.forEach((h, fi) => {
        point[shortName(funds[fi].name, fi)] = h[idx]?.nav || null
      })
      return point
    })
    setChartData(merged)
  }, [funds])

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose()
  }

  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  if (!funds?.length) return null

  const colors = funds.map((_, i) => LINE_COLORS[i % LINE_COLORS.length])

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.9)',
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
        maxWidth: '900px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '28px',
        animation: 'fadeInUp 0.3s ease',
        position: 'relative',
      }}>

        {/* Close */}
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
        <div style={{ marginBottom: '4px' }}>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#D4A843', marginBottom: '6px' }}>
            Fund Comparison
          </div>
        </div>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700,
          fontSize: '1.3rem', color: '#e0e0e0',
          marginBottom: '24px',
        }}>
          Comparing {funds.length} Funds
        </h2>

        {/* Stat table */}
        <StatTable funds={funds} histories={histories} colors={colors} />

        {/* Chart */}
        <div>
          <div style={{ fontSize: '0.62rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#444', marginBottom: '14px' }}>
            5-Year NAV Performance (₹100 invested, rebased)
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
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
              <Tooltip content={<CompareTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '0.7rem', color: '#666', paddingTop: '12px' }}
                formatter={(val) => <span style={{ color: '#888' }}>{val}</span>}
              />
              {funds.map((fund, i) => (
                <Line
                  key={i}
                  type="monotone"
                  dataKey={shortName(fund.name, i)}
                  stroke={colors[i]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>

          <div style={{ fontSize: '0.6rem', color: '#333', textAlign: 'center', marginTop: '10px' }}>
            * Historical performance simulated from 3Y CAGR + statistical noise. For educational purposes only.
          </div>
        </div>
      </div>
    </div>
  )
}

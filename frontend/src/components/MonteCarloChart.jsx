import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const formatCurrency = (val) => {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`
  return `₹${val}`
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(10,10,10,0.95)',
        border: '1px solid #1a1a1a',
        borderRadius: '10px',
        padding: '10px 14px',
        color: '#e8e8e8',
        fontSize: '0.78rem',
        lineHeight: 1.7,
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}>
        <p style={{ fontWeight: 700, marginBottom: 2, color: '#FFC107', fontSize: '0.72rem' }}>Year {label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: <strong>₹{Number(p.value).toLocaleString('en-IN')}</strong>
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function MonteCarloChart({ projection }) {
  if (!projection || projection.length === 0) return null

  return (
    <div className="glass-card p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-0.5 gap-1">
        <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
          10-Year Growth Projection
        </h3>
        <span
          className="text-[0.65rem] font-medium px-2.5 py-0.5 rounded-full"
          style={{ background: 'rgba(255,193,7,0.05)', color: '#FFC107', border: '1px solid rgba(255,193,7,0.1)' }}
        >
          ₹1,00,000 initial
        </span>
      </div>
      <p className="text-[0.68rem] mb-4" style={{ color: '#444' }}>
        Monte Carlo simulation — optimistic, median, and conservative paths
      </p>

      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={projection} margin={{ top: 5, right: 12, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#111" />
            <XAxis
              dataKey="year"
              stroke="#2a2a2a"
              fontSize={10}
              tickLine={false}
              label={{ value: 'Years', position: 'insideBottomRight', offset: -5, fill: '#444', fontSize: 9 }}
            />
            <YAxis
              stroke="#2a2a2a"
              fontSize={10}
              tickLine={false}
              tickFormatter={formatCurrency}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '0.68rem', paddingTop: '6px' }}
              iconType="circle"
              iconSize={6}
            />
            <Line
              type="monotone"
              dataKey="optimistic"
              name="Optimistic"
              stroke="#4ade80"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3.5, fill: '#4ade80', stroke: '#000', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="median"
              name="Median"
              stroke="#FFC107"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3.5, fill: '#FFC107', stroke: '#000', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="conservative"
              name="Conservative"
              stroke="#6366f1"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3.5, fill: '#6366f1', stroke: '#000', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

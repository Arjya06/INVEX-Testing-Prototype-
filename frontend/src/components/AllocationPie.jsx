import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = {
  equity: '#D4A843',
  debt: '#888888',
}

export default function AllocationPie({ equityPct, debtPct }) {
  const data = [
    { name: 'Equity', value: equityPct },
    { name: 'Debt', value: debtPct },
  ]
  const colorArr = [COLORS.equity, COLORS.debt]

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(10,10,10,0.95)',
          border: '1px solid #1a1a1a',
          borderRadius: '10px',
          padding: '10px 16px',
          color: '#e8e8e8',
          fontSize: '0.82rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}>
          <p style={{ fontWeight: 600, color: '#ccc' }}>{payload[0].name}</p>
          <p style={{
            color: payload[0].name === 'Equity' ? COLORS.equity : COLORS.debt,
            fontWeight: 600,
            marginTop: 2,
          }}>
            {payload[0].value}% Allocation
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="glass-card p-5">
      <div style={{
        fontSize: '0.62rem',
        fontWeight: 700,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: '#555',
        marginBottom: '14px',
      }}>
        Allocation Mix
      </div>

      {/* Pie chart */}
      <div style={{ width: '100%', height: 180 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((_, idx) => (
                <Cell key={idx} fill={colorArr[idx]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.map((entry, idx) => (
          <div key={idx} className="alloc-legend-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                className="alloc-legend-dot"
                style={{ background: colorArr[idx] }}
              />
              <span style={{ fontSize: '0.78rem', color: '#888' }}>{entry.name}</span>
            </div>
            <span style={{
              fontSize: '0.88rem',
              fontWeight: 700,
              color: colorArr[idx],
              fontFamily: 'var(--font-display)',
            }}>
              {entry.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

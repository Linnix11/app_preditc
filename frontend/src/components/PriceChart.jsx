import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import './PriceChart.css'

function PriceChart({ data, symbol }) {
  if (!data || !data.data) {
    return (
      <div className="price-chart card">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  const chartData = data.data.map(item => ({
    date: format(new Date(item.timestamp), 'MMM dd'),
    price: item.close,
    volume: item.volume
  }))

  return (
    <div className="price-chart card">
      <div className="card-header">
        <h3 className="card-title">Graphique des Prix - {symbol}</h3>
        {data.source_url && (
          <a
            href={data.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="source-link-small"
          >
            Source: {data.source}
          </a>
        )}
      </div>
      <ResponsiveContainer width="100%" height={500}>
        <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
          <defs>
            <linearGradient id={`colorGradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.8} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
          <XAxis
            dataKey="date"
            stroke="var(--text-secondary)"
            style={{ fontSize: '12px', fontWeight: 500 }}
            tick={{ fill: 'var(--text-secondary)' }}
          />
          <YAxis
            stroke="var(--text-secondary)"
            style={{ fontSize: '12px', fontWeight: 500 }}
            domain={['auto', 'auto']}
            tick={{ fill: 'var(--text-secondary)' }}
            tickFormatter={(value) => `$${value.toFixed(0)}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-lg)',
              padding: '0.75rem 1rem'
            }}
            labelStyle={{
              fontWeight: 600,
              marginBottom: '0.5rem',
              color: 'var(--text-primary)'
            }}
            formatter={(value) => [`$${value.toFixed(2)}`, 'Prix']}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke={`url(#colorGradient-${symbol})`}
            strokeWidth={3}
            dot={false}
            activeDot={{
              r: 8,
              fill: 'var(--accent)',
              stroke: 'white',
              strokeWidth: 2
            }}
            name="Prix"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PriceChart

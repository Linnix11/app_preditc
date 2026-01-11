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
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="date"
            stroke="var(--text-secondary)"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="var(--text-secondary)"
            style={{ fontSize: '12px' }}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)'
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={false}
            name="Prix"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PriceChart

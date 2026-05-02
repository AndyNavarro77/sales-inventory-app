import { useState, useEffect } from 'react'
import analyticsService from '../services/analyticsService'
import Alert from '../components/common/Alert'

function Analytics() {
  const [summary, setSummary] = useState(null)
  const [trends, setTrends] = useState(null)
  const [topProducts, setTopProducts] = useState([])
  const [byCategory, setByCategory] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [trendDays, setTrendDays] = useState(30)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const [summaryData, topData, categoryData, forecastData] = await Promise.all([
          analyticsService.getSummary(),
          analyticsService.getTopProducts(),
          analyticsService.getSalesByCategory(),
          analyticsService.getStockForecast(),
        ])
        setSummary(summaryData)
        setTopProducts(topData)
        setByCategory(categoryData)
        setForecast(forecastData)
      } catch {
        setError('Failed to load analytics data. Make sure the analytics service is running.')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  useEffect(() => {
    analyticsService.getTrends(trendDays)
      .then(setTrends)
      .catch(() => {})
  }, [trendDays])

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>📊 Analytics</h1>
        <span className="text-muted">Powered by Python + pandas</span>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Summary cards */}
      {summary && (
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="stat-card">
            <div className="stat-icon">🛒</div>
            <div className="stat-info">
              <span className="stat-value">{summary.totalSales}</span>
              <span className="stat-label">Total Sales</span>
            </div>
          </div>
          <div className="stat-card success">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <span className="stat-value">${summary.totalRevenue.toFixed(2)}</span>
              <span className="stat-label">Total Revenue</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <span className="stat-value">${summary.inventoryValue.toFixed(2)}</span>
              <span className="stat-label">Inventory Value</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🧾</div>
            <div className="stat-info">
              <span className="stat-value">${summary.avgSaleValue.toFixed(2)}</span>
              <span className="stat-label">Avg Sale Value</span>
            </div>
          </div>
        </div>
      )}

      <div className="analytics-grid">
        {/* Trends */}
        <div className="card analytics-card-wide">
          <div className="card-header">
            <h2>📈 Sales Trends</h2>
            <select
              value={trendDays}
              onChange={(e) => setTrendDays(Number(e.target.value))}
              className="filter-select"
              style={{ width: 'auto' }}
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
          <div style={{ padding: '1rem' }}>
            {trends && <TrendsChart data={trends} />}
          </div>
        </div>

        {/* Top Products */}
        <div className="card">
          <div className="card-header">
            <h2>🏆 Top Products</h2>
          </div>
          {topProducts.length === 0 ? (
            <p className="empty-state">No sales data yet</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Qty Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <span className="rank-badge">{i + 1}</span>
                    </td>
                    <td>
                      <div>{p.productName}</div>
                      <small className="text-muted">{p.categoryName}</small>
                    </td>
                    <td>{p.totalQuantity}</td>
                    <td>${p.totalRevenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Sales by Category */}
        <div className="card">
          <div className="card-header">
            <h2>🗂️ Sales by Category</h2>
          </div>
          <div style={{ padding: '1rem' }}>
            {byCategory && <CategoryChart data={byCategory} />}
          </div>
        </div>

        {/* Stock Forecast */}
        <div className="card analytics-card-wide">
          <div className="card-header">
            <h2>🔮 Stock Forecast</h2>
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>
              Based on last 30 days consumption rate
            </span>
          </div>
          {forecast.length === 0 ? (
            <p className="empty-state">No forecast data available</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Current Stock</th>
                  <th>Daily Rate</th>
                  <th>Days to Min Stock</th>
                  <th>Days to Stockout</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {forecast.map((f) => (
                  <tr key={f.productId}>
                    <td><strong>{f.productName}</strong></td>
                    <td>{f.currentStock} <small className="text-muted">(min: {f.minStock})</small></td>
                    <td>{f.dailyConsumptionRate}/day</td>
                    <td>{f.daysUntilMinStock ?? '—'}</td>
                    <td>{f.daysUntilStockout ?? '—'}</td>
                    <td>
                      <span className={`badge ${
                        f.alertLevel === 'critical' ? 'badge-danger' :
                        f.alertLevel === 'warning'  ? 'badge-warning' :
                        'badge-success'
                      }`}>
                        {f.alertLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Gráfico de tendencias (SVG puro, sin librerías) ─────────────────────────
function TrendsChart({ data }) {
  if (!data || data.labels.length === 0) return <p className="empty-state">No trend data</p>

  const width = 600
  const height = 180
  const padding = { top: 20, right: 20, bottom: 40, left: 50 }
  const chartW = width - padding.left - padding.right
  const chartH = height - padding.top - padding.bottom

  const maxRevenue = Math.max(...data.revenue, 1)
  const points = data.revenue.map((val, i) => {
    const x = padding.left + (i / (data.labels.length - 1 || 1)) * chartW
    const y = padding.top + chartH - (val / maxRevenue) * chartH
    return { x, y, val, label: data.labels[i] }
  })

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padding.top + chartH} L ${points[0].x} ${padding.top + chartH} Z`

  // Mostrar solo algunos labels para no saturar
  const step = Math.ceil(data.labels.length / 6)

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
      {/* Area */}
      <path d={areaD} fill="rgba(37,99,235,0.08)" />
      {/* Line */}
      <path d={pathD} fill="none" stroke="#2563eb" strokeWidth="2" strokeLinejoin="round" />
      {/* Points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="#2563eb" />
      ))}
      {/* X labels */}
      {points.filter((_, i) => i % step === 0).map((p, i) => (
        <text key={i} x={p.x} y={height - 8} textAnchor="middle"
          fontSize="10" fill="#64748b">
          {p.label.slice(5)} {/* MM-DD */}
        </text>
      ))}
      {/* Y labels */}
      {[0, 0.5, 1].map((ratio, i) => {
        const y = padding.top + chartH - ratio * chartH
        const val = (maxRevenue * ratio).toFixed(0)
        return (
          <g key={i}>
            <line x1={padding.left} y1={y} x2={width - padding.right} y2={y}
              stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4" />
            <text x={padding.left - 6} y={y + 4} textAnchor="end"
              fontSize="10" fill="#64748b">${val}</text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── Gráfico de barras por categoría (SVG puro) ───────────────────────────────
function CategoryChart({ data }) {
  if (!data || data.labels.length === 0) return <p className="empty-state">No category data</p>

  const width = 300
  const height = 200
  const padding = { top: 10, right: 10, bottom: 60, left: 50 }
  const chartW = width - padding.left - padding.right
  const chartH = height - padding.top - padding.bottom

  const maxVal = Math.max(...data.revenue, 1)
  const barWidth = chartW / data.labels.length - 10
  const colors = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed']

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
      {data.labels.map((label, i) => {
        const barH = (data.revenue[i] / maxVal) * chartH
        const x = padding.left + i * (barWidth + 10)
        const y = padding.top + chartH - barH
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barH}
              fill={colors[i % colors.length]} rx="3" />
            <text x={x + barWidth / 2} y={height - 40} textAnchor="middle"
              fontSize="9" fill="#64748b">
              {label.length > 8 ? label.slice(0, 8) + '…' : label}
            </text>
            <text x={x + barWidth / 2} y={y - 4} textAnchor="middle"
              fontSize="9" fill="#374151" fontWeight="600">
              ${data.revenue[i]}
            </text>
          </g>
        )
      })}
      {/* Y axis */}
      <line x1={padding.left} y1={padding.top} x2={padding.left} y2={padding.top + chartH}
        stroke="#e2e8f0" strokeWidth="1" />
    </svg>
  )
}

export default Analytics
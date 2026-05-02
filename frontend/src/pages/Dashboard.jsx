import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import productService from '../services/productService'
import saleService from '../services/saleService'
import Alert from '../components/common/Alert'

function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [lowStock, setLowStock] = useState([])
  const [recentSales, setRecentSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productsData, lowStockData, salesData] = await Promise.all([
          productService.getAll({ pageSize: 1 }),
          productService.getLowStock(),
          saleService.getAll({ pageSize: 5 }),
        ])

        setStats({
          totalProducts: productsData.totalCount,
          lowStockCount: lowStockData.length,
          recentSalesCount: salesData.totalCount,
          recentRevenue: salesData.items
            .reduce((sum, s) => sum + s.total, 0)
            .toFixed(2),
        })

        setLowStock(lowStockData.slice(0, 5))
        setRecentSales(salesData.items)
      } catch (err) {
        setError('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, <strong>{user?.username}</strong></p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.totalProducts}</span>
            <span className="stat-label">Total Products</span>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.lowStockCount}</span>
            <span className="stat-label">Low Stock Alerts</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🛒</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.recentSalesCount}</span>
            <span className="stat-label">Total Sales</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <span className="stat-value">${stats?.recentRevenue}</span>
            <span className="stat-label">Recent Revenue</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Low Stock */}
        <div className="card">
          <div className="card-header">
            <h2>⚠️ Low Stock Products</h2>
            <Link to="/products?lowStock=true" className="btn btn-sm">
              View All
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="empty-state">All products are well stocked ✅</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Min</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>
                      <span className="badge badge-warning">{p.stock}</span>
                    </td>
                    <td>{p.minStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Sales */}
        <div className="card">
          <div className="card-header">
            <h2>🛒 Recent Sales</h2>
            <Link to="/sales" className="btn btn-sm">
              View All
            </Link>
          </div>
          {recentSales.length === 0 ? (
            <p className="empty-state">No sales yet</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((s) => (
                  <tr key={s.id}>
                    <td>#{s.id}</td>
                    <td>{s.username}</td>
                    <td>${s.total.toFixed(2)}</td>
                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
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

export default Dashboard
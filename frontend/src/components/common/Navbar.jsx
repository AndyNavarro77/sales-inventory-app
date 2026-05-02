import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">📦 SalesInventory</Link>
      </div>

      <div className="navbar-links">
        <Link
          to="/analytics"
          className={isActive('/analytics') ? 'active' : ''}
        >
          Analytics
        </Link>
        <Link
          to="/dashboard"
          className={isActive('/dashboard') ? 'active' : ''}
        >
          Dashboard
        </Link>
        <Link
          to="/products"
          className={isActive('/products') ? 'active' : ''}
        >
          Products
        </Link>
        <Link
          to="/sales"
          className={isActive('/sales') ? 'active' : ''}
        >
          Sales
        </Link>
        {isAdmin && (
          <Link
            to="/categories"
            className={isActive('/categories') ? 'active' : ''}
          >
            Categories
          </Link>
        )}
      </div>

      <div className="navbar-user">
        <Link to="/profile" className="user-info" style={{ textDecoration: 'none' }}>
          <div className="avatar-small">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          {user?.username}
          <span className={`role-badge ${user?.role?.toLowerCase()}`}>
            {user?.role}
          </span>
        </Link>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar
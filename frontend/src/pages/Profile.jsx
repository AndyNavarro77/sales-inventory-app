import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../components/common/Toast'

function Profile() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const handleLogout = () => {
    logout()
    toast.info('Logged out successfully')
    navigate('/login')
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleString()
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Profile</h1>
      </div>

      <div className="profile-grid">
        {/* Info card */}
        <div className="card">
          <div className="card-header">
            <h2>Account Information</h2>
          </div>
          <div className="profile-body">
            <div className="profile-avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <div className="profile-row">
                <span className="profile-label">Username</span>
                <span className="profile-value">{user?.username}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Email</span>
                <span className="profile-value">{user?.email}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Role</span>
                <span className={`badge ${isAdmin ? 'badge-primary' : 'badge-success'}`}
                  style={ isAdmin ? { background: '#dbeafe', color: '#1e40af' } : {} }>
                  {user?.role}
                </span>
              </div>
              <div className="profile-row">
                <span className="profile-label">Session expires</span>
                <span className="profile-value">{formatDate(user?.expiresAt)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions card */}
        <div className="card">
          <div className="card-header">
            <h2>Actions</h2>
          </div>
          <div className="profile-body" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="action-item">
                <div>
                  <strong>Sign Out</strong>
                  <p className="text-muted">End your current session</p>
                </div>
                <button className="btn btn-danger" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
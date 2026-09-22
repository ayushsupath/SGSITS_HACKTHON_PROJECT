import { Link, Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f3f4f6',
    fontFamily: 'Arial, sans-serif',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#111827',
    color: '#ffffff',
    padding: '14px 24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
  },
  navLinks: {
    display: 'flex',
    gap: '18px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  link: {
    color: '#ffffff',
    textDecoration: 'none',
    opacity: 0.92,
  },
  logoutButton: {
    background: '#ef4444',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  content: {
    padding: '24px',
  },
}

export default function CandidateDashboard() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <div style={styles.navLinks}>
          <Link to="/candidate/dashboard" style={styles.link}>Browse Jobs</Link>
          <Link to="/candidate/dashboard/profile" style={styles.link}>My Profile</Link>
          <Link to="/candidate/dashboard/applications" style={styles.link}>My Applications</Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ color: '#dbeafe', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
            {user?.role || 'Candidate'}
          </span>
          <span style={{ color: '#e5e7eb', fontSize: '13px' }}>{user?.email || 'Candidate'}</span>
          <button type="button" onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.content}>
        <Outlet />
      </div>
    </div>
  )
}

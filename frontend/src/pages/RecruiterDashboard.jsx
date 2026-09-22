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

export default function RecruiterDashboard() {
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
          <Link to="/recruiter/dashboard" style={styles.link}>My Jobs</Link>
          <Link to="/recruiter/dashboard/jobs/new" style={styles.link}>Post New Job</Link>
          <Link to="/recruiter/dashboard/candidates" style={styles.link}>Candidates</Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ color: '#dbeafe', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
            {user?.role || 'Recruiter'}
          </span>
          <span style={{ color: '#e5e7eb', fontSize: '13px' }}>{user?.email || 'Recruiter'}</span>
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

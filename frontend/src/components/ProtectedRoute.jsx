import { Navigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

/**
 * Route guard that redirects unauthenticated users or mismatched roles to /login.
 *
 * @param {object} props
 * @param {import('react').ReactNode} props.children - Protected route content.
 * @param {'candidate'|'recruiter'} [props.allowedRole] - Optional role required to access the route.
 */
export default function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/login" replace />
  }

  return children
}

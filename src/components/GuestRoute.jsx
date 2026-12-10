import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/auth'

export default function GuestRoute({ children }) {
  const { isAuthenticated, user, role, mustChangePassword } = useAuth()

  if (isAuthenticated && user && (role === 'USER' || role === 'ADMIN')) {
    if (mustChangePassword) {
      return <Navigate to="/force-change-password" replace />
    }
    return <Navigate to={getDashboardPathByRole(role)} replace />
  }

  return children
}

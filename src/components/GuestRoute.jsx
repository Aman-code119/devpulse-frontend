import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/auth'

export default function GuestRoute({ children }) {
  const { isAuthenticated, user, role } = useAuth()

  if (isAuthenticated && user && (role === 'USER' || role === 'ADMIN')) {
    return <Navigate to={getDashboardPathByRole(role)} replace />
  }

  return children
}

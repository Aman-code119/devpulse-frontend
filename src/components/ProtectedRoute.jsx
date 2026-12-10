import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/auth'

export default function ProtectedRoute({
  allowedRoles,
  allowWhenMustChangePassword = false,
  children,
}) {
  const { isAuthenticated, user, role, mustChangePassword } = useAuth()
  const location = useLocation()

  if (!isAuthenticated || !user || (role !== 'USER' && role !== 'ADMIN')) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!allowWhenMustChangePassword && mustChangePassword) {
    return <Navigate to="/force-change-password" replace />
  }

  if (allowWhenMustChangePassword && !mustChangePassword) {
    return <Navigate to={getDashboardPathByRole(role)} replace />
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const fallbackPath = getDashboardPathByRole(role)
    return <Navigate to={fallbackPath} replace />
  }

  return children
}

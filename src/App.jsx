import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider, useAuth } from './context/AuthContext'
import { UiPreferencesProvider } from './context/UiPreferencesContext'
import AdminDashboard from './pages/AdminDashboard'
import AdminTrialsPage from './pages/AdminTrialsPage'
import AdminUserDetailPage from './pages/AdminUserDetailPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AlertsPage from './pages/AlertsPage'
import ApiDetailsPage from './pages/ApiDetailsPage'
import ForceChangePasswordPage from './pages/ForceChangePasswordPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import MonitoringApisPage from './pages/MonitoringApisPage'
import OAuth2CallbackPage from './pages/OAuth2CallbackPage'
import ProfilePage from './pages/ProfilePage'
import SignupPage from './pages/SignupPage'
import UserDashboard from './pages/UserDashboard'
import { getDashboardPathByRole } from './utils/auth'

function DashboardAliasRedirect() {
  const { role } = useAuth()
  return <Navigate to={getDashboardPathByRole(role)} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <UiPreferencesProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Public Auth & OAuth2 Routes */}
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <LoginPage />
                </GuestRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <GuestRoute>
                  <SignupPage />
                </GuestRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <SignupPage />
                </GuestRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <GuestRoute>
                  <ForgotPasswordPage />
                </GuestRoute>
              }
            />
            <Route path="/oauth2/callback" element={<OAuth2CallbackPage />} />

            {/* Protected USER Routes */}
            <Route
              path="/user/dashboard"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/apis"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                  <MonitoringApisPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/apis/:apiId"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                  <ApiDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/alerts"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                  <AlertsPage />
                </ProtectedRoute>
              }
            />

            {/* Protected ADMIN Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/:userId"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminUserDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/trials"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminTrialsPage />
                </ProtectedRoute>
              }
            />

            {/* Common Protected Profile & Alias Routes */}
            <Route
              path="/force-change-password"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN']} allowWhenMustChangePassword>
                  <ForceChangePasswordPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                  <DashboardAliasRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <Navigate to="/admin/dashboard" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </UiPreferencesProvider>
    </AuthProvider>
  )
}

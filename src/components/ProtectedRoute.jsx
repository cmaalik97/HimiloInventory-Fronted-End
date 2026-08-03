import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Wrap any role-specific page in this. If nobody is logged in, bounce to Sign In.
 * If someone IS logged in but their role doesn't match this page's role, send
 * them to their own dashboard instead of showing someone else's data.
 */
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/signin" replace state={{ from: location }} />
  }

  if (role && user.role !== role) {
    const roleToRoute = {
      ADMIN: 'admin',
      STOCKER: 'stocker',
      BRANCH_MANAGER: 'branch-manager',
      MANAGER: 'manager',
      RECEIVER_MANAGER: 'receiver-manager',
    }
    return <Navigate to={`/${roleToRoute[user.role] || 'signin'}`} replace />
  }

  return children
}

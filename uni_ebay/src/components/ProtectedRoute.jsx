import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  // The login page brings the visitor back to this page
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

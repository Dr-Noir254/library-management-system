
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('access_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole) {
    let user

    try {
      user = JSON.parse(localStorage.getItem('library-user'))
    } catch {
      return <Navigate to="/" replace />
    }

    if (!user || user.role !== requiredRole) {
      return <Navigate to="/" replace />
    }
  }

  return children
}

export default ProtectedRoute

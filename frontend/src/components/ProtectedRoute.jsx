import { Navigate } from 'react-router-dom'
import useAuth from '../context/useAuth'

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (requiredRole && role !== requiredRole) {
    if (requiredRole === 'patient' && role === 'doctor') {
      return <Navigate to="/doctor" replace />
    }

    if (requiredRole === 'doctor' && role === 'patient') {
      return <Navigate to="/my-appointments" replace />
    }

    return <Navigate to="/" replace />
  }

  return children
}

import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './context/AuthContext.jsx'
import useAuth from './context/useAuth'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import BookAppointmentPage from './pages/BookAppointmentPage'
import LoginPage from './pages/LoginPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'
import './App.css'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'))

function HomeRoute() {
  const { token, role } = useAuth()

  if (token && role === 'doctor') {
    return <Navigate to="/doctor" replace />
  }

  if (token && role === 'patient') {
    return <Navigate to="/my-appointments" replace />
  }

  return <LoginPage />
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route
                path="/book"
                element={
                  <ProtectedRoute requiredRole="patient">
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-appointments"
                element={
                  <ProtectedRoute requiredRole="patient">
                    <MyAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute requiredRole="doctor">
                    <Suspense fallback={<div>Loading doctor tools…</div>}>
                      <DoctorPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="site-footer">
            <span>Care that fits your day.</span>
            <span>© MediSlot</span>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './context/AuthContext.jsx'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import BookAppointmentPage from './pages/BookAppointmentPage'
// Keep this static until the next bundle comparison; React.lazy and Suspense will replace it.
import DoctorPanel from './pages/DoctorPanel'
import LoginPage from './pages/LoginPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-appointments"
                element={
                  <ProtectedRoute>
                    <MyAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute requiredRole="doctor">
                    <DoctorPanel />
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

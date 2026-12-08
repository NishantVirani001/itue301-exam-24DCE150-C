import { Link, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth'

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export default function NavBar() {
  const { user, token, role, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const linkClass = (path) => `nav-link${location.pathname === path ? ' is-active' : ''}`

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" aria-label="MediSlot home">
          <BrandMark />
          <span className="brand-word">Medi<span>Slot</span></span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {token && role === 'patient' ? (
            <>
              <Link className={linkClass('/book')} to="/book">Book a visit</Link>
              <Link className={linkClass('/my-appointments')} to="/my-appointments">My appointments</Link>
              <span className="role-badge">Role: Patient</span>
            </>
          ) : null}
          {token && role === 'doctor' ? (
            <>
              <Link className={linkClass('/doctor')} to="/doctor">Doctor panel</Link>
              <span className="role-badge">Role: Doctor</span>
            </>
          ) : null}
          {token ? (
            <div className="nav-user">
              <span className="nav-user-name">{user?.name}</span>
              <button className="button button-quiet" type="button" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <Link className="nav-signin" to="/">Login / Register</Link>
          )}
        </nav>
      </div>
    </header>
  )
}

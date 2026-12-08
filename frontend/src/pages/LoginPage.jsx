import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosClient, { getApiError } from '../api/axiosClient'
import useAuth from '../context/useAuth'

export default function LoginPage() {
  const [portal, setPortal] = useState('patient')
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const isDoctorPortal = portal === 'doctor'
  const isRegister = mode === 'register'
  const demoDoctorPassword = import.meta.env.VITE_DEMO_DOCTOR_PASSWORD || ''

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const selectPortal = (nextPortal) => {
    setPortal(nextPortal)
    setMode('login')
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isRegister) {
        await axiosClient.post('/auth/register', {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        })
      }

      const { data } = await axiosClient.post('/auth/login', {
        email: form.email,
        password: form.password,
      })

      if (isDoctorPortal && data.user.role !== 'doctor') {
        logout()
        setError('Access denied: This portal is for doctors only.')
        return
      }

      if (!isDoctorPortal && data.user.role !== 'patient') {
        setError('This account is not a patient account. Select the correct portal to sign in.')
        return
      }

      login(data.user, data.token)
      navigate(isDoctorPortal ? '/doctor' : '/my-appointments', { replace: true })
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          isRegister ? 'We could not create your account. Please try again.' : 'We could not sign you in.'
        )
      )
    } finally {
      setLoading(false)
    }
  }

  const fillDemoDoctorCredentials = () => {
    setPortal('doctor')
    setMode('login')
    setForm((current) => ({
      ...current,
      email: 'doctor@medislot.com',
      password: demoDoctorPassword,
    }))
    setError(
      demoDoctorPassword
        ? ''
        : 'Set VITE_DEMO_DOCTOR_PASSWORD in frontend/.env to match SEED_DOCTOR_PASSWORD.'
    )
  }

  const selectMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  return (
    <section className="auth-page">
      <aside className="auth-story">
        <p className="eyebrow">Healthcare, made simpler</p>
        <h1>Your care.<br />On your time.</h1>
        <p className="auth-story-copy">
          Find trusted doctors, choose a time that works, and keep every visit in one calm,
          convenient place.
        </p>
        <div className="story-points">
          <div className="story-point"><span className="story-check">✓</span>Appointments that fit your schedule</div>
          <div className="story-point"><span className="story-check">✓</span>In-person and video consultations</div>
          <div className="story-point"><span className="story-check">✓</span>Clear fees before you book</div>
        </div>
      </aside>

      <div className="auth-card">
        <div className="portal-tabs" role="tablist" aria-label="Choose sign-in portal">
          <button
            aria-selected={!isDoctorPortal}
            className={`portal-tab${!isDoctorPortal ? ' is-selected' : ''}`}
            onClick={() => selectPortal('patient')}
            role="tab"
            type="button"
          >
            Patient Portal
          </button>
          <button
            aria-selected={isDoctorPortal}
            className={`portal-tab${isDoctorPortal ? ' is-selected' : ''}`}
            onClick={() => selectPortal('doctor')}
            role="tab"
            type="button"
          >
            Doctor Portal
          </button>
        </div>

        {!isDoctorPortal ? (
          <div className="auth-mode-tabs" role="tablist" aria-label="Patient account action">
            <button
              aria-selected={!isRegister}
              className={`auth-mode-tab${!isRegister ? ' is-selected' : ''}`}
              onClick={() => selectMode('login')}
              role="tab"
              type="button"
            >
              Login
            </button>
            <button
              aria-selected={isRegister}
              className={`auth-mode-tab${isRegister ? ' is-selected' : ''}`}
              onClick={() => selectMode('register')}
              role="tab"
              type="button"
            >
              Register (Sign Up)
            </button>
          </div>
        ) : (
          <div className="doctor-portal-help">
            Doctor accounts are provisioned by clinic administration. Please sign in with your
            doctor credentials.
            <button
              className="button button-secondary demo-credentials-button"
              onClick={fillDemoDoctorCredentials}
              type="button"
            >
              Fill Demo Doctor Credentials
            </button>
          </div>
        )}

        <p className="eyebrow">{isRegister ? 'Get started' : 'Welcome back'}</p>
        <h2>{isRegister ? 'Create your account' : 'Sign in to MediSlot'}</h2>
        <p className="auth-subtitle">
          {isRegister
            ? 'A few details are all we need to get you started.'
            : 'Manage your care and upcoming appointments.'}
        </p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input
                  autoComplete="name"
                  id="name"
                  name="name"
                  onChange={updateField}
                  placeholder="e.g. Anika Sharma"
                  required
                  value={form.name}
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <input
                  autoComplete="tel"
                  id="phone"
                  inputMode="numeric"
                  maxLength="10"
                  name="phone"
                  onChange={updateField}
                  pattern="[0-9]{10}"
                  placeholder="10-digit mobile number"
                  required
                  value={form.phone}
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              name="email"
              onChange={updateField}
              placeholder="you@example.com"
              required
              type="email"
              value={form.email}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              id="password"
              minLength="6"
              name="password"
              onChange={updateField}
              placeholder="Enter your password"
              required
              type="password"
              value={form.password}
            />
          </div>

          <button className="button full-width" disabled={loading} type="submit">
            {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosClient, { getApiError } from '../api/axiosClient'
import useAuth from '../context/useAuth'

export default function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const isRegister = mode === 'register'

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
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
      login(data.user, data.token)
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true })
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

  const changeMode = () => {
    setMode(isRegister ? 'login' : 'register')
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

          {!isRegister && (
            <p className="field-hint">Doctor demo: doctor@medislot.com · use your configured seed password.</p>
          )}

          <button className="button full-width" disabled={loading} type="submit">
            {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : 'New to MediSlot?'}{' '}
          <button className="text-button" type="button" onClick={changeMode}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </div>
    </section>
  )
}

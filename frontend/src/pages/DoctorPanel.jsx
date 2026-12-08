import { useEffect, useState } from 'react'
import api, { authHeaders, getApiError } from '../api/client'
import useAuth from '../context/useAuth'

export default function DoctorPanel() {
  const { token, user } = useAuth()
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get('/doctors')
      .then(({ data }) => {
        if (!active) return
        const profile = data.doctors.find((entry) => entry.name === user?.name)
        setDoctor(profile || null)
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError, 'Could not load your doctor profile.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [user?.name])

  const toggleAvailability = async () => {
    if (!doctor) return
    setSaving(true)
    setError('')
    try {
      const { data } = await api.patch(`/doctors/${doctor._id}`, {}, authHeaders(token))
      setDoctor(data.doctor)
    } catch (requestError) {
      setError(getApiError(requestError, 'Could not update availability.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Practice overview</p>
          <h1>Doctor Consultation Panel</h1>
          <p>Manage your availability and stay prepared for the next patient.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="doctor-overview">
        <section className="panel-card">
          <h2 className="card-heading">Your profile</h2>
          {loading ? (
            <div className="loading-state"><div className="loading-dot" />Loading your profile…</div>
          ) : doctor ? (
            <>
              <div className="doctor-profile">
                <div className="doctor-avatar" aria-hidden="true">
                  {doctor.name.split(' ').slice(-2).map((part) => part[0]).join('')}
                </div>
                <div>
                  <h2>{doctor.name}</h2>
                  <p>{doctor.specialization} · ₹{doctor.consultationFee.toLocaleString('en-IN')} per visit</p>
                </div>
              </div>
              <div className="availability-row">
                <div>
                  <strong>Availability</strong>
                  <p>Patients can book while you are available.</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className={`availability-pill${doctor.isAvailable ? '' : ' is-offline'}`}>
                    {doctor.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                  <button
                    className="button button-secondary"
                    disabled={saving}
                    onClick={toggleAvailability}
                    type="button"
                  >
                    {saving ? 'Updating…' : 'Toggle'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="placeholder-copy">No doctor profile is linked to this account yet.</p>
          )}
        </section>

        <section className="panel-card">
          <h2 className="card-heading">Appointment status updates</h2>
          <div className="placeholder-box">
            <div className="empty-icon" aria-hidden="true">✓</div>
            <h3>Status tools are coming soon</h3>
            <p className="placeholder-copy">
              Your appointment workflow will appear here. For now, keep your availability up to date.
            </p>
          </div>
        </section>
      </div>
    </section>
  )
}

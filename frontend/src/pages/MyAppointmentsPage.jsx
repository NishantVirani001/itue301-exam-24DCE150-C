import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard'
import api, { authHeaders, getApiError } from '../api/client'
import useAuth from '../context/useAuth'

export default function MyAppointmentsPage() {
  const { token } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get('/appointments/my', authHeaders(token))
      .then(({ data }) => {
        if (active) setAppointments(data.appointments)
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError, 'Could not load your appointments.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [token])

  const loadAppointments = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/appointments/my', authHeaders(token))
      setAppointments(data.appointments)
    } catch (requestError) {
      setError(getApiError(requestError, 'Could not load your appointments.'))
    } finally {
      setLoading(false)
    }
  }

  const cancelAppointment = async (appointmentId) => {
    setError('')
    try {
      await api.patch(`/appointments/${appointmentId}/cancel`, {}, authHeaders(token))
      await loadAppointments()
    } catch (requestError) {
      setError(getApiError(requestError, 'Could not cancel this appointment.'))
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your care at a glance</p>
          <h1>My appointments</h1>
          <p>Review upcoming visits and keep track of your consultation history.</p>
        </div>
        <Link className="button" to="/book">Book a visit</Link>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading ? (
        <div className="loading-state"><div className="loading-dot" />Loading your appointments…</div>
      ) : appointments.length > 0 ? (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <AppointmentCard
              appointmentId={appointment._id}
              appointmentNo={appointment.appointmentNo}
              date={appointment.date}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              fee={appointment.fee}
              key={appointment._id}
              onCancel={cancelAppointment}
              status={appointment.status}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
            />
          ))}
        </div>
      ) : (
        <div className="empty-card">
          <div className="empty-icon" aria-hidden="true">＋</div>
          <h2>No appointments yet</h2>
          <p>When you book a consultation, it will appear here.</p>
          <Link className="button" to="/book">Find a doctor</Link>
        </div>
      )}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard'
import axiosClient, { getApiError } from '../api/axiosClient'
import useAuth from '../context/useAuth'

const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visitTypeFilter, setVisitTypeFilter] = useState('all')

  useEffect(() => {
    let active = true

    axiosClient.get('/appointments/my')
      .then(({ data }) => {
        if (active) setAppointments(data.appointments)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        setError('Unable to load your appointments. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [token, logout, navigate])

  const cancelAppointment = async (appointmentId) => {
    setError('')
    try {
      const { data } = await axiosClient.patch(`/appointments/${appointmentId}/cancel`)
      setAppointments((current) =>
        current.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, ...data.appointment, doctorId: appointment.doctorId }
            : appointment
        )
      )
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      setError(getApiError(requestError, 'Could not cancel this appointment.'))
    }
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter
    const matchesVisitType = visitTypeFilter === 'all' || appointment.visitType === visitTypeFilter
    return matchesStatus && matchesVisitType
  })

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
        <>
          <div className="appointment-filters">
            <div className="field filter-field">
              <label htmlFor="statusFilter">Status</label>
              <select
                id="statusFilter"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="all">All</option>
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
            <div className="field filter-field">
              <label htmlFor="visitTypeFilter">Visit type</label>
              <select
                id="visitTypeFilter"
                onChange={(event) => setVisitTypeFilter(event.target.value)}
                value={visitTypeFilter}
              >
                <option value="all">All</option>
                <option value="in-person">in-person</option>
                <option value="video">video</option>
              </select>
            </div>
          </div>

          {filteredAppointments.length > 0 ? (
            <div className="appointment-list">
              {filteredAppointments.map((appointment) => (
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
              <h2>No matching appointments</h2>
              <p>Try changing one or both filters.</p>
            </div>
          )}
        </>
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

import { useEffect, useState } from 'react'
import axiosClient, { getApiError } from '../api/axiosClient'
import useAuth from '../context/useAuth'

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed']

const STATUS_CLASSES = {
  booked: 'status-blue',
  'checked-in': 'status-teal',
  'in-consultation': 'status-orange',
  completed: 'status-green',
  cancelled: 'status-grey',
}

const formatDate = (value) => {
  const date = new Date(value)
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getUTCFullYear()}`
}

const nextStatus = (status) => {
  const currentIndex = STATUS_FLOW.indexOf(status)
  return currentIndex >= 0 ? STATUS_FLOW[currentIndex + 1] || null : null
}

export default function DoctorPanel() {
  const { user } = useAuth()
  const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      axiosClient.get('/doctors'),
      axiosClient.get('/appointments/doctor'),
    ])
      .then(([doctorsResponse, appointmentsResponse]) => {
        if (!active) return
        const profile = doctorsResponse.data.doctors.find(
          (entry) => entry.name.trim().toLowerCase() === user?.name?.trim().toLowerCase()
        )
        setDoctor(profile || null)
        setAppointments(appointmentsResponse.data.appointments)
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
      const { data } = await axiosClient.patch(`/doctors/${doctor._id}`, {})
      setDoctor(data.doctor)
    } catch (requestError) {
      setError(getApiError(requestError, 'Could not update availability.'))
    } finally {
      setSaving(false)
    }
  }

  const advanceAppointment = async (appointment) => {
    const status = nextStatus(appointment.status)
    if (!status) return

    setUpdatingAppointmentId(appointment._id)
    setError('')
    try {
      const { data } = await axiosClient.patch(`/appointments/${appointment._id}/status`, { status })
      setAppointments((current) => current.map((item) => (
        item._id === appointment._id
          ? { ...item, ...data.appointment, patientId: item.patientId, doctorId: item.doctorId }
          : item
      )))
    } catch (requestError) {
      setError(getApiError(requestError, 'Could not update appointment status.'))
    } finally {
      setUpdatingAppointmentId(null)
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
          <h2 className="card-heading">Patient appointments</h2>
          {loading ? (
            <div className="loading-state"><div className="loading-dot" />Loading appointments…</div>
          ) : appointments.length === 0 ? (
            <div className="empty-card">
              <div className="empty-icon" aria-hidden="true">✓</div>
              <h2>No appointments yet</h2>
              <p>Appointments for your patients will appear here.</p>
            </div>
          ) : (
            <div className="appointment-list">
              {appointments.map((appointment) => {
                const upcomingStatus = nextStatus(appointment.status)
                return (
                  <article className="appointment-card doctor-appointment-card" key={appointment._id}>
                    <div>
                      <p className="appointment-number">{appointment.appointmentNo}</p>
                      <h3>{appointment.patientId?.name || 'Patient'}</h3>
                      <div className="appointment-details">
                        <span>{formatDate(appointment.date)}</span>
                        <span>{appointment.timeSlot}</span>
                        <span>{appointment.visitType}</span>
                      </div>
                    </div>
                    <div className="appointment-side">
                      <span className={`status-pill ${STATUS_CLASSES[appointment.status] || 'status-grey'}`}>
                        {appointment.status}
                      </span>
                      <span className="appointment-fee">₹{appointment.fee}</span>
                    </div>
                    <div className="appointment-actions">
                      {upcomingStatus && (
                        <button
                          className="button button-secondary"
                          disabled={updatingAppointmentId === appointment._id}
                          onClick={() => advanceAppointment(appointment)}
                          type="button"
                        >
                          {updatingAppointmentId === appointment._id
                            ? 'Updating…'
                            : `Mark ${upcomingStatus}`}
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </section>
  )
}

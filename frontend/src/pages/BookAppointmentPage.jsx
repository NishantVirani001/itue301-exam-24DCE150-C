import { useEffect, useState } from 'react'
import api, { authHeaders, getApiError } from '../api/client'
import useAuth from '../context/useAuth'

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

const today = () => new Date().toISOString().slice(0, 10)

export default function BookAppointmentPage() {
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    api.get('/doctors')
      .then(({ data }) => {
        if (!active) return
        setDoctors(data.doctors)
        const firstAvailable = data.doctors.find((doctor) => doctor.isAvailable)
        if (firstAvailable) setDoctorId(firstAvailable._id)
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError, 'Could not load doctors. Please try again.'))
      })
      .finally(() => {
        if (active) setLoadingDoctors(false)
      })

    return () => { active = false }
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const { data } = await api.post(
        '/appointments',
        { doctorId, date, timeSlot, visitType },
        authHeaders(token)
      )
      setSuccess(`Your appointment ${data.appointment.appointmentNo} is booked.`)
      setDate('')
      setTimeSlot('')
    } catch (requestError) {
      setError(getApiError(requestError, 'We could not book this appointment. Please try another time.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">A healthier day starts here</p>
          <h1>Book an appointment</h1>
          <p>Choose a doctor and a convenient time. Your consultation fee is shown before you confirm.</p>
        </div>
      </div>

      <div className="booking-layout">
        <section className="form-card">
          <h2 className="card-heading">Visit details</h2>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {success && <div className="alert alert-success" role="status">{success}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="field field-wide">
              <label htmlFor="doctorId">Choose a doctor</label>
              <select
                id="doctorId"
                onChange={(event) => setDoctorId(event.target.value)}
                required
                value={doctorId}
              >
                <option value="">{loadingDoctors ? 'Loading doctors…' : 'Select a doctor'}</option>
                {doctors.map((doctor) => (
                  <option disabled={!doctor.isAvailable} key={doctor._id} value={doctor._id}>
                    {doctor.name} · {doctor.specialization}{doctor.isAvailable ? '' : ' · unavailable'}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="appointmentDate">Date</label>
              <input
                id="appointmentDate"
                min={today()}
                onChange={(event) => setDate(event.target.value)}
                required
                type="date"
                value={date}
              />
            </div>
            <div className="field">
              <label htmlFor="timeSlot">Time slot</label>
              <select
                id="timeSlot"
                onChange={(event) => setTimeSlot(event.target.value)}
                required
                value={timeSlot}
              >
                <option value="">Select a time</option>
                {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </div>
            <div className="field field-wide">
              <label htmlFor="visitType">Consultation type</label>
              <select
                id="visitType"
                onChange={(event) => setVisitType(event.target.value)}
                value={visitType}
              >
                <option value="in-person">In-person visit</option>
                <option value="video">Video consultation</option>
              </select>
            </div>
            <div className="field field-wide">
              <button
                className="button"
                disabled={submitting || loadingDoctors || !selectedDoctor}
                type="submit"
              >
                {submitting ? 'Booking…' : 'Confirm appointment'}
              </button>
            </div>
          </form>
        </section>

        <aside className="fee-card">
          <p className="eyebrow">Your estimate</p>
          <h2>Consultation summary</h2>
          <p className="fee-amount">
            {payableFee === null ? '—' : `Payable fee: ₹${payableFee.toLocaleString('en-IN')}`}
          </p>
          <p className="fee-note">
            {visitType === 'video' ? 'Video visits are 20% lower than in-person visits.' : 'No hidden booking charges.'}
          </p>
          <div className="fee-divider" />
          <div className="fee-detail">
            <span>Doctor</span>
            <strong>{selectedDoctor?.name || 'Choose a doctor'}</strong>
          </div>
          <div className="fee-detail" style={{ marginTop: 11 }}>
            <span>Visit type</span>
            <strong>{visitType === 'video' ? 'Video' : 'In-person'}</strong>
          </div>
        </aside>
      </div>
    </section>
  )
}

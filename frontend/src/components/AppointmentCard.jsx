const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
}

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getUTCFullYear()}`
}

export default function AppointmentCard({
  appointmentNo,
  appointmentId,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = statusColors[status] || 'grey'
  const cancelId = appointmentId || appointmentNo

  return (
    <article className="appointment-card">
      <div>
        <p className="appointment-number">Appointment {appointmentNo}</p>
        <h3>{doctorName}</h3>
        <div className="appointment-details">
          <span>{formatDate(date)}</span>
          <span>{timeSlot}</span>
          {visitType === 'video' && <span className="video-badge">VIDEO</span>}
        </div>
      </div>
      <div className="appointment-side">
        <span className={`status-pill status-${badgeColor}`}>{status}</span>
        <span className="appointment-fee">₹{Number(fee || 0).toLocaleString('en-IN')}</span>
      </div>
      {status === 'booked' ? (
        <div className="appointment-actions">
          <button
            className="button button-quiet"
            type="button"
            onClick={() => onCancel?.(cancelId)}
          >
            Cancel
          </button>
        </div>
      ) : <span aria-hidden="true" />}
    </article>
  )
}

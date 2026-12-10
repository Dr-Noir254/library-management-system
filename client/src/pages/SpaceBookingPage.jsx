import { useState } from 'react'

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const today = new Date().toLocaleDateString('en-CA')

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))

    setMessage('')
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.')
      return
    }

    setError('')
    setMessage(
      'Your booking details have been validated. Booking submission will be available when the backend booking service is implemented.',
    )
  }

  return (
    <main className="booking-page">
      <section className="booking-card">
        <h1>Book a Study Space</h1>

        <p>
          Select a study space and choose your preferred booking date
          and time.
        </p>

        {error && <p className="auth-error" role="alert">{error}</p>}

        {message && (
          <p className="booking-success" role="status">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="space">Study Space</label>

            <select
              id="space"
              name="space"
              value={formData.space}
              onChange={handleChange}
              required
            >
              <option value="">Select a study space</option>
              <option value="individual">Individual Study Desk</option>
              <option value="group">Group Study Room</option>
              <option value="computer">Computer Workstation</option>
              <option value="quiet">Quiet Study Area</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Booking Date</label>

            <input
              id="date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={today}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="startTime">Start Time</label>

            <input
              id="startTime"
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">End Time</label>

            <input
              id="endTime"
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit">Validate Booking Details</button>
        </form>
      </section>
    </main>
  )
}

export default SpaceBookingPage
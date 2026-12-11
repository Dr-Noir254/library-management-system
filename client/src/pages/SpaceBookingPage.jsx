
import { useEffect, useState } from 'react'
import axios from 'axios'

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([])
  const [bookings, setBookings] = useState([])

  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  const [loadingSpaces, setLoadingSpaces] = useState(true)
  const [loadingBookings, setLoadingBookings] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [bookingError, setBookingError] = useState('')

  const token = localStorage.getItem('access_token')
  const apiUrl = import.meta.env.VITE_API_URL

  // Calculate today's date using the user's local timezone.
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  const today = now.toISOString().slice(0, 10)

  useEffect(() => {
    async function loadSpaces() {
      try {
        const response = await axios.get(`${apiUrl}/spaces`)
        const data = response.data

        setSpaces(Array.isArray(data) ? data : data.value || [])
      } catch (err) {
        setError('Unable to load study spaces. Please refresh the page.')
      } finally {
        setLoadingSpaces(false)
      }
    }

    async function loadBookings() {
      try {
        const response = await axios.get(
          `${apiUrl}/bookings/my-bookings`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )

        const data = response.data
        setBookings(Array.isArray(data) ? data : data.value || [])
      } catch (err) {
        setBookingError('Unable to load your bookings.')
      } finally {
        setLoadingBookings(false)
      }
    }

    loadSpaces()
    loadBookings()
  }, [apiUrl, token])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))

    setMessage('')
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.')
      return
    }

    try {
      setSubmitting(true)
      setError('')
      setMessage('')

      await axios.post(
        `${apiUrl}/bookings`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      setMessage('Your study space has been booked successfully!')

      setFormData({
        spaceId: '',
        date: '',
        startTime: '',
        endTime: '',
      })

      // Refresh the user's bookings after a successful submission.
      const response = await axios.get(
        `${apiUrl}/bookings/my-bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const data = response.data
      setBookings(Array.isArray(data) ? data : data.value || [])
      setBookingError('')
    } catch (err) {
      const serverMessage = err.response?.data?.message

      setError(
        Array.isArray(serverMessage)
          ? serverMessage.join(', ')
          : serverMessage || 'Booking failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function formatDate(date) {
    if (!date) return 'N/A'

    return new Date(`${date.slice(0, 10)}T00:00:00`)
      .toLocaleDateString()
  }

  function formatTime(time) {
    if (!time) return 'N/A'

    return time.slice(11, 16)
  }

  return (
    <main className="booking-page">
      <section className="booking-card">
        <h1>Book a Study Space</h1>

        <p>
          Select a study space and choose your preferred booking date
          and time.
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="booking-success" role="status">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="spaceId">Study Space</label>

            <select
              id="spaceId"
              name="spaceId"
              value={formData.spaceId}
              onChange={handleChange}
              required
              disabled={loadingSpaces || spaces.length === 0}
            >
              <option value="">
                {loadingSpaces
                  ? 'Loading study spaces...'
                  : 'Select a study space'}
              </option>

              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} — Capacity: {space.capacity}
                </option>
              ))}
            </select>

            {spaces.length === 0 && !loadingSpaces && (
              <p>No active study spaces are currently available.</p>
            )}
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

          <button
            type="submit"
            disabled={submitting || loadingSpaces || spaces.length === 0}
          >
            {submitting ? 'Submitting...' : 'Book Study Space'}
          </button>
        </form>
      </section>

      <section className="booking-card">
        <h2>My Bookings</h2>

        {loadingBookings && <p>Loading your bookings...</p>}

        {bookingError && (
          <p className="auth-error" role="alert">
            {bookingError}
          </p>
        )}

        {!loadingBookings && !bookingError && bookings.length === 0 && (
          <p>You have not made any study space bookings yet.</p>
        )}

        {!loadingBookings && bookings.length > 0 && (
          <div className="my-bookings-list">
            {bookings.map((booking) => (
              <article key={booking.id} className="booking-item">
                <h3>{booking.space?.name || 'Study Space'}</h3>

                <p>
                  <strong>Date:</strong> {formatDate(booking.date)}
                </p>

                <p>
                  <strong>Time:</strong>{' '}
                  {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                </p>

                <p>
                  <strong>Location:</strong>{' '}
                  {booking.space?.location || 'Not specified'}
                </p>

                <p>
                  <strong>Status:</strong> {booking.status}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default SpaceBookingPage

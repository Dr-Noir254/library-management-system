
import { useEffect, useState } from 'react'
import axios from 'axios'

function getLocalDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function addDays(dateString, numberOfDays) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  date.setDate(date.getDate() + numberOfDays)

  return getLocalDateString(date)
}

function getMonday(date) {
  const monday = new Date(date)
  const day = monday.getDay()
  const difference = day === 0 ? -6 : 1 - day

  monday.setDate(monday.getDate() + difference)

  return getLocalDateString(monday)
}

function formatDisplayDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString(
    undefined,
    { day: 'numeric', month: 'short' },
  )
}

function formatTime(time) {
  if (!time) return 'N/A'

  const timeString = time.includes('T')
    ? time.slice(11, 16)
    : time.slice(0, 5)

  const [hours, minutes] = timeString.split(':').map(Number)

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 'N/A'
  }

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
    undefined,
    { hour: 'numeric', minute: '2-digit' },
  )
}

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([])
  const [bookings, setBookings] = useState([])
  const [calendarBookings, setCalendarBookings] = useState([])

  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  const [loadingSpaces, setLoadingSpaces] = useState(true)
  const [loadingBookings, setLoadingBookings] = useState(true)
  const [loadingCalendar, setLoadingCalendar] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [calendarError, setCalendarError] = useState('')

  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [calendarRefresh, setCalendarRefresh] = useState(0)

  const token = localStorage.getItem('access_token')
  const apiUrl = import.meta.env.VITE_API_URL

  const today = getLocalDateString(new Date())
  const weekEnd = addDays(weekStart, 6)

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(weekStart, index)

    const [year, month, day] = date.split('-').map(Number)

    return {
      date,
      name: new Date(year, month - 1, day).toLocaleDateString(
        undefined,
        { weekday: 'short' },
      ),
    }
  })

  useEffect(() => {
    async function loadSpaces() {
      try {
        const response = await axios.get(`${apiUrl}/spaces`)
        const data = response.data

        setSpaces(Array.isArray(data) ? data : data.value || [])
      } catch {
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
      } catch {
        setBookingError('Unable to load your bookings.')
      } finally {
        setLoadingBookings(false)
      }
    }

    loadSpaces()
    loadBookings()
  }, [apiUrl, token])

  useEffect(() => {
    async function loadCalendar() {
      try {
        setLoadingCalendar(true)
        setCalendarError('')

        const response = await axios.get(
          `${apiUrl}/bookings/calendar`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            params: {
              startDate: weekStart,
              endDate: weekEnd,
            },
          },
        )

        const data = response.data
        setCalendarBookings(Array.isArray(data) ? data : data.value || [])
      } catch (err) {
        setCalendarError(
          err.response?.data?.message ||
            'Unable to load the weekly booking calendar.',
        )
      } finally {
        setLoadingCalendar(false)
      }
    }

    loadCalendar()
  }, [apiUrl, token, weekStart, weekEnd, calendarRefresh])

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

      setCalendarRefresh((previous) => previous + 1)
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

  function getBookingsForDay(date) {
    return calendarBookings.filter(
      (booking) => booking.date?.slice(0, 10) === date,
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

      <section className="booking-calendar-card">
        <div className="calendar-heading">
          <div>
            <h2>Weekly Study Space Calendar</h2>
            <p>View confirmed bookings across all study spaces.</p>
          </div>

          <div className="calendar-navigation">
            <button
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, -7))}
              aria-label="Previous week"
            >
              &larr;
            </button>

            <button
              type="button"
              onClick={() => setWeekStart(getMonday(new Date()))}
            >
              This week
            </button>

            <button
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, 7))}
              aria-label="Next week"
            >
              &rarr;
            </button>
          </div>
        </div>

        <p className="calendar-date-range">
          {formatDisplayDate(weekStart)} – {formatDisplayDate(weekEnd)}
        </p>

        {calendarError && (
          <p className="auth-error" role="alert">
            {calendarError}
          </p>
        )}

        {loadingCalendar ? (
          <p>Loading weekly calendar...</p>
        ) : !calendarError ? (
          <div className="calendar-grid">
            {weekDays.map((day) => {
              const dayBookings = getBookingsForDay(day.date)

              return (
                <article
                  key={day.date}
                  className={`calendar-day ${
                    day.date === today ? 'calendar-day-today' : ''
                  }`}
                >
                  <div className="calendar-day-heading">
                    <strong>{day.name}</strong>
                    <span>{formatDisplayDate(day.date)}</span>
                  </div>

                  {dayBookings.length === 0 ? (
                    <p className="calendar-empty">No bookings</p>
                  ) : (
                    <div className="calendar-bookings">
                      {dayBookings.map((booking) => (
                        <div
                          key={booking.id}
                          className="calendar-booking"
                        >
                          <strong>{booking.space?.name || 'Study Space'}</strong>

                          <span>
                            {formatTime(booking.startTime)} –{' '}
                            {formatTime(booking.endTime)}
                          </span>

                          <small>
                            {booking.space?.location || 'Location not specified'}
                          </small>

                          <small>
                            Capacity: {booking.space?.capacity ?? 'N/A'}
                          </small>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        ) : null}

        <div className="calendar-legend">
          <span className="calendar-legend-dot" />
          Confirmed booking
        </div>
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

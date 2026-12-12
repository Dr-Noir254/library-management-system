
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'

function formatDate(value) {
  if (!value) return '—'

  return new Date(value).toLocaleDateString()
}

function formatTime(value) {
  if (!value) return '—'

  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  })
}

function AdminDashboard() {
  const [borrowRequests, setBorrowRequests] = useState([])
  const [bookings, setBookings] = useState([])
  const [bookCount, setBookCount] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [actionError, setActionError] = useState('')

  const fetchDashboardData = useCallback(async () => {
    const token = localStorage.getItem('access_token')
    const apiUrl = import.meta.env.VITE_API_URL

    try {
      setLoading(true)
      setError('')

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }

      const [requestsResponse, bookingsResponse, booksResponse] =
        await Promise.all([
          axios.get(`${apiUrl}/admin/borrow-requests`, config),
          axios.get(`${apiUrl}/admin/bookings`, config),
          axios.get(`${apiUrl}/books?limit=1`),
        ])

      setBorrowRequests(requestsResponse.data)
      setBookings(bookingsResponse.data)
      setBookCount(booksResponse.data.pagination.total)
    } catch (err) {
      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to load dashboard data.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

const handleStatusUpdate = async (requestId, status) => {
  const confirmed = window.confirm(
    `Are you sure you want to change this request to ${status}?`,
  )

  if (!confirmed) return

  try {
    setUpdatingId(requestId)
    setActionError('')

    const token = localStorage.getItem('access_token')

    await axios.patch(
      `${import.meta.env.VITE_API_URL}/admin/borrow-requests/${requestId}`,
      { status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    )

    await fetchDashboardData()
  } catch (err) {
    console.error('Error updating borrow request:', err)

    const message = err.response?.data?.message

    setActionError(
      Array.isArray(message)
        ? message.join(', ')
        : message || 'Unable to update borrow request.',
    )
  } finally {
    setUpdatingId(null)
  }
}


  const pendingRequests = borrowRequests.filter(
    (request) => request.status === 'REQUESTED',
  ).length

  const approvedRequests = borrowRequests.filter(
    (request) => request.status === 'APPROVED',
  ).length

  if (loading) {
    return (
      <main className="admin-page">
        <p>Loading administration dashboard...</p>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">LIBRARIAN PORTAL</p>
          <h1>Administration Dashboard</h1>
          <p>Manage library operations, borrowing and study spaces.</p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchDashboardData}
        >
          Refresh Data
        </button>
      </header>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      {!error && (
        <>
          <section className="admin-stats">
            <article className="admin-stat-card">
              <span>Total Books</span>
              <strong>{bookCount}</strong>
            </article>

            <article className="admin-stat-card">
              <span>Total Borrow Requests</span>
              <strong>{borrowRequests.length}</strong>
            </article>

            <article className="admin-stat-card">
              <span>Pending Requests</span>
              <strong>{pendingRequests}</strong>
            </article>

            <article className="admin-stat-card">
              <span>Approved Requests</span>
              <strong>{approvedRequests}</strong>
            </article>

            <article className="admin-stat-card">
              <span>Total Bookings</span>
              <strong>{bookings.length}</strong>
            </article>
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>Borrow Requests</h2>
              <span>{borrowRequests.length} records</span>
            </div>

            {borrowRequests.length === 0 ? (
              <p className="admin-empty">No borrow requests found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Patron</th>
                      <th>Request Date</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Fine</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {borrowRequests.map((request) => (
                      <tr key={request.id}>
                        <td>
                          <strong>{request.book?.title || request.bookTitle}</strong>
                          <small>{request.book?.author || request.bookAuthor}</small>
                        </td>

                        <td>
                          {request.user?.name || 'Unknown'}
                          <small>{request.user?.email || '—'}</small>
                        </td>

                        <td>{formatDate(request.requestDate)}</td>
                        <td>{formatDate(request.dueDate)}</td>

                        <td>
                          <span className={`admin-status status-${request.status?.toLowerCase()}`}>
                            {request.status}
                          </span>
                        </td>

                        <td>
                          {request.fineAmount != null
                            ? `KES ${Number(request.fineAmount).toFixed(2)}`
                            : '—'}
                        </td>

                        <td>
  {updatingId === request.id ? (
    <span>Updating...</span>
  ) : (
    <div className="admin-actions">
      {request.status === 'REQUESTED' && (
        <>
          <button
            type="button"
            onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
          >
            Approve
          </button>

          <button
            type="button"
            onClick={() => handleStatusUpdate(request.id, 'CANCELLED')}
          >
            Cancel
          </button>
        </>
      )}

      {request.status === 'APPROVED' && (
        <>
          <button
            type="button"
            onClick={() => handleStatusUpdate(request.id, 'BORROWED')}
          >
            Issue Book
          </button>

          <button
            type="button"
            onClick={() => handleStatusUpdate(request.id, 'CANCELLED')}
          >
            Cancel
          </button>
        </>
      )}

      {request.status === 'BORROWED' && (
        <>
          <button
            type="button"
            onClick={() => handleStatusUpdate(request.id, 'RETURNED')}
          >
            Mark Returned
          </button>

          <button
            type="button"
            onClick={() => handleStatusUpdate(request.id, 'OVERDUE')}
          >
            Mark Overdue
          </button>
        </>
      )}

      {request.status === 'OVERDUE' && (
        <button
          type="button"
          onClick={() => handleStatusUpdate(request.id, 'RETURNED')}
        >
          Mark Returned
        </button>
      )}

      {['RETURNED', 'CANCELLED'].includes(request.status) && (
        <span>Completed</span>
      )}
    </div>
  )}
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {actionError && (
  <p className="admin-error" role="alert">
    {actionError}
  </p>
)}

          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>Study Space Bookings</h2>
              <span>{bookings.length} records</span>
            </div>

            {bookings.length === 0 ? (
              <p className="admin-empty">No study-space bookings found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Study Space</th>
                      <th>Patron</th>
                      <th>Date</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          <strong>{booking.space?.name || 'Unknown space'}</strong>
                          <small>{booking.space?.location || '—'}</small>
                        </td>

                        <td>
                          {booking.user?.name || 'Unknown'}
                          <small>{booking.user?.email || '—'}</small>
                        </td>

                        <td>{formatDate(booking.date)}</td>
                        <td>{formatTime(booking.startTime)}</td>
                        <td>{formatTime(booking.endTime)}</td>

                        <td>
                          <span className={`admin-status status-${booking.status?.toLowerCase()}`}>
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}

export default AdminDashboard


import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

function MyBorrowRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('access_token')

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/borrow-requests/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      setRequests(response.data)
    } catch (err) {
      console.error('Error fetching borrow requests:', err)

      setError(
        err.response?.data?.message ||
          'Unable to load your borrow requests. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString()
  }

  const formatFine = (amount) => {
    return `KES ${Number(amount || 0).toFixed(2)}`
  }

  if (loading) {
    return <main className="my-requests-page"><p>Loading your borrow requests...</p></main>
  }

  return (
    <main className="my-requests-page">
      <h1>My Borrow Requests</h1>

      <p>Track the status of books you have requested to borrow.</p>

      <button type="button" onClick={fetchRequests}>
        Refresh Requests
      </button>

      {error && <p role="alert">{error}</p>}

      {!error && requests.length === 0 && (
        <section>
          <p>You have not made any borrow requests yet.</p>
          <Link to="/">Browse the catalogue</Link>
        </section>
      )}

      {requests.length > 0 && (
        <div className="borrow-requests-list">
          {requests.map((request) => (
            <article
              key={request.id}
              className="borrow-request-card"
            >
              <h2>{request.bookTitle || request.book?.title}</h2>

              <p>
                <strong>Author:</strong>{' '}
                {request.bookAuthor || request.book?.author || 'Unknown'}
              </p>

              <p>
                <strong>Request Date:</strong>{' '}
                {formatDate(request.requestDate)}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <span className={`status-badge status-${request.status?.toLowerCase()}`}>
                  {request.status}
                </span>
              </p>

              <p>
                <strong>Due Date:</strong>{' '}
                {formatDate(request.dueDate)}
              </p>

              <p>
                <strong>Return Date:</strong>{' '}
                {formatDate(request.returnDate)}
              </p>

              <p>
                <strong>Fine:</strong>{' '}
                {formatFine(request.fineAmount)}
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default MyBorrowRequests

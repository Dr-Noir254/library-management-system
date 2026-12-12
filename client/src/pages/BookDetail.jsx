
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'

function BookDetail() {
  const { id } = useParams()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestMessage, setRequestMessage] = useState('')
  const [requestError, setRequestError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const token = localStorage.getItem('access_token')

  let currentUser = null

  try {
    currentUser = JSON.parse(localStorage.getItem('library-user'))
  } catch {
    currentUser = null
  }

  const isPatron = token && currentUser?.role === 'PATRON'

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books/${id}`,
        )

        setBook(response.data)
      } catch (err) {
        console.error('Error fetching book:', err)
        setError('Unable to load book details. The book may not exist.')
      } finally {
        setLoading(false)
      }
    }

    fetchBook()
  }, [id])

  const handleBorrowRequest = async () => {
    try {
      setSubmitting(true)
      setRequestMessage('')
      setRequestError('')

      await axios.post(
        `${import.meta.env.VITE_API_URL}/borrow-requests`,
        { bookIds: [id] },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      setRequestMessage('Your borrow request was submitted successfully.')
    } catch (err) {
      console.error('Error submitting borrow request:', err)

      const message = err.response?.data?.message

      setRequestError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to submit your borrow request. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p>Loading book details...</p>
  }

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/">Back to Catalog</Link>
      </main>
    )
  }

  if (!book) {
    return <p>Book not found.</p>
  }

  return (
    <main className="book-detail">
      <Link to="/">← Back to Catalog</Link>

      <h1>{book.title}</h1>

      <p><strong>Author:</strong> {book.author}</p>

      <p>
        <strong>Genre:</strong> {book.genre?.name || 'Uncategorized'}
      </p>

      <p><strong>ISBN:</strong> {book.isbn}</p>

      <p>
        <strong>Description:</strong>{' '}
        {book.description || 'No description available.'}
      </p>

      <p>
        <strong>Publication Date:</strong>{' '}
        {book.publishedAt
          ? new Date(book.publishedAt).toLocaleDateString()
          : 'Not provided'}
      </p>

      <p><strong>Total Copies:</strong> {book.totalCopies}</p>

      <p>
        <strong>Availability:</strong>{' '}
        {book.available ? 'Available' : 'Unavailable'}
      </p>

      {isPatron && (
        <section>
          <button
            type="button"
            onClick={handleBorrowRequest}
            disabled={!book.available || submitting}
          >
            {submitting ? 'Submitting...' : 'Request to Borrow'}
          </button>

          {requestMessage && (
            <p role="status">{requestMessage}</p>
          )}

          {requestError && (
            <p role="alert">{requestError}</p>
          )}
        </section>
      )}

      {!token && (
        <p>
          <Link to="/login">Log in</Link> as a patron to request this book.
        </p>
      )}
    </main>
  )
}

export default BookDetail

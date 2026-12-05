
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'

function BookDetail() {
  const { id } = useParams()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

      <p>
        <strong>ISBN:</strong> {book.isbn}
      </p>

      <p>
        <strong>Description:</strong> {book.description || 'No description available.'}
      </p>

      <p>
        <strong>Publication Date:</strong>{' '}
        {book.publishedAt
          ? new Date(book.publishedAt).toLocaleDateString()
          : 'Not provided'}
      </p>

      <p>
        <strong>Total Copies:</strong> {book.totalCopies}
      </p>

      <p>
        <strong>Availability:</strong>{' '}
        {book.available ? 'Available' : 'Unavailable'}
      </p>
    </main>
  )
}

export default BookDetail

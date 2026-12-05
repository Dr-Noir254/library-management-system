import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

import BookCard from './BookCard'

function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books`,
          {
            params: {
              search: search || undefined,
              genreId: genreId || undefined,
            },
          },
        )

        setBooks(response.data.data)
      } catch (err) {
        console.error('Error fetching books:', err)
        setError('Unable to load books. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [search, genreId])

  const sortedBooks = useMemo(() => {
    const sorted = [...books]

    sorted.sort((a, b) => {
      let comparison = 0

      if (sortBy.startsWith('title')) {
        comparison = a.title.localeCompare(b.title)
      } else if (sortBy.startsWith('author')) {
        comparison = a.author.localeCompare(b.author)
      }

      return sortBy.endsWith('desc') ? -comparison : comparison
    })

    return sorted
  }, [books, sortBy])

  if (loading) {
    return <p>Loading books...</p>
  }

  if (error) {
    return <p role="alert">{error}</p>
  }

  if (sortedBooks.length === 0) {
    return <p>No books found. Try another search.</p>
  }

  return (
    <section className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  )
}

export default BookGrid

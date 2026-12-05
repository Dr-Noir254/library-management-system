import { Link } from 'react-router-dom'

function BookCard({ book }) {
  return (
    <article className="book-card">
      <span className="book-genre">
        {book.genre?.name || 'Uncategorized'}
      </span>

      <h2>{book.title}</h2>

      <p className="book-author">By {book.author}</p>

      <p className="book-description">
        {book.description || 'No description available.'}
      </p>

      <p>
        <strong>ISBN:</strong> {book.isbn}
      </p>

      <p>
        <strong>Availability:</strong>{' '}
        {book.available ? 'Available' : 'Unavailable'}
      </p>

      <Link to={`/books/${book.id}`}>View Details</Link>
    </article>
  )
}

export default BookCard
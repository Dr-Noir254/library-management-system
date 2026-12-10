import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList()

  const isInReadingList = readingList.some(
    (item) => item.id === book.id,
  )

  function handleReadingListToggle() {
    if (isInReadingList) {
      dispatch({
        type: 'REMOVE_BOOK',
        payload: book.id,
      })
    } else {
      dispatch({
        type: 'ADD_BOOK',
        payload: book,
      })
    }
  }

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

      <div className="book-card-actions">
        <Link to={`/books/${book.id}`}>View Details</Link>

        <button
          type="button"
          className="reading-list-button"
          onClick={handleReadingListToggle}
        >
          {isInReadingList
            ? 'Remove from Reading List'
            : 'Add to Reading List'}
        </button>
      </div>
    </article>
  )
}

export default BookCard
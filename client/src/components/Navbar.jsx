
import { Link, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

function Navbar() {
  const { readingList, dispatch } = useReadingList()
  const navigate = useNavigate()

  const token = localStorage.getItem('access_token')

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('library-user'))
  } catch {
    user = null
  }

  function handleClearList() {
    dispatch({ type: 'CLEAR_LIST' })
  }

  function handleLogout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('library-user')
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        Library Management System
      </Link>

      <div className="navbar-actions">
        <Link to="/" className="navbar-link">
          Catalogue
        </Link>

        <Link to="/space-booking" className="navbar-link">
          Study Spaces
        </Link>

        {token && user?.role === 'PATRON' && (
          <Link to="/my-borrow-requests" className="navbar-link">
            My Borrow Requests
          </Link>
        )}

        {token && user?.role === 'LIBRARIAN' && (
          <Link to="/admin" className="navbar-link">
            Administration
          </Link>
        )}

        <span className="reading-list-count">
          Reading List: {readingList.length}
        </span>

        {readingList.length > 0 && (
          <button
            type="button"
            className="clear-list-button"
            onClick={handleClearList}
          >
            Clear List
          </button>
        )}

        {token ? (
          <button
            type="button"
            className="navbar-link-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className="navbar-link">
              Login
            </Link>

            <Link to="/register" className="navbar-link">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar

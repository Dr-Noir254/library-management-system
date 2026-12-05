import { useEffect, useState } from 'react'

function SearchBar({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(searchTerm)
    }, 400)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [searchTerm, onSearch])

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search by book title or author..."
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
    </div>
  )
}

export default SearchBar
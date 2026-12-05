import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'

import SearchBar from '../components/SearchBar'
import BookGrid from '../components/BookGrid'

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [sortBy, setSortBy] = useState('title-asc')
  const [genres, setGenres] = useState([])
  const [genreError, setGenreError] = useState('')

  const handleSearch = useCallback((searchTerm) => {
    setSearch(searchTerm)
  }, [])

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        setGenreError('')

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/genres`,
        )

        setGenres(response.data)
      } catch (error) {
        console.error('Error fetching genres:', error)
        setGenreError('Unable to load genres.')
      }
    }

    fetchGenres()
  }, [])

  return (
    <main className="home-page">
      <header className="page-header">
        <h1>Library Management System</h1>
        <p>Discover, search, and explore our book collection.</p>
      </header>

      <section className="catalog-controls">
        <SearchBar onSearch={handleSearch} />

        <div className="genre-filter">
          <label htmlFor="genre">Filter by genre:</label>

          <select
            id="genre"
            value={genreId}
            onChange={(event) => setGenreId(event.target.value)}
          >
            <option value="">All Genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>

          {genreError && <p role="alert">{genreError}</p>}
        </div>

        <div className="sort-filter">
          <label htmlFor="sort">Sort books:</label>

          <select
            id="sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="title-asc">Title (A–Z)</option>
            <option value="title-desc">Title (Z–A)</option>
            <option value="author-asc">Author (A–Z)</option>
            <option value="author-desc">Author (Z–A)</option>
          </select>
        </div>
      </section>

      <BookGrid
        search={search}
        genreId={genreId}
        sortBy={sortBy}
      />
    </main>
  )
}

export default HomePage

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react'

const ReadingListContext = createContext(null)

const STORAGE_KEY = 'library-reading-list'

function getInitialReadingList() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY)

    if (!savedList) {
      return []
    }

    const parsedList = JSON.parse(savedList)

    return Array.isArray(parsedList) ? parsedList : []
  } catch (error) {
    console.error('Could not restore reading list:', error)
    return []
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload

      const alreadyExists = state.some(
        (item) => item.id === book.id,
      )

      if (alreadyExists) {
        return state
      }

      return [...state, book]
    }

    case 'REMOVE_BOOK':
      return state.filter(
        (book) => book.id !== action.payload,
      )

    case 'CLEAR_LIST':
      return []

    default:
      return state
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList,
  )

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(readingList),
      )
    } catch (error) {
      console.error('Could not save reading list:', error)
    }
  }, [readingList])

  return (
    <ReadingListContext.Provider
      value={{ readingList, dispatch }}
    >
      {children}
    </ReadingListContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
  const context = useContext(ReadingListContext)

  if (!context) {
    throw new Error(
      'useReadingList must be used inside a ReadingListProvider.',
    )
  }

  return context
}
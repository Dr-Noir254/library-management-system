
import { Routes, Route } from 'react-router-dom'

import './App.css'
import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SpaceBookingPage from './pages/SpaceBookingPage'
import AdminDashboard from './pages/AdminDashboard'
import MyBorrowRequests from './pages/MyBorrowRequests'

import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { ReadingListProvider } from './context/ReadingListContext'

function App() {
  return (
    <ReadingListProvider>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/space-booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        <Route
  path="/my-borrow-requests"
  element={
    <ProtectedRoute requiredRole="PATRON">
      <MyBorrowRequests />
    </ProtectedRoute>
  }
/>

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="LIBRARIAN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  )
}

export default App

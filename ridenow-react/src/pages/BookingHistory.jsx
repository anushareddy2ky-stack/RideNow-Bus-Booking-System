import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './BookingHistory.css'

function BookingHistory() {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchBookings = async () => {
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      const userId = user?._id || user?.id

      if (!userId) {
        alert('Please log in to view your bookings.')
        navigate('/login')
        return
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/bookings/${userId}`
        )

        const data = await response.json()

        if (!response.ok) {
          setMessage(data.message || 'Unable to load bookings.')
          return
        }

        setBookings(data)
      } catch {
        setMessage('Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [navigate])

  return (
    <div className="history-page">
      <nav className="history-navbar">
        <h2>Ride<span>Now</span></h2>
        <button onClick={() => navigate('/')}>Home</button>
      </nav>

      <div className="history-container">
        <h1>My Bookings</h1>
        <p>View all your bus ticket bookings.</p>

        {loading && <p>Loading your bookings...</p>}

        {message && <p className="history-message">{message}</p>}

        {!loading && !message && bookings.length === 0 && (
          <div className="no-bookings">
            <h2>No Bookings Found</h2>
            <p>You have not booked any bus tickets yet.</p>
            <button onClick={() => navigate('/buses')}>
              Book a Bus
            </button>
          </div>
        )}

        <div className="booking-list">
          {bookings.map((booking, index) => (
            <div className="booking-card" key={booking._id || index}>
              <h2>{booking.busName}</h2>

              <p><strong>Booking ID:</strong> {booking.bookingId}</p>
              <p><strong>From:</strong> {booking.source}</p>
              <p><strong>To:</strong> {booking.destination}</p>
              <p><strong>Travel Date:</strong> {String(booking.travelDate).slice(0, 10)}</p>
              <p><strong>Passenger Name:</strong> {booking.customerName}</p>
              <p><strong>Mobile:</strong> {booking.customerMobile}</p>
              <p><strong>Seats:</strong> {booking.seats?.join(', ')}</p>
              <p><strong>Passengers:</strong> {booking.passengers}</p>

              <h3>Total Fare: ₹{booking.ticketPrice}</h3>

              <span className="booking-status">Booking Confirmed</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default BookingHistory
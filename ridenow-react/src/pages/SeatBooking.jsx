import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './SeatBooking.css'

function SeatBooking() {
  const location = useLocation()
  const navigate = useNavigate()

  const bus = location.state?.bus
  const travelDate = location.state?.travelDate

  const [bookedSeats, setBookedSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [customerMobile, setCustomerMobile] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Demo UPI')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!bus || !travelDate) {
      navigate('/buses')
      return
    }

    const fetchBookedSeats = async () => {
      try {
        const params = new URLSearchParams({
          busName: bus.name,
          travelDate
        })

        const response = await fetch(
          `http://localhost:5000/api/bookings/booked-seats?${params}`
        )

        const data = await response.json()

        if (!response.ok) {
          setMessage(data.message || 'Unable to load booked seats.')
          return
        }

        setBookedSeats(data)
      } catch {
        setMessage('Unable to connect to the server.')
      }
    }

    fetchBookedSeats()
  }, [bus, travelDate, navigate])

  const handleSeatClick = (seatNumber) => {
    if (bookedSeats.includes(seatNumber)) return

    setSelectedSeats((previousSeats) => {
      if (previousSeats.includes(seatNumber)) {
        return previousSeats.filter(seat => seat !== seatNumber)
      }

      return [...previousSeats, seatNumber]
    })
  }

  const totalFare = Number(bus?.price || 0) * selectedSeats.length

  const handleBooking = async (event) => {
    event.preventDefault()

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const userId = user?._id || user?.id

    if (!userId) {
      alert('Please log in again.')
      navigate('/login')
      return
    }

    if (selectedSeats.length === 0) {
      setMessage('Please select at least one seat.')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          customerName,
          customerMobile,
          customerEmail,
          source: bus.source,
          destination: bus.destination,
          travelDate,
          passengers: selectedSeats.length,
          seats: selectedSeats,
          busName: bus.name,
          ticketPrice: totalFare,
          paymentMethod
        })
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.unavailableSeats) {
          setBookedSeats(previous => [
            ...previous,
            ...data.unavailableSeats
          ])

          setSelectedSeats(previous =>
            previous.filter(seat => !data.unavailableSeats.includes(seat))
          )
        }

        setMessage(data.message || 'Booking failed.')
        return
      }

      if (!data.booking) {
        setMessage('Booking saved, but ticket details were not returned.')
        return
      }

      alert('Booking successful! Your seats are confirmed.')

      navigate('/ticket', {
        state: {
          booking: data.booking
        }
      })

    } catch {
      setMessage('Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  if (!bus || !travelDate) {
    return <p>Loading bus details...</p>
  }

  return (
    <div className="seat-booking-page">

      <nav className="seat-navbar">
        <h2>Ride<span>Now</span></h2>
        <button onClick={() => navigate('/buses')}>
          Back to Buses
        </button>
      </nav>

      <div className="seat-container">

        <h1>Select Your Seats</h1>

        <div className="seat-card">

          <h2>{bus.name}</h2>

          <p><strong>From:</strong> {bus.source}</p>
          <p><strong>To:</strong> {bus.destination}</p>
          <p><strong>Travel Date:</strong> {travelDate}</p>
          <p><strong>Bus Type:</strong> {bus.type}</p>
          <p><strong>Price per seat:</strong> ₹{bus.price}</p>

          <div className="seat-legend">

            <div className="legend-item">
              <span className="legend-box available-color"></span>
              Available
            </div>

            <div className="legend-item">
              <span className="legend-box selected-color"></span>
              Selected
            </div>

            <div className="legend-item">
              <span className="legend-box booked-color"></span>
              Booked
            </div>

          </div>

          <div className="bus-driver">DRIVER</div>

          <div className="seat-layout">

            {Array.from({ length: 20 }, (_, index) => {

              const seatNumber = index + 1
              const isBooked = bookedSeats.includes(seatNumber)
              const isSelected = selectedSeats.includes(seatNumber)

              return (
                <button
                  key={seatNumber}
                  type="button"
                  disabled={isBooked}
                  className={`seat-button ${
                    isBooked ? 'booked' : isSelected ? 'selected' : ''
                  }`}
                  onClick={() => handleSeatClick(seatNumber)}
                >
                  {seatNumber}
                </button>
              )
            })}

          </div>

          <form className="booking-details" onSubmit={handleBooking}>

            <h2>Passenger Details</h2>

            <label>Full Name</label>
            <input
              type="text"
              value={customerName}
              onChange={e => setCustomerName(e.target.value)}
              placeholder="Enter your name"
              required
            />

            <label>Mobile Number</label>
            <input
              type="tel"
              value={customerMobile}
              onChange={e => setCustomerMobile(e.target.value)}
              placeholder="Enter your mobile number"
              pattern="[6-9][0-9]{9}"
              title="Enter a valid 10-digit mobile number"
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              value={customerEmail}
              onChange={e => setCustomerEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            <div className="booking-summary">

              <h3>Booking Summary</h3>

              <p>
                Selected seats: {selectedSeats.join(', ') || 'None'}
              </p>

              <p>Passengers: {selectedSeats.length}</p>

              <h3>Total Fare: ₹{totalFare}</h3>

            </div>

            <h2>Payment Details</h2>

            <label>Select Payment Method</label>

            <select
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ccc',
                borderRadius: '6px',
                marginTop: '5px'
              }}
            >
              <option value="Demo UPI">Demo UPI</option>
              <option value="Demo Card">Demo Card</option>
              <option value="Cash">Cash</option>
            </select>

            <div className="booking-summary">

              <p><strong>Payment Method:</strong> {paymentMethod}</p>

              <p>
                <strong>Payment Status:</strong>{' '}
                {paymentMethod === 'Cash' ? 'Pending (Cash)' : 'Paid (Demo)'}
              </p>

              <small>
                This is a demo payment system. No real money will be transferred.
              </small>

            </div>

            <button
              type="submit"
              className="confirm-booking-btn"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Confirm Booking & Payment'}
            </button>

          </form>

          {message && <p className="seat-message">{message}</p>}

        </div>
      </div>
    </div>
  )
}

export default SeatBooking
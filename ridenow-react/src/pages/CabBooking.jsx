import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CabBooking() {
  const navigate = useNavigate()

  const fares = {
    Mini: 300,
    Sedan: 500,
    SUV: 800,
    Luxury: 1200
  }

  const [form, setForm] = useState({
    customerName: '',
    customerMobile: '',
    customerEmail: '',
    pickup: '',
    drop: '',
    date: '',
    time: '',
    rideType: '',
    paymentMethod: ''
  })

  const [booking, setBooking] = useState(null)
  const [message, setMessage] = useState('')

  const today = new Date().toLocaleDateString('en-CA')

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (form.pickup.trim().toLowerCase() === form.drop.trim().toLowerCase()) {
      setMessage('Pickup and drop locations cannot be the same.')
      return
    }

    const fare = fares[form.rideType]
    const isCash = form.paymentMethod === 'Cash'

    const cabBooking = {
      id: 'CAB' + Date.now(),
      type: 'Cab',
      ...form,
      source: form.pickup,
      destination: form.drop,
      details: form.rideType + ' at ' + form.time,
      fare,
      status: 'Confirmed (Demo)',
      paymentStatus: isCash ? 'Pending (Cash)' : 'Paid (Demo)',
      transactionId: isCash ? 'Not Applicable' : 'DEMO-' + Date.now(),
      bookingDate: new Date().toISOString()
    }

    try {
      const oldBookings = JSON.parse(
        localStorage.getItem('rideNowBookings') || '[]'
      )

      const bookings = Array.isArray(oldBookings) ? oldBookings : []

      bookings.unshift(cabBooking)

      localStorage.setItem('rideNowBookings', JSON.stringify(bookings))

      setBooking(cabBooking)
      setMessage('')
    } catch {
      setMessage('Unable to save booking. Please try again.')
    }
  }

  return (
    <div className="cab-page">

      <style>{`
        .cab-page {
          min-height: 100vh;
          background: #eef2f7;
          padding: 35px 15px;
          font-family: Arial, sans-serif;
        }

        .cab-navbar {
          max-width: 850px;
          margin: 0 auto 25px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .cab-navbar h2 { color: #102b4e; margin: 0; }
        .cab-navbar span { color: #f59e0b; }

        .cab-navbar button {
          padding: 10px 18px;
          border: none;
          background: #102b4e;
          color: white;
          border-radius: 6px;
          cursor: pointer;
        }

        .cab-container {
          max-width: 650px;
          margin: auto;
          background: white;
          padding: 30px;
          border-radius: 14px;
          box-shadow: 0 5px 25px rgba(0,0,0,0.09);
        }

        .cab-container h1 {
          color: #102b4e;
          text-align: center;
        }

        .cab-description {
          text-align: center;
          color: #64748b;
          margin-bottom: 25px;
        }

        .cab-container h3 {
          color: #102b4e;
          border-bottom: 2px solid #f59e0b;
          padding-bottom: 9px;
          margin-top: 25px;
        }

        .cab-container label {
          display: block;
          margin-top: 15px;
          margin-bottom: 7px;
          font-weight: bold;
          color: #334155;
        }

        .cab-container input,
        .cab-container select {
          width: 100%;
          padding: 12px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          font-size: 15px;
          box-sizing: border-box;
        }

        .cab-fare {
          margin-top: 18px;
          padding: 15px;
          background: #fff7e6;
          border-radius: 8px;
          color: #102b4e;
          font-size: 18px;
          font-weight: bold;
        }

        .cab-note {
          color: #64748b;
          font-size: 13px;
          margin-top: 8px;
        }

        .cab-submit {
          width: 100%;
          margin-top: 25px;
          padding: 14px;
          background: #f59e0b;
          color: #102b4e;
          font-size: 17px;
          font-weight: bold;
          border: none;
          border-radius: 7px;
          cursor: pointer;
        }

        .cab-message {
          color: #dc2626;
          text-align: center;
          margin-top: 15px;
        }

        .cab-ticket {
          margin-top: 25px;
          padding: 25px;
          border: 2px dashed #102b4e;
          border-radius: 12px;
          background: #f8fafc;
        }

        .cab-ticket h2,
        .cab-ticket h3 {
          text-align: center;
          color: #102b4e;
        }

        .cab-ticket p {
          padding: 7px 0;
          overflow-wrap: anywhere;
        }

        .cab-ticket button {
          width: 100%;
          padding: 12px;
          margin-top: 15px;
          background: #102b4e;
          color: white;
          border: none;
          border-radius: 7px;
          cursor: pointer;
        }

        @media print {
          .cab-navbar,
          .cab-container form,
          .cab-container > h1,
          .cab-description,
          .cab-container > .cab-message,
          .cab-ticket button {
            display: none !important;
          }

          .cab-page {
            background: white;
            padding: 0;
          }

          .cab-container {
            box-shadow: none;
          }
        }
      `}</style>

      <nav className="cab-navbar">
        <h2>Ride<span>Now</span></h2>
        <button onClick={() => navigate('/')}>Home</button>
      </nav>

      <div className="cab-container">

        <h1>Book Your Cab</h1>

        <p className="cab-description">
          Enter your details to book your journey.
        </p>

        <form onSubmit={handleSubmit}>

          <h3>Customer Details</h3>

          <label>Full Name</label>
          <input
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Mobile Number</label>
          <input
            name="customerMobile"
            type="tel"
            value={form.customerMobile}
            onChange={handleChange}
            placeholder="Enter 10-digit mobile number"
            pattern="[6-9][0-9]{9}"
            maxLength="10"
            required
          />

          <label>Email Address</label>
          <input
            name="customerEmail"
            type="email"
            value={form.customerEmail}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <h3>Journey Details</h3>

          <label>Pickup Location</label>
          <input
            name="pickup"
            value={form.pickup}
            onChange={handleChange}
            placeholder="Enter pickup location"
            required
          />

          <label>Drop Location</label>
          <input
            name="drop"
            value={form.drop}
            onChange={handleChange}
            placeholder="Enter destination"
            required
          />

          <label>Travel Date</label>
          <input
            name="date"
            type="date"
            min={today}
            value={form.date}
            onChange={handleChange}
            required
          />

          <label>Travel Time</label>
          <input
            name="time"
            type="time"
            value={form.time}
            onChange={handleChange}
            required
          />

          <label>Select Ride Type</label>
          <select
            name="rideType"
            value={form.rideType}
            onChange={handleChange}
            required
          >
            <option value="">Choose Your Ride</option>
            <option value="Mini">Mini</option>
            <option value="Sedan">Sedan</option>
            <option value="SUV">SUV</option>
            <option value="Luxury">Luxury</option>
          </select>

          {form.rideType && (
            <div className="cab-fare">
              Total Fare: ₹{fares[form.rideType]}
            </div>
          )}

          <h3>Payment Details</h3>

          <label>Select Payment Method</label>
          <select
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
            required
          >
            <option value="">Choose Payment Method</option>
            <option value="Demo UPI">Demo UPI</option>
            <option value="Demo Card">Demo Card</option>
            <option value="Cash">Cash</option>
          </select>

          <p className="cab-note">
            This is a demonstration payment feature.
            No real money will be transferred.
          </p>

          <button type="submit" className="cab-submit">
            Confirm Cab Booking
          </button>

        </form>

        {message && (
          <p className="cab-message">{message}</p>
        )}

        {booking && (
          <div className="cab-ticket">

            <h2>RideNow Cab Ticket</h2>
            <h3>Booking Confirmed!</h3>

            <p><strong>Booking ID:</strong> {booking.id}</p>
            <p><strong>Name:</strong> {booking.customerName}</p>
            <p><strong>Mobile:</strong> {booking.customerMobile}</p>
            <p><strong>Email:</strong> {booking.customerEmail}</p>
            <p><strong>Pickup:</strong> {booking.pickup}</p>
            <p><strong>Drop:</strong> {booking.drop}</p>
            <p><strong>Date:</strong> {booking.date}</p>
            <p><strong>Time:</strong> {booking.time}</p>
            <p><strong>Ride Type:</strong> {booking.rideType}</p>
            <p><strong>Total Fare:</strong> ₹{booking.fare}</p>
            <p><strong>Booking Status:</strong> {booking.status}</p>

            <h3>Payment Information</h3>

            <p><strong>Payment Method:</strong> {booking.paymentMethod}</p>
            <p><strong>Payment Status:</strong> {booking.paymentStatus}</p>
            <p><strong>Transaction ID:</strong> {booking.transactionId}</p>

            <p className="cab-note">
              Demo payment only. No real money has been transferred.
            </p>

            <button onClick={() => window.print()}>
              Print Ticket
            </button>

            <button onClick={() => navigate('/')}>
              Back to Home
            </button>

          </div>
        )}

      </div>
    </div>
  )
}

export default CabBooking
import { useLocation, useNavigate } from 'react-router-dom'

function Ticket() {
  const location = useLocation()
  const navigate = useNavigate()

  const booking = location.state?.booking

  if (!booking) {
    return (
      <div className="ticket-empty">
        <h2>Ticket Details Not Found</h2>
        <button onClick={() => navigate('/history')}>
          View My Bookings
        </button>
      </div>
    )
  }

  const seats = Array.isArray(booking.seats)
    ? booking.seats.join(', ')
    : booking.seats || 'N/A'

  const bookingId = booking._id || booking.bookingId || 'N/A'

  return (
    <div className="ticket-page">
      <style>{`
        * { box-sizing: border-box; }

        .ticket-page {
          min-height: 100vh;
          background: #edf2f7;
          padding: 40px 15px;
          font-family: Arial, sans-serif;
        }

        .ticket-card {
          max-width: 760px;
          margin: auto;
          background: white;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 10px 35px rgba(0,0,0,0.12);
        }

        .ticket-header {
          background: #102b4e;
          color: white;
          text-align: center;
          padding: 30px 20px;
        }

        .ticket-header h1 {
          font-size: 34px;
          margin: 0;
        }

        .ticket-header p { color: #dbeafe; }

        .confirmed-badge {
          display: inline-block;
          background: #d1fae5;
          color: #047857;
          padding: 10px 22px;
          border-radius: 30px;
          font-weight: bold;
        }

        .ticket-content { padding: 30px; }

        .ticket-title {
          text-align: center;
          color: #102b4e;
          margin-bottom: 25px;
        }

        .route-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f1f5f9;
          padding: 25px;
          border-radius: 12px;
          margin-bottom: 30px;
          gap: 10px;
        }

        .route-box small,
        .detail-item small {
          display: block;
          color: #64748b;
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 9px;
        }

        .route-box h2 {
          color: #102b4e;
          margin: 0;
          font-size: 21px;
          overflow-wrap: anywhere;
        }

        .route-arrow {
          color: #f59e0b;
          font-size: 30px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .detail-item {
          background: #f8fafc;
          padding: 16px;
          border-radius: 9px;
          border-left: 4px solid #f59e0b;
          min-width: 0;
        }

        .detail-item strong {
          display: block;
          color: #102b4e;
          font-size: 15px;
          overflow-wrap: anywhere;
        }

        .fare-box {
          background: #102b4e;
          color: white;
          padding: 22px;
          border-radius: 12px;
          margin-top: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .fare-box h2 {
          margin: 0;
          color: #ffd43b;
          font-size: 28px;
        }

        .payment-section {
          margin-top: 25px;
          padding: 22px;
          background: #f1f5f9;
          border-radius: 12px;
        }

        .payment-section h2 { color: #102b4e; }

        .payment-item {
          margin: 14px 0;
          color: #334155;
          overflow-wrap: anywhere;
        }

        .payment-item strong { color: #102b4e; }

        .payment-note {
          color: #64748b;
          font-size: 13px;
          line-height: 1.5;
        }

        .ticket-footer {
          text-align: center;
          color: #64748b;
          line-height: 1.7;
          margin-top: 25px;
        }

        .ticket-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          padding: 20px;
          border-top: 1px dashed #cbd5e1;
        }

        .ticket-actions button,
        .ticket-empty button {
          background: #f59e0b;
          color: #102b4e;
          border: none;
          padding: 12px 22px;
          border-radius: 7px;
          font-size: 15px;
          font-weight: bold;
          cursor: pointer;
        }

        .ticket-actions .secondary-btn {
          background: #102b4e;
          color: white;
        }

        .ticket-empty {
          text-align: center;
          padding: 70px 20px;
        }

        @media (max-width: 550px) {
          .details-grid { grid-template-columns: 1fr; }
          .route-box { padding: 18px 12px; }
          .route-box h2 { font-size: 17px; }
          .ticket-content { padding: 20px; }
        }

        @media print {
          .ticket-page { background: white; padding: 0; }
          .ticket-card { box-shadow: none; border: 1px solid #ccc; }
          .ticket-actions { display: none; }
        }
      `}</style>

      <div className="ticket-card">
        <div className="ticket-header">
          <h1>
            Ride<span style={{ color: '#ffd43b' }}>Now</span>
          </h1>
          <p>Your Journey, Our Priority</p>
          <div className="confirmed-badge">
            ✓ BOOKING CONFIRMED
          </div>
        </div>

        <div className="ticket-content">
          <h2 className="ticket-title">Bus E-Ticket</h2>

          <div className="route-box">
            <div>
              <small>FROM</small>
              <h2>{booking.source || 'N/A'}</h2>
            </div>

            <div className="route-arrow">➜</div>

            <div>
              <small>TO</small>
              <h2>{booking.destination || 'N/A'}</h2>
            </div>
          </div>

          <div className="details-grid">
            <div className="detail-item">
              <small>BOOKING ID</small>
              <strong>{bookingId}</strong>
            </div>

            <div className="detail-item">
              <small>BUS NAME</small>
              <strong>{booking.busName || 'N/A'}</strong>
            </div>

            <div className="detail-item">
              <small>TRAVEL DATE</small>
              <strong>{String(booking.travelDate || '').slice(0, 10)}</strong>
            </div>

            <div className="detail-item">
              <small>PASSENGER NAME</small>
              <strong>{booking.customerName || 'N/A'}</strong>
            </div>

            <div className="detail-item">
              <small>MOBILE NUMBER</small>
              <strong>{booking.customerMobile || 'N/A'}</strong>
            </div>

            <div className="detail-item">
              <small>EMAIL ADDRESS</small>
              <strong>{booking.customerEmail || 'N/A'}</strong>
            </div>

            <div className="detail-item">
              <small>NUMBER OF PASSENGERS</small>
              <strong>{booking.passengers || 'N/A'}</strong>
            </div>

            <div className="detail-item">
              <small>SEAT NUMBERS</small>
              <strong>{seats}</strong>
            </div>
          </div>

          <div className="fare-box">
            <span>Total Ticket Fare</span>
            <h2>₹{booking.ticketPrice || 0}</h2>
          </div>

          <div className="payment-section">
            <h2>Payment Details</h2>

            <p className="payment-item">
              <strong>Payment Method: </strong>
              {booking.paymentMethod || 'Not Available'}
            </p>

            <p className="payment-item">
              <strong>Payment Status: </strong>
              {booking.paymentStatus || 'Not Available'}
            </p>

            <p className="payment-item">
              <strong>Transaction ID: </strong>
              {booking.transactionId || 'Not Available'}
            </p>

            <p className="payment-note">
              This is a demonstration payment feature. No real money
              has been transferred.
            </p>
          </div>

          <div className="ticket-footer">
            <p>Thank you for choosing RideNow!</p>
            <p>Please keep this ticket for your journey.</p>
          </div>
        </div>

        <div className="ticket-actions">
          <button onClick={() => window.print()}>
            Print Ticket
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate('/history')}
          >
            My Bookings
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate('/')}
          >
            Home
          </button>
        </div>
      </div>
    </div>
  )
}

export default Ticket

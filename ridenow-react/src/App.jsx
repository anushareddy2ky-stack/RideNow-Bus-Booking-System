import { useEffect, useState } from 'react'
import { Link, Routes, Route, useNavigate } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import BusSearch from './pages/BusSearch'
import SeatBooking from './pages/SeatBooking'
import BookingHistory from './pages/BookingHistory'
import Ticket from './pages/Ticket'
import CabBooking from './pages/CabBooking'

import './App.css'

function Home({ user, onLogout }) {
  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">Ride<span>Now</span></h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/history">My Bookings</Link>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-buttons">
          {user ? (
            <>
              <span>Welcome, {user.name || 'User'}</span>
              <button className="login-btn" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">
                <button className="login-btn">Login</button>
              </Link>
              <Link to="/register">
                <button className="register-btn">Register</button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero-section" id="about">
        <div className="hero-content">
          <h1>
            Travel Anywhere,<br />
            <span>Anytime with RideNow</span>
          </h1>

          <p>
            Book bus tickets or reserve a cab easily.
            Enjoy a simple and comfortable journey.
          </p>

          <Link to={user ? '/buses' : '/login'}>
            <button className="explore-btn">Explore Buses</button>
          </Link>
        </div>
      </section>

      <section className="search-section">
        <h2>Find Your Journey</h2>

        <div className="search-box">
          <Link to={user ? '/buses' : '/login'}>
            <button>Book a Bus</button>
          </Link>

          <Link to={user ? '/cab-booking' : '/login'}>
            <button>Book a Cab</button>
          </Link>
        </div>
      </section>

      <section className="services" id="services">
        <h2>Our Services</h2>

        <div className="service-cards">
          <div className="card">
            <h3>🚌 Bus Booking</h3>
            <p>Search buses, select your favourite seats and book tickets.</p>
            <Link to={user ? '/buses' : '/login'}>
              <button>Book Bus</button>
            </Link>
          </div>

          <div className="card">
            <h3>🚕 Cab Booking</h3>
            <p>Choose your ride type and book your cab easily.</p>
            <Link to={user ? '/cab-booking' : '/login'}>
              <button>Book Cab</button>
            </Link>
          </div>

          <div className="card">
            <h3>📋 Booking History</h3>
            <p>View your previous bus bookings whenever you need.</p>
            <Link to={user ? '/history' : '/login'}>
              <button>My Bookings</button>
            </Link>
          </div>
        </div>
      </section>

      <footer id="contact">
        <h2>RideNow</h2>
        <p>Your Journey, Our Priority.</p>
        <p>© 2026 RideNow. All Rights Reserved.</p>
      </footer>
    </div>
  )
}

function App() {
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem('user') || 'null')
  })

  const navigate = useNavigate()

  useEffect(() => {
    const updateUser = () => {
      setUser(JSON.parse(localStorage.getItem('user') || 'null'))
    }

    window.addEventListener('authChanged', updateUser)

    return () => window.removeEventListener('authChanged', updateUser)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
    alert('Logged out successfully!')
    navigate('/')
  }

  return (
    <Routes>
      <Route path="/" element={<Home user={user} onLogout={handleLogout} />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/buses" element={<BusSearch />} />
      <Route path="/seat-booking" element={<SeatBooking />} />
      <Route path="/history" element={<BookingHistory />} />
      <Route path="/ticket" element={<Ticket />} />
      <Route path="/cab-booking" element={<CabBooking />} />
    </Routes>
  )
}

export default App
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './BusSearch.css'

function BusSearch() {
  const navigate = useNavigate()

  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [buses, setBuses] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async (event) => {
    event.preventDefault()

    if (!source.trim() || !destination.trim() || !travelDate) {
      setMessage('Please enter all details.')
      return
    }

    if (source.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setMessage('Source and destination cannot be the same.')
      return
    }

    setLoading(true)
    setMessage('')
    setBuses([])

    try {
      const params = new URLSearchParams({
        source: source.trim(),
        destination: destination.trim()
      })

      const response = await fetch(
        `http://localhost:5000/api/buses/search?${params.toString()}`
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Unable to search buses.')
        return
      }

      if (!Array.isArray(data) || data.length === 0) {
        setMessage('No buses found.')
      } else {
        setBuses(data)
      }
    } catch {
      setMessage('Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectBus = (bus) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!user) {
      alert('Please log in before booking.')
      navigate('/login')
      return
    }

    navigate('/seat-booking', {
      state: {
        bus,
        travelDate
      }
    })
  }

  return (
    <div className="bus-search-page">
      <nav className="bus-navbar">
        <h2>Ride<span>Now</span></h2>
        <button onClick={() => navigate('/')}>Home</button>
      </nav>

      <div className="bus-search-container">
        <h1>Find Your Bus</h1>
        <p>Search buses and plan your journey.</p>

        <form className="bus-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Enter source"
            value={source}
            onChange={e => setSource(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Enter destination"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            required
          />

          <input
            type="date"
            value={travelDate}
            min={new Date().toLocaleDateString('en-CA')}
            onChange={e => setTravelDate(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search Buses'}
          </button>
        </form>

        {message && <p className="bus-message">{message}</p>}

        <div className="bus-results">
          {buses.map((bus, index) => (
            <div className="bus-card" key={bus.id || bus._id || index}>
              <h3>{bus.name}</h3>
              <p><strong>From:</strong> {bus.source}</p>
              <p><strong>To:</strong> {bus.destination}</p>
              <p><strong>Bus Type:</strong> {bus.type}</p>
              <h3 className="bus-price">₹{bus.price}</h3>

              <button onClick={() => handleSelectBus(bus)}>
                Select Bus
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default BusSearch
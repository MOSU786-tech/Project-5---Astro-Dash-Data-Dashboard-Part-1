import { useEffect, useMemo, useState } from 'react'
import './App.css'

const WEATHERBIT_API_KEY = import.meta.env.VITE_WEATHERBIT_API_KEY
const CITY_OPTIONS = [
  { label: 'New York, USA', query: 'New York,US' },
  { label: 'Seattle, USA', query: 'Seattle,US' },
  { label: 'Los Angeles, USA', query: 'Los Angeles,US' },
  { label: 'Chicago, USA', query: 'Chicago,US' },
]

const TEMP_FILTERS = ['all', 'cold', 'mild', 'warm']

function getTemperatureBand(maxTemp) {
  if (maxTemp < 50) {
    return { name: 'Cold', group: 'cold', emoji: '🥶' }
  }
  if (maxTemp < 65) {
    return { name: 'Mild', group: 'mild', emoji: '🙂' }
  }
  return { name: 'Warm', group: 'warm', emoji: '☀️' }
}

function formatShortDate(dateInput) {
  return new Date(`${dateInput}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function toMinutes(timeText) {
  const [hours, minutes] = timeText.split(':').map(Number)
  return hours * 60 + minutes
}

function formatMinutes(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440
  const hours = String(Math.floor(normalized / 60)).padStart(2, '0')
  const minutes = String(normalized % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

function getDaylightHours(sunriseTime, sunsetTime) {
  const durationMinutes = toMinutes(sunsetTime) - toMinutes(sunriseTime)
  return durationMinutes / 60
}

function unixToTime(unixValue) {
  if (!Number.isFinite(unixValue)) {
    return '--:--'
  }

  return new Date(unixValue * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

function App() {
  const [forecastRows, setForecastRows] = useState([])
  const [selectedCity, setSelectedCity] = useState(CITY_OPTIONS[0].query)
  const [searchTerm, setSearchTerm] = useState('')
  const [tempFilter, setTempFilter] = useState('all')
  const [minHigh, setMinHigh] = useState('')
  const [maxHigh, setMaxHigh] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function fetchForecastData() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        if (!WEATHERBIT_API_KEY) {
          throw new Error('Missing Weatherbit API key. Add VITE_WEATHERBIT_API_KEY to .env.local')
        }

        const encodedCity = encodeURIComponent(selectedCity)
        const weatherbitUrl = `https://api.weatherbit.io/v2.0/forecast/daily?city=${encodedCity}&days=16&units=I&key=${WEATHERBIT_API_KEY}`
        const response = await fetch(weatherbitUrl)

        if (!response.ok) {
          throw new Error('Could not fetch forecast data from Weatherbit.')
        }

        const data = await response.json()
        if (!Array.isArray(data.data)) {
          throw new Error('Weatherbit response was not in the expected format.')
        }

        const rows = data.data.map((item, index) => {
          const bandInfo = getTemperatureBand(item.max_temp)
          const sunrise = item.sunrise ?? unixToTime(item.sunrise_ts)
          const sunset = item.sunset ?? unixToTime(item.sunset_ts)

          return {
            id: `${item.valid_date}-${index}`,
            date: item.valid_date,
            maxTemp: item.max_temp,
            minTemp: item.min_temp,
            sunrise,
            sunset,
            daylightHours: getDaylightHours(sunrise, sunset),
            bandName: bandInfo.name,
            bandGroup: bandInfo.group,
            bandEmoji: bandInfo.emoji,
          }
        })

        setForecastRows(rows)
      } catch (error) {
        setErrorMessage(error.message)
        setForecastRows([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchForecastData()
  }, [selectedCity])

  const activeCityLabel =
    CITY_OPTIONS.find((city) => city.query === selectedCity)?.label ?? 'Unknown City'

  const displayedRows = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase().trim()
    const parsedMinHigh = minHigh === '' ? null : Number(minHigh)
    const parsedMaxHigh = maxHigh === '' ? null : Number(maxHigh)

    return forecastRows.filter((row) => {
      const matchesSearch =
        row.date.includes(normalizedSearch) ||
        row.bandName.toLowerCase().includes(normalizedSearch)

      const matchesTemp =
        tempFilter === 'all' ||
        row.bandGroup === tempFilter ||
        row.bandName.toLowerCase().includes(tempFilter)

      const matchesMinHigh =
        parsedMinHigh === null || Number.isNaN(parsedMinHigh)
          ? true
          : row.maxTemp >= parsedMinHigh

      const matchesMaxHigh =
        parsedMaxHigh === null || Number.isNaN(parsedMaxHigh)
          ? true
          : row.maxTemp <= parsedMaxHigh

      return matchesSearch && matchesTemp && matchesMinHigh && matchesMaxHigh
    })
  }, [forecastRows, searchTerm, tempFilter, minHigh, maxHigh])

  const stats = useMemo(() => {
    if (displayedRows.length === 0) {
      return {
        totalDays: 0,
        averageHigh: '--',
        earliestSunrise: '--:--',
        warmDays: 0,
      }
    }

    const highSum = displayedRows.reduce((sum, row) => sum + row.maxTemp, 0)
    const avgHigh = (highSum / displayedRows.length).toFixed(1)

    const earliestSunriseMinutes = Math.min(
      ...displayedRows.map((row) => toMinutes(row.sunrise)),
    )

    const warmCount = displayedRows.filter(
      (row) => row.bandGroup === 'warm',
    ).length

    return {
      totalDays: displayedRows.length,
      averageHigh: `${avgHigh} F`,
      earliestSunrise: formatMinutes(earliestSunriseMinutes),
      warmDays: warmCount,
    }
  }, [displayedRows])

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>AstroDash</h1>
        <nav>
          <a href="#">Dashboard</a>
          <a href="#">Search</a>
          <a href="#">About</a>
        </nav>
      </aside>

      <main className="main-content">
        <section className="stat-grid">
          <article className="stat-card">
            <p className="stat-label">City</p>
            <h2>{activeCityLabel.split(',')[0]}</h2>
            <p>{activeCityLabel}</p>
          </article>

          <article className="stat-card">
            <p className="stat-label">Average High</p>
            <h2>{stats.averageHigh}</h2>
            <p>Across filtered days</p>
          </article>

          <article className="stat-card">
            <p className="stat-label">Earliest Sunrise</p>
            <h2>{stats.earliestSunrise}</h2>
            <p>Filtered results</p>
          </article>

          <article className="stat-card">
            <p className="stat-label">Warm Days</p>
            <h2>{stats.warmDays}</h2>
            <p>Current filter set</p>
          </article>
        </section>

        <section className="table-panel">
          <header className="controls">
            <input
              type="text"
              placeholder="Search by date or temperature band..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <label htmlFor="cityFilter">City:</label>
            <select
              id="cityFilter"
              value={selectedCity}
              onChange={(event) => setSelectedCity(event.target.value)}
            >
              {CITY_OPTIONS.map((city) => (
                <option key={city.query} value={city.query}>
                  {city.label}
                </option>
              ))}
            </select>

            <label htmlFor="tempFilter">Temperature:</label>
            <select
              id="tempFilter"
              value={tempFilter}
              onChange={(event) => setTempFilter(event.target.value)}
            >
              {TEMP_FILTERS.map((filterName) => (
                <option key={filterName} value={filterName}>
                  {filterName[0].toUpperCase() + filterName.slice(1)}
                </option>
              ))}
            </select>

            <label htmlFor="minHigh">Min high (F):</label>
            <input
              id="minHigh"
              type="number"
              inputMode="decimal"
              placeholder="e.g. 45"
              value={minHigh}
              onChange={(event) => setMinHigh(event.target.value)}
            />

            <label htmlFor="maxHigh">Max high (F):</label>
            <input
              id="maxHigh"
              type="number"
              inputMode="decimal"
              placeholder="e.g. 72"
              value={maxHigh}
              onChange={(event) => setMaxHigh(event.target.value)}
            />
          </header>

          {isLoading ? <p className="status">Loading dashboard data...</p> : null}
          {errorMessage ? <p className="status error">{errorMessage}</p> : null}

          {!isLoading && !errorMessage ? (
            <>
              <p className="results-count">{stats.totalDays} day(s) shown</p>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>High / Low</th>
                    <th>Sunrise</th>
                    <th>Sunset</th>
                    <th>Band</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedRows.map((row) => (
                    <tr key={row.id}>
                      <td>{formatShortDate(row.date)}</td>
                      <td>
                        {row.maxTemp.toFixed(1)} F / {row.minTemp.toFixed(1)} F
                      </td>
                      <td>{row.sunrise}</td>
                      <td>{row.sunset}</td>
                      <td>
                        <span className="phase-pill">
                          {row.bandEmoji} {row.bandName}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {displayedRows.length === 0 ? (
                <p className="status">No matching records for this search/filter.</p>
              ) : null}
            </>
          ) : null}
        </section>
      </main>
    </div>
  )
}

export default App

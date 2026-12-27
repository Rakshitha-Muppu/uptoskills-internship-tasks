
import { useState } from 'react';
import axios from 'axios';
import './App.css';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

function App() {

  // Store search input
  const [city, setCity] = useState('');

  // Store cities returned by Geocoding API
  const [results, setResults] = useState([]);

  // Store selected city
  const [selectedCity, setSelectedCity] = useState(null);

  // Store current weather information
  const [currentWeather, setCurrentWeather] = useState(null);

  // Loading states
  const [searchLoading, setSearchLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Store error messages
  const [error, setError] = useState('');

  // Historical weather states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [historicalWeather, setHistoricalWeather] = useState([]);


  // 1. Search for a city
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError('Please enter a city name.');
      return;
    }

    try {
      setSearchLoading(true);
      setError('');
      setResults([]);
      setSelectedCity(null);
      setCurrentWeather(null);
      setHistoricalWeather([]);

      const response = await axios.get(
        'http://localhost:5000/api/weather/search',
        {
          params: {
            city: city.trim()
          }
        }
      );

      if (response.data.results && response.data.results.length > 0) {
        setResults(response.data.results);
      } else {
        setError('No cities found. Please try another city.');
      }

    } catch (err) {
      setError('Unable to search for the city. Please try again.');
    } finally {
      setSearchLoading(false);
    }
  };


  // 2. Select a city and fetch its current weather
  const handleCitySelect = async (cityData) => {

    setSelectedCity(cityData);
    setResults([]);
    setError('');
    setCurrentWeather(null);
    setHistoricalWeather([]);

    try {
      setWeatherLoading(true);

      const response = await axios.get(
        'http://localhost:5000/api/weather/current',
        {
          params: {
            latitude: cityData.latitude,
            longitude: cityData.longitude
          }
        }
      );

      setCurrentWeather(response.data.current);

    } catch (err) {
      setError('Unable to fetch current weather. Please try again.');
    } finally {
      setWeatherLoading(false);
    }
  };


  // 3. Fetch historical weather
  const handleHistoricalSearch = async (e) => {
    e.preventDefault();

    if (!selectedCity) {
      setError('Please select a city first.');
      return;
    }

    if (!startDate || !endDate) {
      setError('Please select both start and end dates.');
      return;
    }

    if (startDate > endDate) {
      setError('Start date cannot be after end date.');
      return;
    }

    try {
      setHistoryLoading(true);
      setError('');
      setHistoricalWeather([]);

      const response = await axios.get(
        'http://localhost:5000/api/weather/historical',
        {
          params: {
            latitude: selectedCity.latitude,
            longitude: selectedCity.longitude,
            startDate,
            endDate
          }
        }
      );

      const daily = response.data.daily;

      const formattedData = daily.time.map((date, index) => ({
        date,
        maxTemperature: daily.temperature_2m_max[index],
        minTemperature: daily.temperature_2m_min[index],
        precipitation: daily.precipitation_sum[index],
        windSpeed: daily.wind_speed_10m_max[index]
      }));

      setHistoricalWeather(formattedData);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to fetch historical weather.'
      );
    } finally {
      setHistoryLoading(false);
    }
  };


  // 4. Download historical weather as CSV
  const handleDownloadCSV = () => {

    if (historicalWeather.length === 0) {
      return;
    }

    const headers = [
      'Date',
      'Maximum Temperature (°C)',
      'Minimum Temperature (°C)',
      'Precipitation (mm)',
      'Maximum Wind Speed (km/h)'
    ];

    const rows = historicalWeather.map((day) => [
      day.date,
      day.maxTemperature,
      day.minTemperature,
      day.precipitation,
      day.windSpeed
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'historical-weather.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };


  // 5. Main UI
  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div className="logo">
          Weatherly<span>.</span>
        </div>

        <p>Weather Monitoring Dashboard</p>
      </header>


      <main className="dashboard">

        {/* City Search */}
        <section className="search-section">

          <div className="search-heading">
            <span className="section-label">EXPLORE WEATHER</span>
            <h1>Find weather anywhere.</h1>
            <p>Search for a city to discover its weather conditions.</p>
          </div>

          <form className="search-form" onSubmit={handleSearch}>

            <div className="input-wrapper">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Enter city name..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <button type="submit" disabled={searchLoading}>
              {searchLoading ? 'Searching...' : 'Search City'}
            </button>

          </form>


          {/* Error Message */}
          {error && (
            <p className="error-message">{error}</p>
          )}


          {/* City Search Results */}
          {results.length > 0 && (
            <div className="search-results">

              <h3>Select your location</h3>

              {results.map((item) => (
                <button
                  className="city-result"
                  key={item.id}
                  type="button"
                  onClick={() => handleCitySelect(item)}
                >

                  <div>
                    <strong>{item.name}</strong>

                    <small>
                      {[item.admin1, item.country]
                        .filter(Boolean)
                        .join(', ')}
                    </small>
                  </div>

                  <span>→</span>

                </button>
              ))}

            </div>
          )}

        </section>


        {/* Current Weather Section */}
        <section className="weather-section">

          <div className="section-header">
            <div>
              <span className="section-label">CURRENT CONDITIONS</span>

              <h2>
                {selectedCity
                  ? `${selectedCity.name}, ${selectedCity.country}`
                  : 'Weather Overview'}
              </h2>

              <p>
                {selectedCity
                  ? 'Here is the latest weather information for your selected location.'
                  : 'Your selected city weather information will appear here.'}
              </p>
            </div>

            {selectedCity && (
              <div className="location-badge">
                <span>📍</span> Selected Location
              </div>
            )}
          </div>


          {/* Weather Loading */}
          {weatherLoading && (
            <div className="status-message">
              Fetching current weather...
            </div>
          )}


          {/* Weather Cards */}
          <div className="weather-grid">

            <div className="weather-card temperature-card">
              <div className="card-icon">🌡️</div>
              <p>Temperature</p>

              <h3>
                {currentWeather?.temperature_2m ?? '--'}
                <span> °C</span>
              </h3>

              <small>Current temperature</small>
            </div>


            <div className="weather-card">
              <div className="card-icon">💧</div>
              <p>Humidity</p>

              <h3>
                {currentWeather?.relative_humidity_2m ?? '--'}
                <span> %</span>
              </h3>

              <small>Relative humidity</small>
            </div>


            <div className="weather-card">
              <div className="card-icon">🌬️</div>
              <p>Wind Speed</p>

              <h3>
                {currentWeather?.wind_speed_10m ?? '--'}
                <span> km/h</span>
              </h3>

              <small>Current wind speed</small>
            </div>


            <div className="weather-card">
              <div className="card-icon">🌧️</div>
              <p>Precipitation</p>

              <h3>
                {currentWeather?.precipitation ?? '--'}
                <span> mm</span>
              </h3>

              <small>Current precipitation</small>
            </div>

          </div>

        </section>


        {/* Historical Weather Section */}
        <section className="history-section">

          <div className="history-heading">
            <span className="section-label">WEATHER HISTORY</span>
            <h2>Historical Weather</h2>
            <p>Explore past weather conditions and temperature trends.</p>
          </div>


          {/* Historical Date Form */}
          <form className="date-form" onSubmit={handleHistoricalSearch}>

            <div className="date-field">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="date-field">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={historyLoading || !selectedCity}
            >
              {historyLoading ? 'Loading...' : 'Get Historical Data'}
            </button>

          </form>


          {!selectedCity && (
            <p className="history-hint">
              Please search and select a city to explore historical weather.
            </p>
          )}

          {historyLoading && (
            <p className="history-hint">
              Fetching historical weather data...
            </p>
          )}


          {/* Historical Weather Chart */}
          {historicalWeather.length > 0 && (
            <div className="chart-container">

              <h3>Temperature Trends</h3>
              <p>Daily maximum and minimum temperatures (°C)</p>

              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={historicalWeather}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="date" />
                  <YAxis unit="°C" />

                  <Tooltip />
                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="maxTemperature"
                    name="Maximum Temperature"
                    stroke="#ef6c57"
                    strokeWidth={3}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="minTemperature"
                    name="Minimum Temperature"
                    stroke="#2196ed"
                    strokeWidth={3}
                    activeDot={{ r: 6 }}
                  />

                </LineChart>
              </ResponsiveContainer>

            </div>
          )}


          {/* Historical Weather Table */}
          {historicalWeather.length > 0 && (
            <div className="history-table-section">

              <div className="table-heading">
                <div>
                  <h3>Historical Weather Records</h3>
                  <p>Detailed daily weather information</p>
                </div>

                <button
                  type="button"
                  className="download-btn"
                  onClick={handleDownloadCSV}
                >
                  ↓ Download CSV
                </button>
              </div>


              <div className="table-wrapper">
                <table className="weather-table">

                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Max Temp (°C)</th>
                      <th>Min Temp (°C)</th>
                      <th>Precipitation (mm)</th>
                      <th>Wind Speed (km/h)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {historicalWeather.map((day) => (
                      <tr key={day.date}>
                        <td>{day.date}</td>
                        <td>{day.maxTemperature}</td>
                        <td>{day.minTemperature}</td>
                        <td>{day.precipitation}</td>
                        <td>{day.windSpeed}</td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

            </div>
          )}

        </section>

      </main>


      {/* Footer */}
      <footer className="footer">
        <p>Weatherly © 2026 | Weather data powered by Open-Meteo</p>
      </footer>

    </div>
  );
}

export default App;

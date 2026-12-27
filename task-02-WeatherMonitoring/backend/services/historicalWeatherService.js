
const axios = require("axios");
//Archive API-Fetches historical weather data for a specified date range and location.
const getHistoricalWeather = async (
    latitude,
    longitude,
    startDate,
    endDate
) => {
    const response = await axios.get(
        "https://archive-api.open-meteo.com/v1/archive",
        {
            params: {
                latitude,
                longitude,
                start_date: startDate,
                end_date: endDate,
                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "precipitation_sum",
                    "wind_speed_10m_max"
                ].join(","),
                timezone: "auto"
            }
        }
    );

    return response.data;
};

module.exports = { getHistoricalWeather };

const axios = require("axios");
//Forecast API- Fetches current weather information using latitude and longitude.
const getCurrentWeather = async (latitude, longitude) => {
    const response = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
            params: {
                latitude,
                longitude,
                current: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "precipitation",
                    "weather_code",
                    "wind_speed_10m"
                ].join(","),
                timezone: "auto"
            }
        }
    );

    return response.data;
};

module.exports = { getCurrentWeather };

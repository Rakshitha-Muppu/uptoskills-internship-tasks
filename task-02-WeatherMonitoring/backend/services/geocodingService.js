
const axios = require("axios");
//Geocoding API- Converts a city name into latitude and longitude.
const searchCity = async (city) => {
    const response = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        {
            params: {
                name: city,
                count: 5,
                language: "en",
                format: "json"
            }
        }
    );

    return response.data;
};

module.exports = { searchCity };

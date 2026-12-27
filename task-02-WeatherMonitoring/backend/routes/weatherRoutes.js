
const express = require("express");
const router = express.Router();

const { searchCity } = require("../services/geocodingService");
const { getCurrentWeather } = require("../services/weatherService");
const { getHistoricalWeather } = require("../services/historicalWeatherService");

router.get("/search", async (req, res) => {
    try {
        const { city } = req.query;

        if (!city) {
            return res.status(400).json({
                message: "City name is required"
            });
        }
       //Fetches city coordinates i.e calling imported function
        const data = await searchCity(city);

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch city information",
            error: error.message
        });
    }
});

router.get("/current", async (req, res) => {
    try {
        const { latitude, longitude } = req.query;

        if (!latitude || !longitude) {
            return res.status(400).json({
                message: "Latitude and longitude are required"
            });
        }
         //Fetches current weather
        const data = await getCurrentWeather(latitude, longitude);

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch weather information",
            error: error.message
        });
    }
});
router.get("/historical", async (req, res) => {
    try {
        const {
            latitude,
            longitude,
            startDate,
            endDate
        } = req.query;

        // Check required parameters
        if (!latitude || !longitude || !startDate || !endDate) {
            return res.status(400).json({
                message: "Latitude, longitude, start date and end date are required"
            });
        }

        // Validate date format
        const dateFormat = /^\d{4}-\d{2}-\d{2}$/;

        // Validate actual calendar dates
        const isValidDate = (date) => {
            const parsedDate = new Date(date);

            return !isNaN(parsedDate.getTime()) &&
                parsedDate.toISOString().slice(0, 10) === date;
        };

        if (!isValidDate(startDate) || !isValidDate(endDate)) {
            return res.status(400).json({
                message: "Invalid calendar date"
            });
        }

        if (!dateFormat.test(startDate) || !dateFormat.test(endDate)) {
            return res.status(400).json({
                message: "Dates must be in YYYY-MM-DD format"
            });
        }
        // Check whether start date is after end date
        if (new Date(startDate) > new Date(endDate)) {
            return res.status(400).json({
                message: "Start date cannot be after end date"
            });
        }
        // Fetch historical weather
        const data = await getHistoricalWeather(
            latitude,
            longitude,
            startDate,
            endDate
        );

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch historical weather information",
            error: error.message
        });
    }
});

module.exports = router;

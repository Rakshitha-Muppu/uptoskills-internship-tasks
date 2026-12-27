
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const weatherRoutes = require("./routes/weatherRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Weather Routes
app.use("/api/weather", weatherRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Weather Monitoring API is running");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

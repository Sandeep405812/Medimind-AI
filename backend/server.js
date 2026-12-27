const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db.js");
const seedDemoUsers = require("./seed.js");
const authRoutes = require("./routes/authRoutes.js");
const medicineRoutes = require("./routes/medicineRoutes.js");
const batchRoutes = require("./routes/batchRoutes.js");
const inventoryRoutes = require("./routes/inventoryRoutes.js");

// Load env variables
dotenv.config();

const app = express();

// Middleware
const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
    : "*";

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/inventory", inventoryRoutes);

// Health / Test API
app.get("/", (req, res) => {
    res.send("Server is running");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

// Server
const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
connectDB().then(async () => {
    if (
        process.env.NODE_ENV !== "production" ||
        process.env.SEED_DEMO_USERS === "true"
    ) {
        await seedDemoUsers();
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

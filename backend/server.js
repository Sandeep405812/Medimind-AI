
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db.js");
const seedDemoUsers = require("./seed.js");
const authRoutes=require("./routes/authRoutes.js");
const medicineRoutes=require("./routes/medicineRoutes.js");
const batchRoutes = require("./routes/batchRoutes");
const inventoryRoutes=require("./routes/inventoryRoutes.js");

// Load env
dotenv.config();

// Express
const app = express();

// Middleware
app.use(express.json());
app.use(cors());


app.use("/api/auth",authRoutes);
//medicine routes
app.use("/api/medicines",medicineRoutes);

// batch routes
app.use("/api/batches", batchRoutes);

//Inventory routes
app.use("/api/inventory", inventoryRoutes);



// Test API
app.get("/", (req, res) => {
    res.send("Server is running");
});


// Server
const PORT = process.env.PORT || 5000;

// MongoDB Connection
connectDB().then(async () => {
    if (process.env.NODE_ENV !== "production") {
        await seedDemoUsers();
    }
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    registerUser,
    loginUser,
    getMe,
    getAllUsers,
    updateUser
} = require("../controllers/authController");

// Public auth routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected profile route
router.get("/me", authMiddleware, getMe);

// Admin user management routes
router.get("/users", authMiddleware, roleMiddleware("admin"), getAllUsers);
router.put("/users/:id", authMiddleware, roleMiddleware("admin"), updateUser);

module.exports = router;
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createMedicine,
    getAllMedicine,
    getMedicineById,
    updateMedicine,
    deleteMedicine
} = require("../controllers/medicineController");

// Create medicine
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin", "pharmacist", "staff"),
    createMedicine
);

// Get all medicines
router.get(
    "/",
    authMiddleware,
    getAllMedicine
);

// Get medicine by id
router.get(
    "/:id",
    authMiddleware,
    getMedicineById
);

// Update medicine
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "pharmacist", "staff"),
    updateMedicine
);

// Delete medicine (admin and pharmacist only)
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "pharmacist"),
    deleteMedicine
);

module.exports = router;

const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createBatch,
    getAllBatches,
    getBatchById,
    updateBatch,
    deleteBatch
} = require("../controllers/batchController");

// Create Batch
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin", "pharmacist", "staff"),
    createBatch
);

// Get All Batches
router.get(
    "/",
    authMiddleware,
    getAllBatches
);

// Get Batch By ID
router.get(
    "/:id",
    authMiddleware,
    getBatchById
);

// Update Batch
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "pharmacist", "staff"),
    updateBatch
);

// Delete Batch (admin and pharmacist only)
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "pharmacist"),
    deleteBatch
);

module.exports = router;

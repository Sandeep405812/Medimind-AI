const express =require("express")
const router =express.Router();

const authMiddleware =require("../middleware/authMiddleware");
const roleMiddleware =require("../middleware/roleMiddleware");

const {
     stockIn,
    stockOut,
    stockAdjustment,
    getStockMovementHistory
} =require("../controllers/inventoryController");


// Stock IN
router.post("/stock-in", authMiddleware, roleMiddleware("admin", "pharmacist", "staff"), stockIn);

// Stock OUT
router.post("/stock-out", authMiddleware, roleMiddleware("admin", "pharmacist", "staff"), stockOut);

// Stock Adjustment
router.post("/adjustment", authMiddleware, roleMiddleware("admin", "pharmacist"), stockAdjustment);

// Stock History
router.get("/history", authMiddleware, roleMiddleware("admin", "pharmacist", "staff"), getStockMovementHistory);





module.exports = router;
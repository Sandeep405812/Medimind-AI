const mongoose = require("mongoose");
const Batch =require("../models/Batch");
const StockMovement =require("../models/StockMovement");


// stock in
const stockIn =async(req,res)=>{
    try{
        const {batchId,quantity,reason}  =req.body;

        // required field check krna
         if (!batchId || quantity === undefined || quantity === null) {
            return res.status(400).json({
                message: "Batch ID and quantity are required"
            });
        }

        //  Batch ID validate
        if (!mongoose.Types.ObjectId.isValid(batchId)) {
            return res.status(400).json({
                message: "Invalid Batch ID"
            });
        }

        // quantity validate krna
        if(
            typeof quantity !== "number" ||
            !Number.isFinite(quantity) ||
            quantity <=0
        ){
            return res.status(400).json({
                message:"Quantity must be a positive number"
            });
        }

        // batch find krna
        const batch =await Batch.findById(batchId);

         if (!batch || !batch.isActive) {
            return res.status(404).json({
                message: "Batch not found or inactive"
            });
        }

        // Expiry check
        if (batch.expiryDate <= new Date()) {
            return res.status(400).json({
                message: "Cannot add stock to expired batch"
            });
        }

        // previous stock
        const previousStock =batch.quantity;

        //mew stock calculate
        const newStock =previousStock +quantity;

        // Batch update
        batch.quantity =newStock;
        await batch.save();


        //Stock movement create
        const movement = await StockMovement.create({
            batch: batch._id,
            type: "IN",
            quantity,
            previousStock,
            newStock,
            reason: reason || "New stock received",
            performedBy: req.user.id
        });

         return res.status(200).json({
            success: true,
            message: "Stock added successfully",
            batch,
            movement
        });

    }catch (error) {
        console.error("Stock IN Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



//stock out
const stockOut = async (req, res) => {
    try {
        // Step 1: Request se data lena
        const { batchId, quantity, reason } = req.body;

        // Step 2: Required fields check
        if (!batchId || quantity === undefined || quantity === null) {
            return res.status(400).json({
                message: "Batch ID and quantity are required"
            });
        }

        // Step 3: Batch ID validate
        if (!mongoose.Types.ObjectId.isValid(batchId)) {
            return res.status(400).json({
                message: "Invalid Batch ID"
            });
        }

        // Step 4: Quantity validate
        if (
            typeof quantity !== "number" ||
            !Number.isFinite(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                message: "Quantity must be a positive number"
            });
        }

        // Step 5: Batch find
        const batch = await Batch.findById(batchId);

        if (!batch || !batch.isActive) {
            return res.status(404).json({
                message: "Batch not found or inactive"
            });
        }

        // Step 6: Expiry check
        if (batch.expiryDate <= new Date()) {
            return res.status(400).json({
                message: "Cannot sell expired medicine"
            });
        }

        // Step 7: Available stock check
        if (quantity > batch.quantity) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        // Step 8: Previous stock
        const previousStock = batch.quantity;

        // Step 9: New stock calculate
        const newStock = previousStock - quantity;

        // Step 10: Batch update
        batch.quantity = newStock;
        await batch.save();

        // Step 11: Stock movement create
        const movement = await StockMovement.create({
            batch: batch._id,
            type: "OUT",
            quantity,
            previousStock,
            newStock,
            reason: reason || "Medicine sold",
            performedBy: req.user.id
        });

        return res.status(200).json({
            success: true,
            message: "Stock removed successfully",
            batch,
            movement
        });

    } catch (error) {
        console.error("Stock OUT Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// stock adjustmnet

const stockAdjustment = async (req, res) => {
    try {
        const { batchId, newQuantity, reason } = req.body;

        // 1. Required fields check
        if (!batchId || newQuantity === undefined || newQuantity === null) {
            return res.status(400).json({
                success: false,
                message: "Batch ID and new quantity are required"
            });
        }

        // 2. Validate Batch ID
        if (!mongoose.Types.ObjectId.isValid(batchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Batch ID"
            });
        }

        // 3. Validate new quantity
        if (
            typeof newQuantity !== "number" ||
            !Number.isFinite(newQuantity) ||
            newQuantity < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "New quantity must be a valid non-negative number"
            });
        }

        // 4. Find batch
        const batch = await Batch.findById(batchId);

        if (!batch || !batch.isActive) {
            return res.status(404).json({
                success: false,
                message: "Batch not found"
            });
        }

        // 5. Previous stock
        const previousStock = batch.quantity;

        // 6. Check whether stock actually changed
        if (previousStock === newQuantity) {
            return res.status(400).json({
                success: false,
                message: "Stock is already equal to new quantity"
            });
        }

        // 7. Calculate difference
        const difference = Math.abs(newQuantity - previousStock);

        // 8. Update batch stock
        batch.quantity = newQuantity;
        await batch.save();

        // 9. Create stock movement record
        const movement = await StockMovement.create({
            batch: batch._id,
            type: "ADJUSTMENT",
            quantity: difference,
            previousStock,
            newStock: newQuantity,
            reason: reason || "Physical stock adjustment",
            performedBy: req.user.id
        });

        // 10. Response
        return res.status(200).json({
            success: true,
            message: "Stock adjusted successfully",
            batch,
            movement
        });

    } catch (error) {
        console.error("Stock Adjustment Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};





// stock momvement history create krna

const getStockMovementHistory = async (req, res) => {
    try {
        const movements = await StockMovement.find()
            .populate({
                path: "batch",
                select: "batchNumber quantity medicine",
                populate: {
                    path: "medicine",
                    select: "name brand"
                }
            })
            .populate("performedBy", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalMovements: movements.length,
            movements
        });

    } catch (error) {
        console.error("Stock History Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    stockIn,
    stockOut,
    stockAdjustment,
    getStockMovementHistory
};



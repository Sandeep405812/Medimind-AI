const Batch = require("../models/Batch");
const Medicine = require("../models/Medicine");
const mongoose = require("mongoose");

// Create batch
const createBatch = async (req, res) => {
    try {
        const {
            medicine,
            batchNumber,
            quantity,
            purchasePrice,
            sellingPrice,
            mrp,
            manufacturingDate,
            expiryDate
        } = req.body;

        // Required field check
        if (
            !medicine ||
            !batchNumber ||
            quantity === undefined ||
            purchasePrice === undefined ||
            sellingPrice === undefined ||
            mrp === undefined ||
            !manufacturingDate ||
            !expiryDate
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Validate Medicine ID
        if (!mongoose.Types.ObjectId.isValid(medicine)) {
            return res.status(400).json({
                message: "Invalid medicine ID"
            });
        }

        // Check medicine exists and is active
        const medicineData = await Medicine.findById(medicine);

        if (!medicineData || !medicineData.isActive) {
            return res.status(404).json({
                message: "Active medicine not found"
            });
        }

        if (quantity < 0 || purchasePrice < 0 || sellingPrice < 0 || mrp < 0) {
            return res.status(400).json({
                message: "Values cannot be negative"
            });
        }

        if (sellingPrice > mrp) {
            return res.status(400).json({
                message: "Selling price cannot exceed MRP"
            });
        }

        const mfgDate = new Date(manufacturingDate);
        const expDate = new Date(expiryDate);

        if (
            isNaN(mfgDate.getTime()) ||
            isNaN(expDate.getTime()) ||
            expDate <= mfgDate
        ) {
            return res.status(400).json({
                message: "Expiry date must be after manufacturing date"
            });
        }

        const batch = await Batch.create({
            medicine,
            batchNumber: batchNumber.trim(),
            quantity,
            purchasePrice,
            sellingPrice,
            mrp,
            manufacturingDate: mfgDate,
            expiryDate: expDate
        });

        return res.status(201).json({
            message: "Batch created successfully",
            batch
        });
    } catch (error) {
        console.log("Create Batch Error:", error.message);

        return res.status(500).json({
            message: "Error creating batch",
            error: error.message
        });
    }
};

// Get all batches
const getAllBatches = async (req, res) => {
    try {
        const batches = await Batch.find({ isActive: true })
            .populate("medicine", "name brand category")
            .sort({ expiryDate: 1 });

        return res.status(200).json({
            message: "Batches fetched successfully",
            totalBatches: batches.length,
            batches
        });
    } catch (error) {
        console.log("Get Batches Error:", error.message);

        return res.status(500).json({
            message: "Error fetching batches",
            error: error.message
        });
    }
};

// Get batch by id
const getBatchById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid batch id"
            });
        }

        const batch = await Batch.findById(id)
            .populate("medicine", "name brand category");

        if (!batch || !batch.isActive) {
            return res.status(404).json({
                message: "Batch not found"
            });
        }

        return res.status(200).json({
            message: "Batch fetched successfully",
            batch
        });
    } catch (error) {
        console.log("Get Batch Error:", error.message);

        return res.status(500).json({
            message: "Error fetching batch",
            error: error.message
        });
    }
};

// Update batch
const updateBatch = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate Batch ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid batch ID"
            });
        }

        // Find existing batch
        const existingBatch = await Batch.findById(id);

        if (!existingBatch || !existingBatch.isActive) {
            return res.status(404).json({
                message: "Batch not found"
            });
        }

        // Pick only allowed fields
        const allowedFields = [
            "batchNumber",
            "quantity",
            "purchasePrice",
            "sellingPrice",
            "mrp",
            "manufacturingDate",
            "expiryDate"
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No valid field provided for update"
            });
        }

        // Validate numeric fields
        const numericFields = [
            "quantity",
            "purchasePrice",
            "sellingPrice",
            "mrp"
        ];

        for (const field of numericFields) {
            if (
                updateData[field] !== undefined &&
                (
                    typeof updateData[field] !== "number" ||
                    !Number.isFinite(updateData[field]) ||
                    updateData[field] < 0
                )
            ) {
                return res.status(400).json({
                    message: `${field} must be a valid non-negative number`
                });
            }
        }

        // Validate selling price vs MRP
        const finalSellingPrice =
            updateData.sellingPrice ?? existingBatch.sellingPrice;

        const finalMrp =
            updateData.mrp ?? existingBatch.mrp;

        if (finalSellingPrice > finalMrp) {
            return res.status(400).json({
                message: "Selling price cannot exceed MRP"
            });
        }

        // Validate dates
        const finalMfgDate = new Date(
            updateData.manufacturingDate ?? existingBatch.manufacturingDate
        );

        const finalExpDate = new Date(
            updateData.expiryDate ?? existingBatch.expiryDate
        );

        if (
            isNaN(finalMfgDate.getTime()) ||
            isNaN(finalExpDate.getTime()) ||
            finalExpDate <= finalMfgDate
        ) {
            return res.status(400).json({
                message: "Expiry date must be after manufacturing date"
            });
        }

        if (updateData.batchNumber) {
            updateData.batchNumber = updateData.batchNumber.trim();
        }

        // Update batch
        const updatedBatch = await Batch.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).populate("medicine", "name brand category");

        return res.status(200).json({
            message: "Batch updated successfully",
            batch: updatedBatch
        });
    } catch (error) {
        console.log("Update Batch Error:", error.message);

        return res.status(500).json({
            message: "Error updating batch",
            error: error.message
        });
    }
};

// Delete batch (soft delete)
const deleteBatch = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid batch ID"
            });
        }

        const batch = await Batch.findById(id);

        if (!batch || !batch.isActive) {
            return res.status(404).json({
                message: "Batch not found"
            });
        }

        batch.isActive = false;
        await batch.save();

        return res.status(200).json({
            message: "Batch deleted successfully",
            batch
        });
    } catch (error) {
        console.log("Delete Batch Error:", error.message);

        return res.status(500).json({
            message: "Error deleting batch",
            error: error.message
        });
    }
};

module.exports = {
    createBatch,
    getAllBatches,
    getBatchById,
    updateBatch,
    deleteBatch
};



    





const Medicine = require("../models/Medicine");
const mongoose = require("mongoose");

// Create medicine
const createMedicine = async (req, res) => {
    try {
        const {
            name,
            genericName,
            brand,
            category,
            manufacturer,
            description
        } = req.body;

        // Check required fields
        if (!name || !brand || !category) {
            return res.status(400).json({
                message: "Name, brand and category are required"
            });
        }

        // Create medicine
        const medicine = await Medicine.create({
            name,
            genericName,
            brand,
            category,
            manufacturer,
            description
        });

        return res.status(201).json({
            message: "Medicine created successfully",
            medicine
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error creating medicine",
            error: error.message
        });
    }
};

// Get all medicines
const getAllMedicine = async (req, res) => {
    try {
        const medicine = await Medicine.find({
            isActive: true
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Medicines fetched successfully",
            totalMedicines: medicine.length,
            medicine
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching medicines",
            error: error.message
        });
    }
};

// Get medicine by ID
const getMedicineById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid medicine id"
            });
        }

        const medicine = await Medicine.findById(id);

        if (!medicine || !medicine.isActive) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        return res.status(200).json({
            message: "Medicine fetched successfully",
            medicine
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching medicine",
            error: error.message
        });
    }
};

// Update medicine
const updateMedicine = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid medicine ID"
            });
        }

        // Pick only allowed fields
        const allowedFields = [
            "name",
            "genericName",
            "brand",
            "category",
            "manufacturer",
            "description"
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

        const updatedMedicine = await Medicine.findOneAndUpdate(
            { _id: id, isActive: true },
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        return res.status(200).json({
            message: "Medicine updated successfully",
            medicine: updatedMedicine
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error updating medicine",
            error: error.message
        });
    }
};

// Delete medicine (soft delete)
const deleteMedicine = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid medicine id"
            });
        }

        const medicine = await Medicine.findById(id);

        if (!medicine || !medicine.isActive) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        medicine.isActive = false;
        await medicine.save();

        return res.status(200).json({
            message: "Medicine deleted successfully",
            medicine
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error deleting medicine",
            error: error.message
        });
    }
};

module.exports = {
    createMedicine,
    getAllMedicine,
    getMedicineById,
    updateMedicine,
    deleteMedicine
};
const mongoose =require("mongoose");

const stockMovementSchema =new mongoose.Schema(
    {
        batch:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Batch",
            required:true
        },

        type: {
            type: String,
            enum: ["IN", "OUT", "ADJUSTMENT"],
            required: true
        },

        quantity :{
            type:Number,
            required:true,
            min:1

        },

        previousStock:{
            type: Number,
            required: true 
        },

         newStock: {
            type: Number,
            required: true
        },

        reason: {
            type: String,
            trim: true
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },

    { timestamps: true }
);

module.exports = mongoose.model(
    "StockMovement",
    stockMovementSchema
);
const mongoose =require("mongoose");


const batchSchema =new mongoose.Schema(
    {
        medicine:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Medicine",
            required:true
        },

        batchNumber: {
            type: String,
            required: true,
            trim: true
        },

        quantity :{
            type:Number,
            required:true,
            min :0
        },

        purchasePrice :{
            type :Number,
            required:true,
            min:0
        },

        sellingPrice :{
          type :Number,
            required:true,
            min:0
        },

         mrp: {
            type: Number,
            required: true,
            min: 0
        },
          manufacturingDate: {
            type: Date,
            required: true
        },

        expiryDate: {
            type: Date,
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }

    },
    {
        timestamps:true
    }
);

module.exports =mongoose.model("Batch",batchSchema);
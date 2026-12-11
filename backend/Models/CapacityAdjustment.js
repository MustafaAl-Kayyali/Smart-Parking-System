const mongoose = require("mongoose");
const { v7: uuidv7 } = require("uuid");

const CapacityAdjustmentSchema = new mongoose.Schema(
    {
        _id: {
            type: mongoose.Schema.Types.UUID,
            default: uuidv7,
        },
        facility_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "ParkingFacility",
            required: true,
        },
        admin_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "User",
            required: true,
        },
        previous_blocked: {
            type: Number,
            required: true,
        },
        new_blocked: {
            type: Number,
            required: true,
        },
        reason: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
        versionKey: false,
    }
);

module.exports = mongoose.model("CapacityAdjustment", CapacityAdjustmentSchema);

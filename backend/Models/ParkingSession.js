const mongoose = require("mongoose");
const { v7: uuidv7 } = require("uuid");

const ParkingSessionSchema = new mongoose.Schema(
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
        reservation_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "Reservation",
            default: null,
        },
        user_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "User",
            default: null,
        },
        vehicle_plate: {
            type: String,
            trim: true,
            default: null,
        },
        entry_method: {
            type: String,
            enum: ["qr_gate", "manual_staff"],
            required: true,
        },
        checked_in_by: {
            type: mongoose.Schema.Types.UUID,
            ref: "User",
            default: null,
        },
        checked_in_at: {
            type: Date,
            required: true,
            default: Date.now,
        },
        checked_out_at: {
            type: Date,
            default: null,
        },
        actual_duration_minutes: {
            type: Number,
            default: null,
        },
        status: {
            type: String,
            enum: ["active", "completed"],
            default: "active",
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

ParkingSessionSchema.index({ facility_id: 1, status: 1 });
ParkingSessionSchema.index({ vehicle_plate: 1 });

module.exports = mongoose.model("ParkingSession", ParkingSessionSchema);

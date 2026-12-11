const mongoose = require("mongoose");
const { v7: uuidv7 } = require("uuid");

const ReservationSchema = new mongoose.Schema(
    {
        _id: {
            type: mongoose.Schema.Types.UUID,
            default: uuidv7,
        },
        user_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "User",
            required: true,
        },
        facility_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "ParkingFacility",
            required: true,
        },
        booking_reference: {
            type: String,
            required: true,
            unique: true,
        },
        vehicle_plate: {
            type: String,
            trim: true,
            default: null,
        },
        expected_arrival_at: {
            type: Date,
            required: true,
        },
        expected_duration_minutes: {
            type: Number,
            required: true,
            min: 15,
        },
        expires_at: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["reserved", "checked_in", "completed", "cancelled", "expired"],
            default: "reserved",
        },
        warning_sent: {
            type: Boolean,
            default: false,
        },
        cancelled_at: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

ReservationSchema.index({ facility_id: 1, status: 1 });
ReservationSchema.index({ status: 1, expires_at: 1 });
ReservationSchema.index({ user_id: 1, createdAt: -1 });

module.exports = mongoose.model("Reservation", ReservationSchema);

const mongoose = require("mongoose");
const { v7: uuidv7 } = require("uuid");

const ParkingFacilitySchema = new mongoose.Schema(
    {
        _id: {
            type: mongoose.Schema.Types.UUID,
            default: uuidv7,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        location_area: {
            type: String,
            required: true,
            trim: true,
        },
        address: {
            type: String,
            required: true,
            trim: true,
        },
        total_capacity: {
            type: Number,
            required: true,
            min: 1,
        },
        maintenance_blocked: {
            type: Number,
            default: 0,
            min: 0,
        },
        occupied_count: {
            type: Number,
            default: 0,
            min: 0,
        },
        active_reservations_count: {
            type: Number,
            default: 0,
            min: 0,
        },
        grace_period_minutes: {
            type: Number,
            default: 15,
            min: 1,
        },
        opening_time: {
            type: String,
            required: true,
            default: "08:00",
        },
        closing_time: {
            type: String,
            required: true,
            default: "23:00",
        },
        is_active: {
            type: Boolean,
            default: true,
        },
        gate_secret_key: {
            type: String,
            required: true,
            select: false,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: {
            virtuals: true,
            transform: function (doc, ret) {
                delete ret.gate_secret_key;
                return ret;
            },
        },
    }
);

ParkingFacilitySchema.virtual("effective_capacity").get(function () {
    return Math.max(0, this.total_capacity - this.maintenance_blocked);
});

ParkingFacilitySchema.virtual("available_spaces").get(function () {
    return Math.max(
        0,
        this.effective_capacity - (this.occupied_count + this.active_reservations_count)
    );
});

ParkingFacilitySchema.virtual("status_color").get(function () {
    const effective = this.effective_capacity;
    const available = this.available_spaces;
    if (available === 0 || effective === 0) return "red";
    if (available / effective <= 0.2) return "yellow";
    return "green";
});

module.exports = mongoose.model("ParkingFacility", ParkingFacilitySchema);

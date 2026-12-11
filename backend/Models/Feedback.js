const mongoose = require("mongoose");
const { v7: uuidv7 } = require("uuid");

const FeedbackSchema = new mongoose.Schema(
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
        session_id: {
            type: mongoose.Schema.Types.UUID,
            ref: "ParkingSession",
            default: null,
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            trim: true,
            default: null,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
        versionKey: false,
    }
);

module.exports = mongoose.model("Feedback", FeedbackSchema);

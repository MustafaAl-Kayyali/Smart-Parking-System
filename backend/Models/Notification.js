const mongoose = require("mongoose");
const { v7: uuidv7 } = require("uuid");

const NotificationSchema = new mongoose.Schema(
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
        title: {
            type: String,
            required: true,
            trim: true,
        },
        body: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: [
                "booking_confirmed",
                "expiry_warning",
                "booking_expired",
                "check_in",
                "check_out",
                "system_alert",
            ],
            required: true,
        },
        is_read: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
        versionKey: false,
    }
);

NotificationSchema.index({ user_id: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", NotificationSchema);

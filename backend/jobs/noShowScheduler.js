const Reservation = require("../Models/Reservation");
const ParkingFacility = require("../Models/ParkingFacility");
const Notification = require("../Models/Notification");

const runNoShowCheck = async () => {
    const now = new Date();
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);

    // 1. Send 5-minute pre-expiry warnings
    const warningTargets = await Reservation.find({
        status: "reserved",
        warning_sent: false,
        expires_at: { $gt: now, $lte: fiveMinutesFromNow },
    });

    for (const res of warningTargets) {
        res.warning_sent = true;
        await res.save();

        await Notification.create({
            user_id: res.user_id,
            title: "Reservation Expiring Soon",
            body: `Your reservation ${res.booking_reference} will expire in 5 minutes if you do not check in.`,
            type: "expiry_warning",
        });
    }

    // 2. Expire overdue reservations
    const expiredTargets = await Reservation.find({
        status: "reserved",
        expires_at: { $lte: now },
    });

    for (const res of expiredTargets) {
        const updated = await Reservation.findOneAndUpdate(
            { _id: res._id, status: "reserved" },
            { status: "expired" },
            { new: true }
        );

        if (updated) {
            await ParkingFacility.findByIdAndUpdate(res.facility_id, {
                $inc: { active_reservations_count: -1 },
            });

            await Notification.create({
                user_id: res.user_id,
                title: "Reservation Expired",
                body: `Your reservation ${res.booking_reference} has expired due to no-show.`,
                type: "booking_expired",
            });
        }
    }
};

const startNoShowScheduler = () => {
    setInterval(() => {
        runNoShowCheck().catch((err) => {
            console.error("No-show scheduler error:", err.message);
        });
    }, 60 * 1000);
};

module.exports = { startNoShowScheduler, runNoShowCheck };

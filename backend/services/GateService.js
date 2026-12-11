const ParkingFacility = require("../Models/ParkingFacility");
const Reservation = require("../Models/Reservation");
const ParkingSession = require("../Models/ParkingSession");
const Notification = require("../Models/Notification");
const AppError = require("../utils/AppError");
const { generateGateQrToken, verifyGateQrToken } = require("../utils/gateQr");

const getGateQr = async (facilityId, gateType) => {
    if (!["entry", "exit"].includes(gateType)) {
        throw AppError.badRequest("type must be 'entry' or 'exit'");
    }

    const facility = await ParkingFacility.findById(facilityId).select("+gate_secret_key");
    if (!facility || !facility.is_active) {
        throw AppError.notFound("Active parking facility not found");
    }

    return generateGateQrToken(facility._id, gateType, facility.gate_secret_key);
};

const checkIn = async (userId, qrPayload, vehiclePlate = null) => {
    const facilityId = qrPayload?.f;
    if (!facilityId) {
        throw AppError.badRequest("Invalid QR payload: missing facility ID");
    }

    const facility = await ParkingFacility.findById(facilityId).select("+gate_secret_key");
    if (!facility || !facility.is_active) {
        throw AppError.notFound("Active parking facility not found");
    }

    const verification = verifyGateQrToken(qrPayload, "entry", facility.gate_secret_key);
    if (!verification.valid) {
        throw AppError.unauthorized(verification.reason);
    }

    // Anti-passback: check if user already has an active session in this facility
    const activeSession = await ParkingSession.findOne({
        user_id: userId,
        facility_id: facilityId,
        status: "active",
    });
    if (activeSession) {
        throw AppError.conflict("Anti-passback: you are already checked in at this facility");
    }

    // Check for an existing 'reserved' booking
    const reservation = await Reservation.findOneAndUpdate(
        { user_id: userId, facility_id: facilityId, status: "reserved" },
        { status: "checked_in" },
        { new: true }
    );

    if (reservation) {
        await ParkingFacility.findByIdAndUpdate(facilityId, {
            $inc: { active_reservations_count: -1, occupied_count: 1 },
        });
    } else {
        // Walk-in: atomically check available_spaces > 0 and increment occupied_count
        const updatedFacility = await ParkingFacility.findOneAndUpdate(
            {
                _id: facilityId,
                is_active: true,
                $expr: {
                    $gt: [
                        { $subtract: ["$total_capacity", "$maintenance_blocked"] },
                        { $add: ["$occupied_count", "$active_reservations_count"] },
                    ],
                },
            },
            { $inc: { occupied_count: 1 } },
            { new: true }
        );

        if (!updatedFacility) {
            throw AppError.conflict("Facility is full. Only pre-booked drivers can enter.");
        }
    }

    const session = await ParkingSession.create({
        facility_id: facilityId,
        reservation_id: reservation ? reservation._id : null,
        user_id: userId,
        vehicle_plate: vehiclePlate || reservation?.vehicle_plate || null,
        entry_method: "qr_gate",
    });

    await Notification.create({
        user_id: userId,
        title: "Checked In",
        body: `Welcome to ${facility.name}. Your parking session is now active.`,
        type: "check_in",
    });

    return session;
};

const checkOut = async (userId, qrPayload) => {
    const facilityId = qrPayload?.f;
    if (!facilityId) {
        throw AppError.badRequest("Invalid QR payload: missing facility ID");
    }

    const facility = await ParkingFacility.findById(facilityId).select("+gate_secret_key");
    if (!facility) {
        throw AppError.notFound("Parking facility not found");
    }

    const verification = verifyGateQrToken(qrPayload, "exit", facility.gate_secret_key);
    if (!verification.valid) {
        throw AppError.unauthorized(verification.reason);
    }

    const session = await ParkingSession.findOne({
        user_id: userId,
        facility_id: facilityId,
        status: "active",
    });

    if (!session) {
        throw AppError.badRequest("No active parking session found at this facility");
    }

    const now = new Date();
    const durationMinutes = Math.max(1, Math.round((now - session.checked_in_at) / 60000));

    session.checked_out_at = now;
    session.actual_duration_minutes = durationMinutes;
    session.status = "completed";
    await session.save();

    if (session.reservation_id) {
        await Reservation.findByIdAndUpdate(session.reservation_id, { status: "completed" });
    }

    await ParkingFacility.findByIdAndUpdate(facilityId, {
        $inc: { occupied_count: -1 },
    });

    await Notification.create({
        user_id: userId,
        title: "Checked Out",
        body: `Thank you for visiting ${facility.name}. Total duration: ${durationMinutes} minutes.`,
        type: "check_out",
    });

    return session;
};

const manualOverride = async (staffId, { booking_reference, action }) => {
    const reservation = await Reservation.findOne({ booking_reference });
    if (!reservation) {
        throw AppError.notFound("Reservation not found with this booking reference");
    }

    if (action === "check_in") {
        if (reservation.status !== "reserved") {
            throw AppError.badRequest(`Cannot check in reservation with status '${reservation.status}'`);
        }

        reservation.status = "checked_in";
        await reservation.save();

        await ParkingFacility.findByIdAndUpdate(reservation.facility_id, {
            $inc: { active_reservations_count: -1, occupied_count: 1 },
        });

        return ParkingSession.create({
            facility_id: reservation.facility_id,
            reservation_id: reservation._id,
            user_id: reservation.user_id,
            vehicle_plate: reservation.vehicle_plate,
            entry_method: "manual_staff",
            checked_in_by: staffId,
        });
    }

    if (action === "check_out") {
        const session = await ParkingSession.findOne({
            reservation_id: reservation._id,
            status: "active",
        });

        if (!session) {
            throw AppError.badRequest("No active session found for this booking reference");
        }

        const now = new Date();
        session.checked_out_at = now;
        session.actual_duration_minutes = Math.max(1, Math.round((now - session.checked_in_at) / 60000));
        session.status = "completed";
        await session.save();

        reservation.status = "completed";
        await reservation.save();

        await ParkingFacility.findByIdAndUpdate(reservation.facility_id, {
            $inc: { occupied_count: -1 },
        });

        return session;
    }

    throw AppError.badRequest("action must be 'check_in' or 'check_out'");
};

module.exports = {
    getGateQr,
    checkIn,
    checkOut,
    manualOverride,
};

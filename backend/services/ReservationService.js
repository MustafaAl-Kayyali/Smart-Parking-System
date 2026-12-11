const crypto = require("crypto");
const ParkingFacility = require("../Models/ParkingFacility");
const Reservation = require("../Models/Reservation");
const Notification = require("../Models/Notification");
const AppError = require("../utils/AppError");

const generateBookingReference = () => {
    return `PKY-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};

const createReservation = async (userId, { facility_id, expected_arrival_at, expected_duration_minutes, vehicle_plate }) => {
    const existingActive = await Reservation.findOne({
        user_id: userId,
        facility_id,
        status: { $in: ["reserved", "checked_in"] },
    });

    if (existingActive) {
        throw AppError.conflict("You already have an active reservation or session at this facility");
    }

    // Atomic capacity check & increment
    const facility = await ParkingFacility.findOneAndUpdate(
        {
            _id: facility_id,
            is_active: true,
            $expr: {
                $gt: [
                    { $subtract: ["$total_capacity", "$maintenance_blocked"] },
                    { $add: ["$occupied_count", "$active_reservations_count"] },
                ],
            },
        },
        { $inc: { active_reservations_count: 1 } },
        { new: true }
    );

    if (!facility) {
        throw AppError.conflict("Facility is full, inactive, or not found");
    }

    const arrivalDate = new Date(expected_arrival_at);
    const expiresAt = new Date(arrivalDate.getTime() + facility.grace_period_minutes * 60 * 1000);

    const reservation = await Reservation.create({
        user_id: userId,
        facility_id,
        booking_reference: generateBookingReference(),
        vehicle_plate: vehicle_plate || null,
        expected_arrival_at: arrivalDate,
        expected_duration_minutes,
        expires_at: expiresAt,
    });

    await Notification.create({
        user_id: userId,
        title: "Reservation Confirmed",
        body: `Your reservation ${reservation.booking_reference} at ${facility.name} is confirmed.`,
        type: "booking_confirmed",
    });

    return reservation;
};

const getUserReservations = async (userId) => {
    return Reservation.find({ user_id: userId })
        .populate("facility_id", "name location_area address")
        .sort({ createdAt: -1 });
};

const getReservationById = async (userId, reservationId) => {
    const reservation = await Reservation.findOne({ _id: reservationId, user_id: userId })
        .populate("facility_id", "name location_area address opening_time closing_time");

    if (!reservation) {
        throw AppError.notFound("Reservation not found");
    }
    return reservation;
};

const cancelReservation = async (userId, reservationId) => {
    const reservation = await Reservation.findOneAndUpdate(
        { _id: reservationId, user_id: userId, status: "reserved" },
        { status: "cancelled", cancelled_at: new Date() },
        { new: true }
    );

    if (!reservation) {
        throw AppError.badRequest("Active reservation not found or cannot be cancelled");
    }

    await ParkingFacility.findByIdAndUpdate(reservation.facility_id, {
        $inc: { active_reservations_count: -1 },
    });

    return reservation;
};

module.exports = {
    createReservation,
    getUserReservations,
    getReservationById,
    cancelReservation,
};

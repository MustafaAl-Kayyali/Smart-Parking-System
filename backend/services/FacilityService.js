const ParkingFacility = require("../Models/ParkingFacility");
const CapacityAdjustment = require("../Models/CapacityAdjustment");
const ParkingSession = require("../Models/ParkingSession");
const Reservation = require("../Models/Reservation");
const AppError = require("../utils/AppError");
const { generateSecretKey } = require("../utils/gateQr");

const searchFacilities = async (q) => {
    const filter = { is_active: true };
    if (q && q.trim()) {
        const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or = [
            { name: regex },
            { location_area: regex },
            { address: regex },
        ];
    }
    return ParkingFacility.find(filter).sort({ name: 1 });
};

const getFacilityById = async (id) => {
    const facility = await ParkingFacility.findById(id);
    if (!facility) {
        throw AppError.notFound("Parking facility not found");
    }
    return facility;
};

const createFacility = async (data) => {
    const facility = await ParkingFacility.create({
        ...data,
        gate_secret_key: generateSecretKey(),
    });
    return facility;
};

const updateFacility = async (id, updates) => {
    const facility = await ParkingFacility.findById(id);
    if (!facility) {
        throw AppError.notFound("Parking facility not found");
    }

    if (
        updates.total_capacity !== undefined &&
        updates.total_capacity < facility.occupied_count + facility.active_reservations_count
    ) {
        throw AppError.badRequest(
            "Cannot reduce total_capacity below current occupied_count + active_reservations_count"
        );
    }

    Object.assign(facility, updates);
    await facility.save();
    return facility;
};

const rotateSecretKey = async (id) => {
    const facility = await ParkingFacility.findByIdAndUpdate(
        id,
        { gate_secret_key: generateSecretKey() },
        { new: true }
    );
    if (!facility) {
        throw AppError.notFound("Parking facility not found");
    }
    return facility;
};

const adjustMaintenance = async (id, adminId, { maintenance_blocked, reason, is_active }) => {
    const facility = await ParkingFacility.findById(id);
    if (!facility) {
        throw AppError.notFound("Parking facility not found");
    }

    if (maintenance_blocked > facility.total_capacity - (facility.occupied_count + facility.active_reservations_count)) {
        throw AppError.badRequest("maintenance_blocked exceeds available unallocated spaces");
    }

    const previousBlocked = facility.maintenance_blocked;
    facility.maintenance_blocked = maintenance_blocked;
    if (is_active !== undefined) {
        facility.is_active = is_active;
    }
    await facility.save();

    await CapacityAdjustment.create({
        facility_id: facility._id,
        admin_id: adminId,
        previous_blocked: previousBlocked,
        new_blocked: maintenance_blocked,
        reason,
    });

    return facility;
};

const getActiveSessions = async (facilityId, plate) => {
    const filter = { facility_id: facilityId, status: "active" };
    if (plate && plate.trim()) {
        filter.vehicle_plate = new RegExp(plate.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
    return ParkingSession.find(filter)
        .populate("user_id", "name email mobileNumber")
        .populate("reservation_id", "booking_reference");
};

const getOccupancyReport = async ({ facility_id, from, to }) => {
    const match = {};
    if (facility_id) match.facility_id = facility_id;
    if (from || to) {
        match.createdAt = {};
        if (from) match.createdAt.$gte = new Date(from);
        if (to) match.createdAt.$lte = new Date(to);
    }

    const [totalReservations, noShows, completedReservations, totalSessions, walkIns] =
        await Promise.all([
            Reservation.countDocuments(match),
            Reservation.countDocuments({ ...match, status: "expired" }),
            Reservation.countDocuments({ ...match, status: "completed" }),
            ParkingSession.countDocuments(match),
            ParkingSession.countDocuments({ ...match, reservation_id: null }),
        ]);

    return {
        total_reservations: totalReservations,
        completed_reservations: completedReservations,
        no_show_count: noShows,
        no_show_rate: totalReservations ? Number(((noShows / totalReservations) * 100).toFixed(2)) : 0,
        total_sessions: totalSessions,
        walk_in_sessions: walkIns,
    };
};

module.exports = {
    searchFacilities,
    getFacilityById,
    createFacility,
    updateFacility,
    rotateSecretKey,
    adjustMaintenance,
    getActiveSessions,
    getOccupancyReport,
};

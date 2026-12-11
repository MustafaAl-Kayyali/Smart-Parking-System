const reservationService = require("../services/ReservationService");

exports.createReservation = async (req, res) => {
    const reservation = await reservationService.createReservation(req.user._id, req.body);
    res.status(201).json({
        success: true,
        message: "Reservation created successfully",
        data: reservation,
    });
};

exports.getUserReservations = async (req, res) => {
    const reservations = await reservationService.getUserReservations(req.user._id);
    res.status(200).json({
        success: true,
        message: "Reservations retrieved successfully",
        data: reservations,
    });
};

exports.getReservationById = async (req, res) => {
    const reservation = await reservationService.getReservationById(req.user._id, req.params.id);
    res.status(200).json({
        success: true,
        message: "Reservation details retrieved successfully",
        data: reservation,
    });
};

exports.cancelReservation = async (req, res) => {
    const reservation = await reservationService.cancelReservation(req.user._id, req.params.id);
    res.status(200).json({
        success: true,
        message: "Reservation cancelled successfully",
        data: reservation,
    });
};

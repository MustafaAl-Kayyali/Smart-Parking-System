const gateService = require("../services/GateService");

exports.getGateQr = async (req, res) => {
    const result = await gateService.getGateQr(req.params.facility_id, req.query.type);
    res.status(200).json({
        success: true,
        message: "Gate QR generated successfully",
        data: result,
    });
};

exports.checkIn = async (req, res) => {
    const session = await gateService.checkIn(req.user._id, req.body.qr_payload, req.body.vehicle_plate);
    res.status(200).json({
        success: true,
        message: "Checked in successfully",
        data: session,
    });
};

exports.checkOut = async (req, res) => {
    const session = await gateService.checkOut(req.user._id, req.body.qr_payload);
    res.status(200).json({
        success: true,
        message: "Checked out successfully",
        data: session,
    });
};

exports.manualOverride = async (req, res) => {
    const session = await gateService.manualOverride(req.user._id, req.body);
    res.status(200).json({
        success: true,
        message: `Manual ${req.body.action} completed successfully`,
        data: session,
    });
};

const facilityService = require("../services/FacilityService");

exports.searchFacilities = async (req, res) => {
    const facilities = await facilityService.searchFacilities(req.query.q);
    res.status(200).json({
        success: true,
        message: "Facilities retrieved successfully",
        data: facilities,
    });
};

exports.getFacilityById = async (req, res) => {
    const facility = await facilityService.getFacilityById(req.params.id);
    res.status(200).json({
        success: true,
        message: "Facility details retrieved successfully",
        data: facility,
    });
};

exports.createFacility = async (req, res) => {
    const facility = await facilityService.createFacility(req.body);
    res.status(201).json({
        success: true,
        message: "Facility created successfully",
        data: facility,
    });
};

exports.updateFacility = async (req, res) => {
    const facility = await facilityService.updateFacility(req.params.id, req.body);
    res.status(200).json({
        success: true,
        message: "Facility updated successfully",
        data: facility,
    });
};

exports.rotateSecretKey = async (req, res) => {
    await facilityService.rotateSecretKey(req.params.id);
    res.status(200).json({
        success: true,
        message: "Gate secret key rotated successfully",
        data: {},
    });
};

exports.adjustMaintenance = async (req, res) => {
    const facility = await facilityService.adjustMaintenance(req.params.id, req.user._id, req.body);
    res.status(200).json({
        success: true,
        message: "Maintenance capacity updated successfully",
        data: facility,
    });
};

exports.getActiveSessions = async (req, res) => {
    const sessions = await facilityService.getActiveSessions(req.params.id, req.query.plate);
    res.status(200).json({
        success: true,
        message: "Active sessions retrieved successfully",
        data: sessions,
    });
};

exports.getOccupancyReport = async (req, res) => {
    const report = await facilityService.getOccupancyReport(req.query);
    res.status(200).json({
        success: true,
        message: "Occupancy report generated successfully",
        data: report,
    });
};

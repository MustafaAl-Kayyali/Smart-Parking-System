const express = require("express");
const facilityController = require("../controller/FacilityController");
const { protect, restrictTo } = require("../Middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Admin only
router.post("/facilities", restrictTo("admin"), facilityController.createFacility);
router.put("/facilities/:id", restrictTo("admin"), facilityController.updateFacility);
router.post("/facilities/:id/rotate-secret", restrictTo("admin"), facilityController.rotateSecretKey);
router.get("/reports/occupancy", restrictTo("admin"), facilityController.getOccupancyReport);

// Operator + Admin
router.patch("/facilities/:id/maintenance", restrictTo("operator", "admin"), facilityController.adjustMaintenance);

// Staff + Operator + Admin
router.get("/facilities/:id/active-sessions", restrictTo("staff", "operator", "admin"), facilityController.getActiveSessions);

module.exports = router;

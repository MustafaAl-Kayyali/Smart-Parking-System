const express = require("express");
const gateController = require("../controller/GateController");
const { protect, restrictTo } = require("../Middleware/authMiddleware");
const { authLimiter } = require("../Middleware/rateLimiter");

const router = express.Router();

router.use(protect);

router.get("/:facility_id/qr", restrictTo("staff", "operator", "admin"), gateController.getGateQr);
router.post("/check-in", authLimiter, restrictTo("driver"), gateController.checkIn);
router.post("/check-out", authLimiter, restrictTo("driver"), gateController.checkOut);
router.post("/manual-override", restrictTo("staff", "operator", "admin"), gateController.manualOverride);

module.exports = router;

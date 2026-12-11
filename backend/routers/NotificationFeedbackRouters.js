const express = require("express");
const controller = require("../controller/NotificationFeedbackController");
const { protect, restrictTo } = require("../Middleware/authMiddleware");

const router = express.Router();

router.use(protect, restrictTo("driver"));

router.get("/notifications", controller.getNotifications);
router.patch("/notifications/:id/read", controller.markAsRead);
router.post("/feedback", controller.submitFeedback);

module.exports = router;

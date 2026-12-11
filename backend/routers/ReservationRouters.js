const express = require("express");
const reservationController = require("../controller/ReservationController");
const { protect, restrictTo } = require("../Middleware/authMiddleware");

const router = express.Router();

router.use(protect, restrictTo("driver"));

router.post("/", reservationController.createReservation);
router.get("/", reservationController.getUserReservations);
router.get("/:id", reservationController.getReservationById);
router.delete("/:id", reservationController.cancelReservation);

module.exports = router;

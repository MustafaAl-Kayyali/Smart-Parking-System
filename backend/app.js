const express = require("express");
const AppError = require("./utils/AppError");
const errorMiddleware = require("./Middleware/errorMiddleware");
const userRouter = require("./routers/UserRouters");
const facilityRouter = require("./routers/FacilityRouters");
const reservationRouter = require("./routers/ReservationRouters");
const gateRouter = require("./routers/GateRouters");
const adminRouter = require("./routers/AdminRouters");
const notificationFeedbackRouter = require("./routers/NotificationFeedbackRouters");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("PARKLY API is running");
});

app.use("/api/auth", userRouter);
app.use("/api/facilities", facilityRouter);
app.use("/api/reservations", reservationRouter);
app.use("/api/gate", gateRouter);
app.use("/api/admin", adminRouter);
app.use("/api", notificationFeedbackRouter);

// 404 handler for unmatched routes
app.use((req, res, next) => {
    next(AppError.notFound(`Cannot find ${req.originalUrl} on this server`));
});

// Global error handler
app.use(errorMiddleware);

module.exports = app;

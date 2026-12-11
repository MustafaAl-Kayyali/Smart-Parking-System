const rateLimit = require("express-rate-limit");
const AppError = require("../utils/AppError");

const createLimiter = (windowMs, max, message) =>
    rateLimit({
        windowMs,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res, next) => {
            next(AppError.tooManyRequests(message));
        },
    });

const authLimiter = createLimiter(
    15 * 60 * 1000,
    20,
    "Too many authentication attempts, please try again after 15 minutes"
);

const otpLimiter = createLimiter(
    10 * 60 * 1000,
    5,
    "Too many OTP requests, please try again after 10 minutes"
);

module.exports = { authLimiter, otpLimiter };

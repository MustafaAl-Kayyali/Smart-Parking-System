const jwt = require("jsonwebtoken");
const User = require("../Models/UserModels");
const AppError = require("../utils/AppError");

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(AppError.unauthorized("Authentication token is missing"));
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        if (err.name === "TokenExpiredError") {
            return next(AppError.unauthorized("Token has expired"));
        }
        return next(AppError.unauthorized("Invalid token"));
    }

    const user = await User.findById(decoded.id);
    if (!user || user.isDelete || !user.isActive) {
        return next(AppError.unauthorized("User no longer exists or is inactive"));
    }

    const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;
    if (user.last_activity_at && Date.now() - user.last_activity_at.getTime() > INACTIVITY_LIMIT_MS) {
        return next(AppError.unauthorized("Session expired due to 15 minutes of inactivity"));
    }

    user.last_activity_at = new Date();
    await user.save({ validateBeforeSave: false });

    req.user = user;
    next();
};

const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(AppError.forbidden("You do not have permission to perform this action"));
        }
        next();
    };
};

module.exports = { protect, restrictTo };

const AppError = require("../utils/AppError");

const handleCastErrorDB = (err) => {
    return AppError.badRequest(`Invalid ${err.path}: ${err.value}`);
};

const handleDuplicateFieldsDB = (err) => {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return AppError.conflict(`Duplicate value for ${field}. Please use another value.`);
};

const handleValidationErrorDB = (err) => {
    const details = Object.values(err.errors).map((el) => ({
        field: el.path,
        message: el.message,
    }));
    return AppError.unprocessableEntity("Validation failed", details);
};

const errorMiddleware = (err, req, res, next) => {
    let error = err;

    if (error.name === "CastError") error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === "ValidationError") error = handleValidationErrorDB(error);

    const statusCode = error.statusCode || 500;
    const status = error.status || "error";

    const response = {
        status,
        message: error.message || "Internal Server Error",
    };

    if (error.code) response.code = error.code;
    if (error.details) response.details = error.details;
    if (process.env.NODE_ENV === "development") {
        response.stack = error.stack;
    }

    res.status(statusCode).json(response);
};

module.exports = errorMiddleware;

class AppError extends Error {
    constructor(message, statusCode = 500, { code = null, details = null, isOperational = true } = {}) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = isOperational;
        if (code) this.code = code;
        if (details) this.details = details;
        Error.captureStackTrace(this, this.constructor);
    }

    static badRequest(message = 'Bad Request', details = null, code = 'BAD_REQUEST') {
        return new this(message, 400, { code, details });
    }

    static badRequest(message = 'Bad Request', details = null, code = 'BAD_REQUEST') {
        return this(message, details, code);
    }

    static unauthorized(message = 'Unauthorized', details = null, code = 'UNAUTHORIZED') {
        return new this(message, 401, { code, details });
    }

    static forbidden(message = 'Forbidden', details = null, code = 'FORBIDDEN') {
        return new this(message, 403, { code, details });
    }

    static notFound(message = 'Resource not found', details = null, code = 'NOT_FOUND') {
        return new this(message, 404, { code, details });
    }

    static methodNotAllowed(message = 'Method Not Allowed', details = null, code = 'METHOD_NOT_ALLOWED') {
        return new this(message, 405, { code, details });
    }

    static conflict(message = 'Conflict', details = null, code = 'CONFLICT') {
        return new this(message, 409, { code, details });
    }

    static unprocessableEntity(message = 'Validation failed', details = null, code = 'VALIDATION_ERROR') {
        return new this(message, 422, { code, details });
    }

    static tooManyRequests(message = 'Too many requests, please try again later', details = null, code = 'TOO_MANY_REQUESTS') {
        return new this(message, 429, { code, details });
    }

    // 5xx Server Errors
    static internal(message = 'Internal Server Error', details = null, code = 'INTERNAL_ERROR') {
        return new this(message, 500, { code, details, isOperational: false });
    }

    static serviceUnavailable(message = 'Service Unavailable', details = null, code = 'SERVICE_UNAVAILABLE') {
        return new this(message, 503, { code, details });
    }
}

module.exports = AppError;

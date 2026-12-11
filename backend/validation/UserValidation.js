const Joi = require("joi");
const AppError = require("../utils/AppError");

const validate = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        const details = error.details.map((d) => ({
            field: d.path.join("."),
            message: d.message.replace(/['"]/g, ""),
        }));
        return next(AppError.unprocessableEntity("Validation failed", details));
    }

    req.body = value;
    next();
};

const createAccountValidation = validate(
    Joi.object({
        name: Joi.string().trim().min(2).max(100).required(),
        email: Joi.string().trim().lowercase().email().required(),
        password: Joi.string().min(8).required(),
        confirmPassword: Joi.string().valid(Joi.ref("password")).required().messages({
            "any.only": "confirmPassword must match password",
        }),
        mobileNumber: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
            "string.pattern.base": "mobileNumber must contain exactly 10 digits",
        }),
        gender: Joi.string().valid("male", "female").required(),
        DateOfBirth: Joi.date().iso().less("now").required(),
        role: Joi.string().valid("driver", "staff", "operator", "admin").default("driver"),
        fcm_token: Joi.string().allow(null, "").optional(),
    })
);

const loginValidation = validate(
    Joi.object({
        email: Joi.string().trim().lowercase().email(),
        mobileNumber: Joi.string().pattern(/^[0-9]{10}$/),
        password: Joi.string().required(),
        fcm_token: Joi.string().allow(null, "").optional(),
    }).or("email", "mobileNumber")
);

const logoutValidation = validate(
    Joi.object({
        fcm_token: Joi.string().allow(null, "").optional(),
    })
);

const sendOtpValidation = validate(
    Joi.object({
        email: Joi.string().trim().lowercase().email().required(),
    })
);

const verifyOtpValidation = validate(
    Joi.object({
        email: Joi.string().trim().lowercase().email().required(),
        otp: Joi.string().length(6).pattern(/^[0-9]{6}$/).required(),
    })
);

const forgotPasswordValidation = validate(
    Joi.object({
        email: Joi.string().trim().lowercase().email().required(),
    })
);

const resetPasswordValidation = validate(
    Joi.object({
        email: Joi.string().trim().lowercase().email().required(),
        otp: Joi.string().length(6).pattern(/^[0-9]{6}$/).required(),
        newPassword: Joi.string().min(8).required(),
        confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required().messages({
            "any.only": "confirmPassword must match newPassword",
        }),
    })
);

const refreshTokenValidation = validate(
    Joi.object({
        refreshToken: Joi.string().required(),
    })
);

const updateProfileValidation = validate(
    Joi.object({
        name: Joi.string().trim().min(2).max(100),
        mobileNumber: Joi.string().pattern(/^[0-9]{10}$/),
        gender: Joi.string().valid("male", "female"),
        DateOfBirth: Joi.date().iso().less("now"),
        fcm_token: Joi.string().allow(null, ""),
    }).min(1)
);

const changePasswordValidation = validate(
    Joi.object({
        oldPassword: Joi.string().required(),
        newPassword: Joi.string().min(8).required(),
        confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required().messages({
            "any.only": "confirmPassword must match newPassword",
        }),
    })
);

module.exports = {
    createAccountValidation,
    loginValidation,
    logoutValidation,
    sendOtpValidation,
    verifyOtpValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    refreshTokenValidation,
    updateProfileValidation,
    changePasswordValidation,
};

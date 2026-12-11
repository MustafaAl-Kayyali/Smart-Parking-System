const crypto = require("crypto");

const OTP_EXPIRY_MINUTES = 10;

const generateOtp = () => {
    return crypto.randomInt(100000, 999999).toString();
};

const getOtpExpiry = (minutes = OTP_EXPIRY_MINUTES) => {
    return new Date(Date.now() + minutes * 60 * 1000);
};

const isOtpExpired = (expiresAt) => {
    return !expiresAt || expiresAt < new Date();
};

module.exports = {
    OTP_EXPIRY_MINUTES,
    generateOtp,
    getOtpExpiry,
    isOtpExpired,
};

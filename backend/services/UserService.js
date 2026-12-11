const User = require("../Models/UserModels");
const AppError = require("../utils/AppError");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");
const { OTP_EXPIRY_MINUTES, generateOtp, getOtpExpiry, isOtpExpired } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/email");

const issueTokens = async (user) => {
    const accessToken = signAccessToken({ id: user._id, role: user.role });
    const refreshToken = signRefreshToken({ id: user._id });
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
};

const register = async (data) => {
    const existing = await User.findOne({
        $or: [{ email: data.email }, { mobileNumber: data.mobileNumber }],
    });

    if (existing) {
        if (existing.email === data.email) {
            throw AppError.conflict("Email is already registered");
        }
        throw AppError.conflict("Mobile number is already registered");
    }
    const hashedPassword = await bcrypt.hash(data.password, 24);
    const otp = generateOtp();
    const user = await User.create({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        mobileNumber: data.mobileNumber,
        gender: data.gender,
        DateOfBirth: data.DateOfBirth,
        role: data.role || "driver",
        fcm_token: data.fcm_token || null,
        otpCode: otp,
        otpExpiresAt: getOtpExpiry(),
    });

    await sendOtpEmail({ to: user.email, otp, expiresInMinutes: OTP_EXPIRY_MINUTES });
    const tokens = await issueTokens(user);
    return { user, ...tokens, otp };
};

const login = async ({ email, password, fcm_token }) => {
    const user = await User.findOne({ email });
    const hashedPassword = await bcrypt.compare(password, user.password);
    if(!user || !hashedPassword){
        throw AppError.unauthorized("Invalid password or email");
    }
    if (user.isDelete || !user.isActive) {
        throw AppError.forbidden("Account is deactivated or deleted");
    }

    if (fcm_token !== undefined) {
        user.fcm_token = fcm_token;
    }
    user.last_activity_at = new Date();

    await sendOtpEmail({ to: user.email, otp, expiresInMinutes: OTP_EXPIRY_MINUTES });
    const tokens = await issueTokens(user);
    return { user, ...tokens };
};

const logout = async (userId) => {
    await User.findByIdAndUpdate(userId, {
        refreshToken: null,
        fcm_token: null,
    });
};

const sendOtp = async (email) => {
    const user = await User.findOne({ email, isDelete: false });
    if (!user) {
        throw AppError.notFound("No account found with this email");
    }

    const otp = generateOtp();
    user.otpCode = otp;
    user.otpExpiresAt = getOtpExpiry();
    await user.save({ validateBeforeSave: false });
    await sendOtpEmail({ to: user.email, otp, expiresInMinutes: OTP_EXPIRY_MINUTES });

    return { otp, expiresInMinutes: OTP_EXPIRY_MINUTES };
};

const verifyOtp = async (email, otp) => {
    const user = await User.findOne({ email, isDelete: false });
    if (!user) {
        throw AppError.notFound("No account found with this email");
    }

    if (!user.otpCode || user.otpCode !== otp) {
        throw AppError.badRequest("Invalid OTP code");
    }

    if (isOtpExpired(user.otpExpiresAt)) {
        throw AppError.badRequest("OTP code has expired");
    }

    user.isVerified = true;
    user.otpCode = null;
    user.otpExpiresAt = null;
    await user.save({ validateBeforeSave: false });

    return user;
};

const forgotPassword = async (email) => {
    return sendOtp(email);
};

const resetPassword = async ({ email, otp, newPassword }) => {
    const user = await User.findOne({ email, isDelete: false });
    if (!user) {
        throw AppError.notFound("No account found with this email");
    }

    if (!user.otpCode || user.otpCode !== otp) {
        throw AppError.badRequest("Invalid OTP code");
    }

    if (isOtpExpired(user.otpExpiresAt)) {
        throw AppError.badRequest("OTP code has expired");
    }
    const hashedPassword = await bcrypt.hash(newPassword, 24);
    user.password = hashedPassword;
    user.otpCode = null;
    user.otpExpiresAt = null;
    user.refreshToken = null;
    await user.save();
};

const refreshToken = async (token) => {
    let decoded;
    try {
        decoded = verifyRefreshToken(token);
    } catch (err) {
        throw AppError.unauthorized("Invalid or expired refresh token");
    }

    const user = await User.findById(decoded.id);
    if (!user || user.isDelete || !user.isActive || user.refreshToken !== token) {
        throw AppError.unauthorized("Refresh token is no longer valid");
    }

    return issueTokens(user);
};

const getProfile = async (userId) => {
    const user = await User.findById(userId);
    if (!user || user.isDelete) {
        throw AppError.notFound("User not found");
    }
    return user;
};

const updateProfile = async (userId, updates) => {
    if (updates.mobileNumber) {
        const existing = await User.findOne({
            mobileNumber: updates.mobileNumber,
            _id: { $ne: userId },
        });
        if (existing) {
            throw AppError.conflict("Mobile number is already in use");
        }
    }

    const user = await User.findByIdAndUpdate(userId, updates, {
        new: true,
        runValidators: true,
    });

    if (!user) {
        throw AppError.notFound("User not found");
    }
    return user;
};

const changePassword = async (userId, { oldPassword, newPassword }) => {
    const user = await User.findById(userId);
    if (!user) {
        throw AppError.notFound("User not found");
    }

    if (!(await user.comparePassword(oldPassword))) {
        throw AppError.unauthorized("Current password is incorrect");
    }
    const hashedPassword = await bcrypt.hash(newPassword, 24);
    user.password = hashedPassword;
    user.refreshToken = null;
    await user.save();
};

const deleteAccount = async (userId) => {
    const user = await User.findByIdAndUpdate(
        userId,
        {
            isDelete: true,
            isActive: false,
            deletionRequestedAt: new Date(),
            refreshToken: null,
            fcm_token: null,
        },
        { new: true }
    );

    if (!user) {
        throw AppError.notFound("User not found");
    }
};

module.exports = {
    register,
    login,
    logout,
    sendOtp,
    verifyOtp,
    forgotPassword,
    resetPassword,
    refreshToken,
    getProfile,
    updateProfile,
    changePassword,
    deleteAccount,
};

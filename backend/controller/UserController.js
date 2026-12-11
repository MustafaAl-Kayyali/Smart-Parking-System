const userService = require("../services/UserService");

exports.register = async (req, res) => {
    const { user, accessToken, refreshToken, otp } = await userService.register(req.body);
    res.status(201).json({
        status: "success",
        message: "Account created successfully",
        data: { user, accessToken, refreshToken },
        ...(process.env.NODE_ENV === "development" && { otp }),
    });
};

exports.login = async (req, res) => {
    const { user, accessToken, refreshToken } = await userService.login(req.body);
    res.status(200).json({
        status: "success",
        message: "Logged in successfully",
        data: { user, accessToken, refreshToken },
    });
};

exports.logout = async (req, res) => {
    await userService.logout(req.user._id);
    res.status(200).json({
        status: "success",
        message: "Logged out successfully",
    });
};

exports.sendOtp = async (req, res) => {
    const result = await userService.sendOtp(req.body.email);
    res.status(200).json({
        status: "success",
        message: "OTP sent successfully",
        ...(process.env.NODE_ENV === "development" && { data: result }),
    });
};

exports.verifyOtp = async (req, res) => {
    const user = await userService.verifyOtp(req.body.email, req.body.otp);
    res.status(200).json({
        status: "success",
        message: "Account verified successfully",
        data: { user },
    });
};

exports.forgotPassword = async (req, res) => {
    const result = await userService.forgotPassword(req.body.email);
    res.status(200).json({
        status: "success",
        message: "Password reset OTP sent successfully",
        ...(process.env.NODE_ENV === "development" && { data: result }),
    });
};

exports.resetPassword = async (req, res) => {
    await userService.resetPassword(req.body);
    res.status(200).json({
        status: "success",
        message: "Password reset successfully",
    });
};

exports.refreshToken = async (req, res) => {
    const tokens = await userService.refreshToken(req.body.refreshToken);
    res.status(200).json({
        status: "success",
        data: tokens,
    });
};

exports.getProfile = async (req, res) => {
    const user = await userService.getProfile(req.user._id);
    res.status(200).json({
        status: "success",
        data: { user },
    });
};

exports.updateProfile = async (req, res) => {
    const user = await userService.updateProfile(req.user._id, req.body);
    res.status(200).json({
        status: "success",
        message: "Profile updated successfully",
        data: { user },
    });
};

exports.changePassword = async (req, res) => {
    await userService.changePassword(req.user._id, req.body);
    res.status(200).json({
        status: "success",
        message: "Password changed successfully",
    });
};

exports.deleteAccount = async (req, res) => {
    await userService.deleteAccount(req.user._id);
    res.status(200).json({
        status: "success",
        message: "Account deleted successfully",
    });
};

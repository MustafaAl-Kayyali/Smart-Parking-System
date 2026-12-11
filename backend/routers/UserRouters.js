const express = require("express");
const userController = require("../controller/UserController");
const { protect } = require("../Middleware/authMiddleware");
const validation = require("../validation/UserValidation");
const { authLimiter, otpLimiter } = require("../Middleware/rateLimiter");

const router = express.Router();

// Public routes
router.post("/register", authLimiter, validation.createAccountValidation, userController.register);
router.post("/login", authLimiter, validation.loginValidation, userController.login);
router.post("/forgot-password", authLimiter, validation.forgotPasswordValidation, userController.forgotPassword);
router.post("/reset-password", authLimiter, validation.resetPasswordValidation, userController.resetPassword);
router.post("/verify-otp", otpLimiter, validation.verifyOtpValidation, userController.verifyOtp);
router.post("/send-otp", otpLimiter, validation.sendOtpValidation, userController.sendOtp);
router.post("/refresh-token", validation.refreshTokenValidation, userController.refreshToken);

// Protected routes
router.use(protect);
router.post("/logout", validation.logoutValidation, userController.logout);
router.get("/me", userController.getProfile);
router.patch("/me", validation.updateProfileValidation, userController.updateProfile);
router.patch("/change-password", validation.changePasswordValidation, userController.changePassword);
router.delete("/me", userController.deleteAccount);

module.exports = router;

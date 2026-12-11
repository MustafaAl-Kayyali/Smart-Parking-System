const Notification = require("../Models/Notification");
const Feedback = require("../Models/Feedback");
const AppError = require("../utils/AppError");

exports.getNotifications = async (req, res) => {
    const notifications = await Notification.find({ user_id: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        message: "Notifications retrieved successfully",
        data: notifications,
    });
};

exports.markAsRead = async (req, res) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user_id: req.user._id },
        { is_read: true },
        { new: true }
    );
    if (!notification) {
        throw AppError.notFound("Notification not found");
    }
    res.status(200).json({
        success: true,
        message: "Notification marked as read",
        data: notification,
    });
};

exports.submitFeedback = async (req, res) => {
    const { facility_id, session_id, rating, comment } = req.body;
    if (!facility_id || !rating || rating < 1 || rating > 5) {
        throw AppError.badRequest("facility_id and rating (1-5) are required");
    }

    const feedback = await Feedback.create({
        user_id: req.user._id,
        facility_id,
        session_id: session_id || null,
        rating,
        comment: comment || null,
    });

    res.status(201).json({
        success: true,
        message: "Feedback submitted successfully",
        data: feedback,
    });
};

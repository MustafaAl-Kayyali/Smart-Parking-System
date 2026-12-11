const nodemailer = require("nodemailer");

const createTransporter = () => {
    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

const sendOtpEmail = async ({ to, otp, expiresInMinutes = 10 }) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return;
    }

    const transporter = createTransporter();
    await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to,
        subject: "Your Verification OTP Code",
        text: `Your OTP code is: ${otp}. It will expire in ${expiresInMinutes} minutes.`,
        html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f8; padding: 40px 20px; margin: 0;">
                <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 32px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); text-align: center;">
                    <h2 style="color: #1f2937; margin: 0 0 12px; font-size: 22px;">Verification Code</h2>
                    <p style="color: #6b7280; font-size: 15px; line-height: 1.5; margin: 0 0 24px;">
                        Use the OTP code below to verify your account. This code is valid for <strong>${expiresInMinutes} minutes</strong>.
                    </p>
                    <div style="background-color: #f3f4f6; border: 1px dashed #d1d5db; border-radius: 8px; padding: 16px; margin: 0 auto 24px; display: inline-block;">
                        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #2563eb;">${otp}</span>
                    </div>
                    <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                        If you did not request this code, please ignore this email.
                    </p>
                </div>
            </div>
        `,
    });
};

module.exports = { sendOtpEmail };

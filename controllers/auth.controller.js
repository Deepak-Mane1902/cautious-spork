
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import sendEmail from "../utils/sendEmail.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Generate JWT
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Register user
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;

        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email, password and phone."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const userExists = await User.findOne({
            email: normalizedEmail
        });

        if (userExists) {
            return res.status(409).json({
                success: false,
                message: userExists.isVerified
                    ? "User already exists."
                    : "An account with this email already exists. Please verify your email."
            });
        }

        const allowedRoles = ["buyer", "seller"];
        const userRole = role || "buyer";

        if (!allowedRoles.includes(userRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const verificationToken = crypto
            .randomInt(100000, 1000000)
            .toString();

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            role: userRole,
            isApproved: userRole === "seller" ? false : true,
            isVerified: false,
            verificationToken
        });

        try {
            await sendEmail({
                email: normalizedEmail,
                subject: "Verify Your Email - Real Estate Platform",
                message: `
                    <!DOCTYPE html>
                    <html>
                    <body style="margin:0;padding:30px;background:#f4f7fb;font-family:Arial,sans-serif;">
                        <div style="max-width:520px;margin:auto;background:#ffffff;padding:35px;border-radius:12px;">
                            <h2 style="color:#0d9488;text-align:center;">Welcome to RealEstate!</h2>
                            <p style="color:#475569;font-size:15px;">
                                Hello ${name.trim().replace(/[&<>"']/g, char => ({
                                    "&": "&amp;",
                                    "<": "&lt;",
                                    ">": "&gt;",
                                    '"': "&quot;",
                                    "'": "&#39;"
                                }[char]))},
                            </p>
                            <p style="color:#475569;font-size:15px;">
                                Thank you for registering. Use the verification code below to verify your email address.
                            </p>
                            <div style="margin:30px 0;padding:20px;background:#f0fdfa;text-align:center;border-radius:8px;">
                                <span style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#0d9488;">
                                    ${verificationToken}
                                </span>
                            </div>
                            <p style="color:#64748b;font-size:13px;text-align:center;">
                                If you did not create this account, please ignore this email.
                            </p>
                            <p style="color:#64748b;font-size:12px;text-align:center;">
                                &copy; ${new Date().getFullYear()} RealEstate Platform
                            </p>
                        </div>
                    </body>
                    </html>
                `
            });
        } catch (emailError) {
            console.error("Verification email failed:", emailError);

            await User.findByIdAndDelete(newUser._id);

            return res.status(502).json({
                success: false,
                message: "Registration could not be completed because the verification email could not be sent. Please try again."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Registration successful! Please check your email for the verification code.",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error("Register error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};

// Verify email
export const verifyEmail = async (req, res) => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and verification code."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedCode = String(code).trim();

        if (!/^\d{6}$/.test(normalizedCode)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit verification code."
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified."
            });
        }

        if (user.verificationToken !== normalizedCode) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification code."
            });
        }

        user.isVerified = true;
        user.verificationToken = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully."
        });

    } catch (error) {
        console.error("Verify email error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during email verification."
        });
    }
};

// Login user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in."
            });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked. Please contact support."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isApproved: user.isApproved,
                profileImage: user.profileImage,
                address: user.address
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};

// Get logged-in user profile
export const getUserProfile = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const user = await User.findById(userId).select("-password -verificationToken -resetPasswordToken");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching profile."
        });
    }
};

// Forgot password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please provide your email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email address."
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetPasswordToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);

        await user.save();

        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

        try {
            await sendEmail({
                email: user.email,
                subject: "Reset Your Password - RealEstate",
                message: `
                    <!DOCTYPE html>
                    <html>
                    <body style="margin:0;padding:30px;background:#f4f7fb;font-family:Arial,sans-serif;">
                        <div style="max-width:520px;margin:auto;background:#ffffff;padding:35px;border-radius:12px;">
                            <h2 style="color:#0d9488;">Password Reset Request</h2>
                            <p>Hello ${user.name},</p>
                            <p>We received a request to reset your password.</p>
                            <a href="${resetUrl}" style="display:inline-block;background:#0d9488;color:#ffffff;text-decoration:none;padding:14px 24px;border-radius:8px;">
                                Reset Password
                            </a>
                            <p style="color:#64748b;font-size:13px;">
                                This link expires in 15 minutes. If you did not request this, ignore this email.
                            </p>
                        </div>
                    </body>
                    </html>
                `
            });
        } catch (emailError) {
            console.error("Password reset email failed:", emailError);

            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();

            return res.status(502).json({
                success: false,
                message: "Could not send password reset email. Please try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password reset email sent successfully."
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while requesting password reset."
        });
    }
};

// Reset password
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired password reset link."
            });
        }

        user.password = await bcrypt.hash(password, 12);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while resetting password."
        });
    }
};

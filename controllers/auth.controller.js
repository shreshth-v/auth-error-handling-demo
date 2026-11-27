import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import crypto from "crypto";
import CustomError from "../utils/custsomError.js";
import transporter from "../config/email.js";

// REGISTER
export const register = async (req, res, next) => {
  const { name, email, password } = req.body;

  // Check required fields
  if (!name || !email || !password) {
    throw new CustomError(400, "All fields are required");
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new CustomError(409, "User already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  // Generate JWT
  const token = generateToken(user._id);

  // Save JWT in cookie
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });

  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};

// LOGIN
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new CustomError(400, "Email and password are required");
  }

  // Find user
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Compare password
  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Generate JWT
  const token = generateToken(user._id);

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};

// LOGOUT
export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// GET LOGGED-IN USER
export const getMe = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  return res.status(200).json({
    success: true,
    user,
  });
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new CustomError(400, "Email is required");
  }

  // Find user
  const user = await User.findOne({ email });

  // Avoid revealing whether an account exists
  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If an account exists, a reset email will be sent.",
    });
  }

  // Generate random token
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Hash token
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // Save hashed token and expiration
  user.resetPasswordToken = hashedToken;

  user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

  await user.save();

  // Email content
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: "Password Reset Request",

    html: `
      <h2>Password Reset Request</h2>

      <p>Hello ${user.name},</p>

      <p>You requested to reset your password.</p>

      <p>Your password reset token is:</p>

      <h3>${resetToken}</h3>

      <p>This token will expire in 10 minutes.</p>

      <p>If you did not request this, please ignore this email.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    // Remove token if email delivery fails
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    throw new CustomError(500, "Unable to send reset email");
  }

  res.status(200).json({
    success: true,
    message: "If an account exists, a reset email will be sent.",
  });
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw new CustomError(400, "Token and new password are required");
  }

  if (newPassword.length < 6) {
    throw new CustomError(400, "Password must contain at least 6 characters");
  }

  // Hash received token
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  // Find user with valid, non-expired token
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new CustomError(400, "Invalid or expired reset token");
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password
  user.password = hashedPassword;

  // Clear reset token
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;

  await user.save();

  res.status(200).json({
    success: true,
    message: "Password reset successfully",
  });
};

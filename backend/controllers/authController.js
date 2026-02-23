import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";
import { sendWelcomeEmail, sendPasswordResetEmail } from "../services/email.service.js";

// ─── JWT Token Generation ──────────────────────────────────────────────────────
const signAccessToken = (id) =>
  jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || "1d",
  });

const signRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || "7d",
  });

const sendTokens = (user, statusCode, res) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
  };

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/api/v1/auth/refresh",
  });

  // Remove password from response
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    token: accessToken,
    data: { user },
  });
};

// ─── Register ──────────────────────────────────────────────────────────────────
export const register = catchAsync(async (req, res, next) => {
  const { username, email, password, photo } = req.body;

  // Check if user exists
  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    const field = existing.email === email ? "email" : "username";
    return next(new AppError(`This ${field} is already registered. Please log in.`, 409, "DUPLICATE_FIELD"));
  }

  const newUser = await User.create({ username, email, password, photo: photo || "" });

  // Send welcome email (non-blocking)
  sendWelcomeEmail(newUser);

  sendTokens(newUser, 201, res);
});

// ─── Login ─────────────────────────────────────────────────────────────────────
export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user with password (normally excluded)
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS"));
  }

  const isCorrect = await user.isCorrectPassword(password);
  if (!isCorrect) {
    return next(new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS"));
  }

  sendTokens(user, 200, res);
});

// ─── Refresh Token ─────────────────────────────────────────────────────────────
export const refreshToken = catchAsync(async (req, res, next) => {
  const token = req.cookies.refreshToken;
  if (!token) return next(new AppError("No refresh token provided.", 401, "NOT_AUTHENTICATED"));

  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) return next(new AppError("User not found.", 401, "USER_NOT_FOUND"));

  sendTokens(user, 200, res);
});

// ─── Get Current User ──────────────────────────────────────────────────────────
export const getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

// ─── Logout ────────────────────────────────────────────────────────────────────
export const logout = (req, res) => {
  res.cookie("accessToken", "", { httpOnly: true, expires: new Date(0) });
  res.cookie("refreshToken", "", { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ success: true, message: "Logged out successfully." });
};

// ─── Forgot Password ───────────────────────────────────────────────────────────
export const forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    // Generic message to prevent user enumeration
    return res.status(200).json({
      success: true,
      message: "If that email is registered, a reset link has been sent.",
    });
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 min
  await user.save({ validateBeforeSave: false });

  try {
    await sendPasswordResetEmail(user, resetToken);
    res.status(200).json({
      success: true,
      message: "Password reset email sent. Please check your inbox.",
    });
  } catch {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new AppError("Failed to send reset email. Please try again.", 500));
  }
});

// ─── Reset Password ────────────────────────────────────────────────────────────
export const resetPassword = catchAsync(async (req, res, next) => {
  const hashedToken = crypto.createHash("sha256").update(req.body.token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) return next(new AppError("Token is invalid or has expired.", 400, "INVALID_TOKEN"));

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendTokens(user, 200, res);
});

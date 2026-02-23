import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError, catchAsync } from "./errorHandler.js";

// Verify JWT access token and attach user to request
export const protect = catchAsync(async (req, res, next) => {
  let token;

  // Check Authorization header (Bearer token) OR httpOnly cookie
  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(new AppError("You are not logged in. Please log in to access this resource.", 401, "NOT_AUTHENTICATED"));
  }

  // Verify token
  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

  // Check if user still exists
  const currentUser = await User.findById(decoded.id).select("-password");
  if (!currentUser) {
    return next(new AppError("The user belonging to this token no longer exists.", 401, "USER_NOT_FOUND"));
  }

  // Attach user to request
  req.user = currentUser;
  next();
});

// Optional auth — attach user if token present but don't block
export const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (user) req.user = user;
    }
  } catch {
    // Silently ignore — optional auth
  }
  next();
};

// Role-based authorization
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action.", 403, "FORBIDDEN"));
    }
    next();
  };
};

// Legacy alias for backward-compatibility
export const verifyToken = protect;
export const verifyAdmin = [protect, restrictTo("admin")];
export const verifyUser = protect;

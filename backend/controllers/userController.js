import User from "../models/User.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";
import { uploadToCloudinary } from "../middleware/upload.js";

// ─── Get Single User (Admin or Self) ──────────────────────────────────────────
export const getSingleUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError("User not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, data: user });
});

// ─── Get All Users (Admin only) ────────────────────────────────────────────────
export const getAllUsers = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);

  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(page * limit).limit(limit).lean(),
    User.countDocuments(),
  ]);

  res.status(200).json({ success: true, count: users.length, total, data: users });
});

// ─── Update User Profile ───────────────────────────────────────────────────────
export const updateUser = catchAsync(async (req, res, next) => {
  // Only allow updating own profile (or admin updating anyone)
  if (req.params.id !== req.user._id.toString() && req.user.role !== "admin") {
    return next(new AppError("You can only update your own profile.", 403, "FORBIDDEN"));
  }

  // Don't allow password or role changes through this route
  const { password, role, ...allowedUpdates } = req.body;

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, "samyati/avatars");
    allowedUpdates.photo = result.secure_url;
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  );

  if (!updatedUser) return next(new AppError("User not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, message: "Profile updated", data: updatedUser });
});

// ─── Delete User ───────────────────────────────────────────────────────────────
export const deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError("User not found.", 404, "NOT_FOUND"));

  // Soft delete — set isActive to false
  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ success: true, message: "Account deactivated" });
});

// ─── Save/Unsave Monument ──────────────────────────────────────────────────────
export const toggleSavedMonument = catchAsync(async (req, res) => {
  const { monumentId } = req.params;
  const user = await User.findById(req.user._id);

  const index = user.savedMonuments.indexOf(monumentId);
  if (index > -1) {
    user.savedMonuments.splice(index, 1);
  } else {
    user.savedMonuments.push(monumentId);
  }
  await user.save();

  res.status(200).json({
    success: true,
    message: index > -1 ? "Removed from saved" : "Added to saved",
    saved: user.savedMonuments,
  });
});

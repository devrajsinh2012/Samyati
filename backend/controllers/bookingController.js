import Booking from "../models/Booking.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";
import { sendBookingConfirmationEmail, sendCancellationEmail } from "../services/email.service.js";
import { v4 as uuidv4 } from "uuid";

// ─── Create Booking ────────────────────────────────────────────────────────────
export const createBooking = catchAsync(async (req, res) => {
  const { monumentId, tourName, fullName, userEmail, phone, guestSize, bookAt } = req.body;

  const ticketCode = `SMT-${uuidv4().slice(0, 8).toUpperCase()}`;

  const booking = await Booking.create({
    userId: req.user?._id || null,
    monumentId: monumentId || null,
    tourName: tourName || "Visit",
    fullName,
    userEmail,
    phone,
    guestSize,
    bookAt,
    status: "confirmed",
    ticketCode,
  });

  // Send confirmation email (non-blocking)
  sendBookingConfirmationEmail(booking, req.user);

  res.status(201).json({
    success: true,
    message: "Booking confirmed! A confirmation email has been sent.",
    data: booking,
  });
});

// ─── Get My Bookings ───────────────────────────────────────────────────────────
export const getMyBookings = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(20, parseInt(req.query.limit) || 10);

  const query = req.user?.role === "admin"
    ? {}
    : { $or: [{ userId: req.user._id }, { userEmail: req.user.email }] };

  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate("monumentId", "name location category photo")
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit)
      .lean(),
    Booking.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: bookings.length,
    total,
    page,
    data: bookings,
  });
});

// ─── Get Single Booking ────────────────────────────────────────────────────────
export const getBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id)
    .populate("monumentId", "name location category photo timings ticketPrice");

  if (!booking) return next(new AppError("Booking not found.", 404, "NOT_FOUND"));

  // Only allow owner or admin
  if (
    req.user &&
    req.user.role !== "admin" &&
    booking.userId?.toString() !== req.user._id.toString() &&
    booking.userEmail !== req.user.email
  ) {
    return next(new AppError("You don't have access to this booking.", 403, "FORBIDDEN"));
  }

  res.status(200).json({ success: true, data: booking });
});

// ─── Cancel Booking ────────────────────────────────────────────────────────────
export const cancelBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return next(new AppError("Booking not found.", 404, "NOT_FOUND"));

  if (
    req.user.role !== "admin" &&
    booking.userId?.toString() !== req.user._id.toString() &&
    booking.userEmail !== req.user.email
  ) {
    return next(new AppError("You don't have permission to cancel this booking.", 403, "FORBIDDEN"));
  }

  if (booking.status === "cancelled") {
    return next(new AppError("This booking is already cancelled.", 400));
  }

  booking.status = "cancelled";
  await booking.save();

  sendCancellationEmail(booking);

  res.status(200).json({ success: true, message: "Booking cancelled successfully.", data: booking });
});

// ─── Get All Bookings (Admin) ──────────────────────────────────────────────────
export const getAllBooking = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const status = req.query.status;

  const query = status ? { status } : {};

  const [books, total] = await Promise.all([
    Booking.find(query)
      .populate("userId", "username email")
      .populate("monumentId", "name location.city")
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit)
      .lean(),
    Booking.countDocuments(query),
  ]);

  res.status(200).json({ success: true, count: books.length, total, page, data: books });
});

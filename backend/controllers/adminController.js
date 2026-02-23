import User from "../models/User.js";
import Tour from "../models/Tour.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import ChatSession from "../models/ChatSession.js";
import Monument from "../models/Monument.js";
import { catchAsync } from "../middleware/errorHandler.js";

// ─── Admin Statistics Dashboard ───────────────────────────────────────────────
export const getAdminStats = catchAsync(async (req, res) => {
  const [
    totalUsers,
    totalBookings,
    totalTours,
    totalMonuments,
    totalReviews,
    totalChatSessions,
    recentBookings,
    bookingsByStatus,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments(),
    Booking.countDocuments(),
    Tour.countDocuments(),
    Monument.countDocuments({ isActive: true }),
    Review.countDocuments(),
    ChatSession.countDocuments(),
    Booking.find()
      .populate("userId", "username email")
      .populate("monumentId", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    User.find().select("username email role createdAt").sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  // Monthly bookings for chart (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyBookings = await Booking.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      counts: {
        users: totalUsers,
        bookings: totalBookings,
        tours: totalTours,
        monuments: totalMonuments,
        reviews: totalReviews,
        chatSessions: totalChatSessions,
      },
      recentBookings,
      recentUsers,
      bookingsByStatus,
      monthlyBookings,
    },
  });
});

// ─── Admin: Manage Users ──────────────────────────────────────────────────────
export const adminGetUsers = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const search = req.query.search;

  const query = search
    ? { $or: [{ username: new RegExp(search, "i") }, { email: new RegExp(search, "i") }] }
    : {};

  const [users, total] = await Promise.all([
    User.find(query).select("+isActive").sort({ createdAt: -1 }).skip(page * limit).limit(limit).lean(),
    User.countDocuments(query),
  ]);

  res.status(200).json({ success: true, count: users.length, total, data: users });
});

// ─── Admin: Get Chat Logs ─────────────────────────────────────────────────────
export const adminGetChatLogs = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);

  const [sessions, total] = await Promise.all([
    ChatSession.find()
      .populate("userId", "username email")
      .select("sessionId title intent lastActivity userId createdAt messages")
      .sort({ lastActivity: -1 })
      .skip(page * limit)
      .limit(limit)
      .lean(),
    ChatSession.countDocuments(),
  ]);

  res.status(200).json({ success: true, count: sessions.length, total, data: sessions });
});

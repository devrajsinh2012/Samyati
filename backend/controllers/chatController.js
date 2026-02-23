import { processChat, getUserSessions, getSessionHistory } from "../services/chatbot.service.js";
import ChatSession from "../models/ChatSession.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";

// ─── Send Message ─────────────────────────────────────────────────────────────
export const sendMessage = catchAsync(async (req, res) => {
  const { message, sessionId } = req.body;
  const userId = req.user?._id || null;

  const result = await processChat(message, sessionId || null, userId);

  res.status(200).json({
    success: true,
    data: result,
  });
});

// ─── Get User Sessions List ───────────────────────────────────────────────────
export const getSessions = catchAsync(async (req, res) => {
  if (!req.user) return res.status(200).json({ success: true, data: [] });

  const sessions = await getUserSessions(req.user._id);
  res.status(200).json({ success: true, count: sessions.length, data: sessions });
});

// ─── Get Single Session History ───────────────────────────────────────────────
export const getSession = catchAsync(async (req, res, next) => {
  const session = await getSessionHistory(req.params.sessionId);
  if (!session) return next(new AppError("Session not found.", 404, "NOT_FOUND"));

  // Only owner or admin can access
  if (
    req.user &&
    req.user.role !== "admin" &&
    session.userId?.toString() !== req.user._id.toString()
  ) {
    return next(new AppError("Access denied.", 403, "FORBIDDEN"));
  }

  res.status(200).json({ success: true, data: session });
});

// ─── Delete Session ───────────────────────────────────────────────────────────
export const deleteSession = catchAsync(async (req, res, next) => {
  const session = await ChatSession.findOne({ sessionId: req.params.sessionId });
  if (!session) return next(new AppError("Session not found.", 404, "NOT_FOUND"));

  if (
    req.user.role !== "admin" &&
    session.userId?.toString() !== req.user._id.toString()
  ) {
    return next(new AppError("Access denied.", 403, "FORBIDDEN"));
  }

  await ChatSession.deleteOne({ sessionId: req.params.sessionId });
  res.status(200).json({ success: true, message: "Session deleted" });
});

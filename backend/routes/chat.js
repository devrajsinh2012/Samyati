import express from "express";
import {
  sendMessage,
  getSessions,
  getSession,
  deleteSession,
} from "../controllers/chatController.js";
import { protect, optionalAuth } from "../middleware/auth.js";
import { validate, chatMessageSchema } from "../middleware/validate.js";
import { chatLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Send a message to Samyati AI (works for both guests and logged-in users)
router.post("/message", chatLimiter, optionalAuth, validate(chatMessageSchema), sendMessage);

// Session management (requires auth)
router.get("/sessions", protect, getSessions);
router.get("/sessions/:sessionId", protect, getSession);
router.delete("/sessions/:sessionId", protect, deleteSession);

export default router;

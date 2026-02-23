import express from "express";
import { getAdminStats, adminGetUsers, adminGetChatLogs } from "../controllers/adminController.js";
import { protect, restrictTo } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, restrictTo("admin"));

router.get("/stats", getAdminStats);
router.get("/users", adminGetUsers);
router.get("/chat-logs", adminGetChatLogs);

export default router;

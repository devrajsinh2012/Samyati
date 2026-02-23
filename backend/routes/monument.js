import express from "express";
import {
  createMonument,
  getAllMonuments,
  getSingleMonument,
  updateMonument,
  deleteMonument,
  getFeaturedMonuments,
} from "../controllers/monumentController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// Public routes
router.get("/", getAllMonuments);
router.get("/featured", getFeaturedMonuments);
router.get("/:id", getSingleMonument);

// Admin-only routes
router.post("/", protect, restrictTo("admin"), upload.single("photo"), createMonument);
router.put("/:id", protect, restrictTo("admin"), updateMonument);
router.delete("/:id", protect, restrictTo("admin"), deleteMonument);

export default router;

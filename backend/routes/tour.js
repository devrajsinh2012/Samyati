import express from "express";
import {
  createTour,
  updateTour,
  deleteTour,
  getSingleTour,
  getAllTour,
  getTourBysearch,
  getFeaturedTour,
  getTourCount,
} from "../controllers/tourController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// Public routes
router.get("/", getAllTour);
router.get("/search/getTourBySearch", getTourBysearch);
router.get("/search/getFeaturedTours", getFeaturedTour);
router.get("/search/getTourCount", getTourCount);
router.get("/:id", getSingleTour);

// Admin-only routes
router.post("/", protect, restrictTo("admin"), upload.single("photo"), createTour);
router.put("/:id", protect, restrictTo("admin"), updateTour);
router.delete("/:id", protect, restrictTo("admin"), deleteTour);

export default router;

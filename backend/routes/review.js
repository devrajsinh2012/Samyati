import express from "express";
import {
  createReview,
  getReviewsByTour,
  deleteReview,
} from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";
import { validate, createReviewSchema } from "../middleware/validate.js";

const router = express.Router();

router.post("/", protect, validate(createReviewSchema), createReview);
router.get("/:productId", getReviewsByTour);
router.delete("/:id", protect, deleteReview);

export default router;

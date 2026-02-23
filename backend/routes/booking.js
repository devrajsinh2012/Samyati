import express from "express";
import {
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBooking,
} from "../controllers/bookingController.js";
import { protect, restrictTo, optionalAuth } from "../middleware/auth.js";
import { validate, createBookingSchema } from "../middleware/validate.js";

const router = express.Router();

router.post("/", optionalAuth, validate(createBookingSchema), createBooking);
router.get("/my", protect, getMyBookings);
router.get("/", protect, restrictTo("admin"), getAllBooking);
router.get("/:id", optionalAuth, getBooking);
router.post("/:id/cancel", protect, cancelBooking);

export default router;

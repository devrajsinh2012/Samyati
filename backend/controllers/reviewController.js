import Review from "../models/Review.js";
import Tour from "../models/Tour.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";

// ─── Create Review ─────────────────────────────────────────────────────────────
export const createReview = catchAsync(async (req, res, next) => {
  const { productId, reviewText, rating } = req.body;

  // Check if user already reviewed this tour
  const existing = await Review.findOne({ productId, userId: req.user._id });
  if (existing) {
    return next(new AppError("You have already reviewed this tour.", 400, "DUPLICATE_REVIEW"));
  }

  const review = await Review.create({
    productId,
    userId: req.user._id,
    username: req.user.username,
    reviewText,
    rating,
  });

  // Add review reference to tour and recalculate avgRating
  const tour = await Tour.findById(productId);
  if (tour) {
    tour.reviews.push(review._id);
    // Recalculate average rating
    const allReviews = await Review.find({ productId });
    const total = allReviews.reduce((sum, r) => sum + r.rating, 0);
    tour.avgRating = +(total / allReviews.length).toFixed(1);
    await tour.save();
  }

  res.status(201).json({ success: true, message: "Review submitted", data: review });
});

// ─── Get Reviews for a Tour ────────────────────────────────────────────────────
export const getReviewsByTour = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(20, parseInt(req.query.limit) || 10);

  const [reviews, total] = await Promise.all([
    Review.find({ productId: req.params.productId })
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit)
      .lean(),
    Review.countDocuments({ productId: req.params.productId }),
  ]);

  res.status(200).json({ success: true, count: reviews.length, total, data: reviews });
});

// ─── Delete Review ─────────────────────────────────────────────────────────────
export const deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError("Review not found.", 404, "NOT_FOUND"));

  if (review.userId?.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return next(new AppError("You can only delete your own reviews.", 403, "FORBIDDEN"));
  }

  await Review.findByIdAndDelete(req.params.id);

  // Remove from tour's reviews array
  await Tour.findByIdAndUpdate(review.productId, {
    $pull: { reviews: review._id },
  });

  res.status(200).json({ success: true, message: "Review deleted" });
});

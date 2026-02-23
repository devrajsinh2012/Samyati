import Tour from "../models/Tour.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";
import { uploadToCloudinary } from "../middleware/upload.js";

// ─── Create Tour ───────────────────────────────────────────────────────────────
export const createTour = catchAsync(async (req, res, next) => {
  let photoUrl = req.body.photo;

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, "samyati/tours");
    photoUrl = result.secure_url;
  }

  const newTour = await Tour.create({ ...req.body, photo: photoUrl });

  res.status(201).json({
    success: true,
    message: "Tour created successfully",
    data: newTour,
  });
});

// ─── Update Tour ───────────────────────────────────────────────────────────────
export const updateTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!tour) return next(new AppError("Tour not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, message: "Tour updated", data: tour });
});

// ─── Delete Tour ───────────────────────────────────────────────────────────────
export const deleteTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);
  if (!tour) return next(new AppError("Tour not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, message: "Tour deleted successfully" });
});

// ─── Get Single Tour ───────────────────────────────────────────────────────────
export const getSingleTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id).populate("reviews");
  if (!tour) return next(new AppError("Tour not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, data: tour });
});

// ─── Get All Tours (paginated) ─────────────────────────────────────────────────
export const getAllTour = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(20, parseInt(req.query.limit) || 8);

  const [tours, total] = await Promise.all([
    Tour.find({}).populate("reviews").skip(page * limit).limit(limit).lean(),
    Tour.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    count: tours.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: tours,
  });
});

// ─── Search Tours ──────────────────────────────────────────────────────────────
export const getTourBysearch = catchAsync(async (req, res) => {
  const city = new RegExp(req.query.city || "", "i");
  const distance = parseInt(req.query.distance) || 0;
  const maxGroupSize = parseInt(req.query.maxGroupSize) || 0;

  const tours = await Tour.find({
    city,
    distance: { $gte: distance },
    maxGroupSize: { $gte: maxGroupSize },
  }).populate("reviews").lean();

  res.status(200).json({
    success: true,
    count: tours.length,
    data: tours,
  });
});

// ─── Get Featured Tours ────────────────────────────────────────────────────────
export const getFeaturedTour = catchAsync(async (req, res) => {
  const tours = await Tour.find({ featured: true }).populate("reviews").limit(8).lean();
  res.status(200).json({ success: true, count: tours.length, data: tours });
});

// ─── Tour Count ────────────────────────────────────────────────────────────────
export const getTourCount = catchAsync(async (req, res) => {
  const tourCount = await Tour.estimatedDocumentCount();
  res.status(200).json({ success: true, data: tourCount });
});

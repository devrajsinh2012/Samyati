import Monument from "../models/Monument.js";
import { AppError, catchAsync } from "../middleware/errorHandler.js";
import { uploadToCloudinary } from "../middleware/upload.js";

// ─── Create Monument ──────────────────────────────────────────────────────────
export const createMonument = catchAsync(async (req, res) => {
  let photoUrl = req.body.photo;

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, "samyati/monuments");
    photoUrl = result.secure_url;
  }

  const monument = await Monument.create({ ...req.body, photo: photoUrl });

  res.status(201).json({
    success: true,
    message: "Monument created successfully",
    data: monument,
  });
});

// ─── Get All Monuments ────────────────────────────────────────────────────────
export const getAllMonuments = catchAsync(async (req, res) => {
  const page = Math.max(0, parseInt(req.query.page) || 0);
  const limit = Math.min(20, parseInt(req.query.limit) || 8);

  // Build filter
  const filter = { isActive: true };
  if (req.query.city) filter["location.city"] = new RegExp(req.query.city, "i");
  if (req.query.state) filter["location.state"] = new RegExp(req.query.state, "i");
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured) filter.featured = req.query.featured === "true";
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }

  const [monuments, total] = await Promise.all([
    Monument.find(filter)
      .sort(req.query.search ? { score: { $meta: "textScore" } } : { avgRating: -1 })
      .skip(page * limit)
      .limit(limit)
      .lean(),
    Monument.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: monuments.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: monuments,
  });
});

// ─── Get Single Monument ──────────────────────────────────────────────────────
export const getSingleMonument = catchAsync(async (req, res, next) => {
  const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const monument = await Monument.findOne(query)
    .populate({ path: "reviews", select: "username rating reviewText createdAt", options: { limit: 20 } });

  if (!monument) return next(new AppError("Monument not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, data: monument });
});

// ─── Update Monument ──────────────────────────────────────────────────────────
export const updateMonument = catchAsync(async (req, res, next) => {
  const monument = await Monument.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!monument) return next(new AppError("Monument not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, message: "Monument updated", data: monument });
});

// ─── Delete Monument ──────────────────────────────────────────────────────────
export const deleteMonument = catchAsync(async (req, res, next) => {
  const monument = await Monument.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!monument) return next(new AppError("Monument not found.", 404, "NOT_FOUND"));

  res.status(200).json({ success: true, message: "Monument deactivated" });
});

// ─── Get Featured Monuments ───────────────────────────────────────────────────
export const getFeaturedMonuments = catchAsync(async (req, res) => {
  const monuments = await Monument.find({ featured: true, isActive: true })
    .sort({ avgRating: -1 })
    .limit(8)
    .lean();

  res.status(200).json({ success: true, count: monuments.length, data: monuments });
});

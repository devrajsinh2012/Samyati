import Joi from "joi";
import { AppError } from "./errorHandler.js";

// Generic middleware factory — validate req.body against a Joi schema
export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (!error) return next();

  const details = error.details.map((d) => ({
    field: d.path.join("."),
    message: d.message.replace(/['"]/g, ""),
  }));

  return next(
    new AppError(`Validation failed: ${details.map((d) => d.message).join(", ")}`, 400, "VALIDATION_ERROR")
  );
};

// ─── Auth Schemas ──────────────────────────────────────────────────────────────

export const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(30).alphanum().required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).max(128).required(),
  photo: Joi.string().uri().optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8).max(128).required(),
});

// ─── Monument Schemas ──────────────────────────────────────────────────────────

export const createMonumentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(200).required(),
  description: Joi.string().trim().min(10).max(5000).required(),
  city: Joi.string().trim().required(),
  state: Joi.string().trim().required(),
  category: Joi.string().valid("UNESCO", "Fort", "Temple", "Museum", "Palace", "Beach", "Wildlife", "Other").required(),
  timings: Joi.string().optional(),
  closedOn: Joi.string().optional(),
  ticketPrice: Joi.object({
    indian: Joi.number().min(0).default(0),
    foreigner: Joi.number().min(0).default(0),
    child: Joi.number().min(0).default(0),
  }).optional(),
  amenities: Joi.array().items(Joi.string()).optional(),
  featured: Joi.boolean().default(false),
  coordinates: Joi.object({
    lat: Joi.number(),
    lng: Joi.number(),
  }).optional(),
});

// ─── Booking Schemas ───────────────────────────────────────────────────────────

export const createBookingSchema = Joi.object({
  monumentId: Joi.string().optional(),
  tourName: Joi.string().trim().optional(),
  fullName: Joi.string().trim().min(2).max(100).required(),
  userEmail: Joi.string().email().required(),
  phone: Joi.string().pattern(/^\d{10}$/).required().messages({
    "string.pattern.base": "Phone must be a valid 10-digit number",
  }),
  guestSize: Joi.number().min(1).max(50).required(),
  bookAt: Joi.date().iso().min("now").required(),
});

// ─── Review Schemas ────────────────────────────────────────────────────────────

export const createReviewSchema = Joi.object({
  productId: Joi.string().required(),
  reviewText: Joi.string().trim().max(2000).optional(),
  rating: Joi.number().min(1).max(5).required(),
});

// ─── Chat Schemas ──────────────────────────────────────────────────────────────

export const chatMessageSchema = Joi.object({
  message: Joi.string().trim().min(1).max(2000).required(),
  sessionId: Joi.string().optional(),
});

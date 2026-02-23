import mongoose from "mongoose";

const monumentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Monument name is required"],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    location: {
      city: { type: String, required: true },
      state: { type: String, required: true },
      address: { type: String },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    category: {
      type: String,
      enum: ["UNESCO", "Fort", "Temple", "Museum", "Palace", "Beach", "Wildlife", "Other"],
      required: [true, "Category is required"],
    },
    images: [{ type: String }],
    photo: { type: String }, // Primary image (backwards-compat with Tour)
    timings: {
      type: String,
      default: "Sunrise to Sunset",
    },
    closedOn: {
      type: String,
      default: "None",
    },
    ticketPrice: {
      indian: { type: Number, default: 0 },
      foreigner: { type: Number, default: 0 },
      child: { type: Number, default: 0 },
    },
    // Calculated from reviews
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
    amenities: [{ type: String }],
    featured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // For backwards-compat with Tour model fields
    price: { type: Number, default: 0 },
    maxGroupSize: { type: Number, default: 100 },
    distance: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Auto-generate slug from name
monumentSchema.pre("save", function (next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }
  next();
});

monumentSchema.index({ slug: 1 });
monumentSchema.index({ "location.city": 1 });
monumentSchema.index({ "location.state": 1 });
monumentSchema.index({ category: 1 });
monumentSchema.index({ featured: 1 });
monumentSchema.index({ avgRating: -1 });
monumentSchema.index({ name: "text", description: "text" });

export default mongoose.model("Monument", monumentSchema);

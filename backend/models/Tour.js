import mongoose from "mongoose";

const tourSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Tour title is required"],
      unique: true,
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
    },
    distance: {
      type: Number,
      required: [true, "Distance is required"],
    },
    photo: {
      type: String,
      required: [true, "Photo is required"],
    },
    desc: {
      type: String,
      required: [true, "Description is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    maxGroupSize: {
      type: Number,
      required: [true, "Max group size is required"],
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
    featured: {
      type: Boolean,
      default: false,
    },
    // Average rating computed on reviews
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

tourSchema.index({ city: 1 });
tourSchema.index({ featured: 1 });
tourSchema.index({ avgRating: -1 });

export default mongoose.model("Tour", tourSchema);

import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    userEmail: {
      type: String,
      required: [true, "User email is required"],
      lowercase: true,
    },
    // Can book a Monument or a Tour (backwards-compatible)
    monumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monument",
    },
    tourName: {
      type: String,
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
    },
    guestSize: {
      type: Number,
      required: [true, "Guest size is required"],
      min: [1, "At least 1 guest required"],
    },
    bookAt: {
      type: Date,
      required: [true, "Visit date is required"],
    },
    // Ticket info
    ticketCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    qrCodeUrl: {
      type: String,
    },
    // Status
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "used"],
      default: "confirmed",
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ bookAt: 1 });
bookingSchema.index({ ticketCode: 1 });

export default mongoose.model("Booking", bookingSchema);

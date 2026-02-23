import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import compression from "compression";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

dotenv.config();

// ─── Internal Imports ─────────────────────────────────────────────────────────
import connectDB from "./config/db.js";
import { logger } from "./middleware/logger.js";
import errorHandler, { AppError } from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimiter.js";

// ─── Route Imports ────────────────────────────────────────────────────────────
import authRoute from "./routes/auth.js";
import tourRoute from "./routes/tour.js";
import userRoute from "./routes/user.js";
import reviewRoute from "./routes/review.js";
import bookingRoute from "./routes/booking.js";
import chatRoute from "./routes/chat.js";
import monumentRoute from "./routes/monument.js";
import adminRoute from "./routes/admin.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ensure logs directory exists
const logsDir = path.join(__dirname, "logs");
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Security Headers ─────────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:3000",
  "http://localhost:3000",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Request Logging ──────────────────────────────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined", { stream: { write: (msg) => logger.info(msg.trim()) } }));
}

// ─── Body Parsing & Sanitization ─────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(mongoSanitize()); // Prevent NoSQL injection

// ─── Compression ─────────────────────────────────────────────────────────────
app.use(compression());

// ─── Global Rate Limiter ──────────────────────────────────────────────────────
app.use("/api/", apiLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Samyati API is running 🚀",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/tours", tourRoute);
app.use("/api/v1/users", userRoute);
app.use("/api/v1/review", reviewRoute);
app.use("/api/v1/booking", bookingRoute);
app.use("/api/v1/chat", chatRoute);
app.use("/api/v1/monuments", monumentRoute);
app.use("/api/v1/admin", adminRoute);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.all("*", (req, res, next) => {
  next(new AppError(`Cannot find ${req.method} ${req.originalUrl} on this server.`, 404, "NOT_FOUND"));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Process-level Error Handlers ────────────────────────────────────────────
process.on("unhandledRejection", (err) => {
  logger.error(`UNHANDLED REJECTION: ${err.name} - ${err.message}`);
  logger.error(err.stack);
});

process.on("uncaughtException", (err) => {
  logger.error(`UNCAUGHT EXCEPTION: ${err.name} - ${err.message}`);
  process.exit(1);
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    logger.info(`✅ Samyati server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    logger.info(`📡 API available at http://localhost:${PORT}/api/v1`);
  });
};

startServer();

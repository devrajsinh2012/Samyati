import nodemailer from "nodemailer";
import { logger } from "../middleware/logger.js";

// Create transporter once
const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

// ─── Base HTML Template ────────────────────────────────────────────────────────
const baseTemplate = (title, body) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
  <style>
    body { margin:0; padding:0; font-family:'Segoe UI',Arial,sans-serif; background:#f0f4f8; }
    .wrapper { max-width:600px; margin:40px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.1); }
    .header { background:linear-gradient(135deg,#1a1a2e,#16213e); padding:32px 40px; text-align:center; }
    .header h1 { margin:0; color:#00d4ff; font-size:28px; letter-spacing:1px; }
    .header p { margin:6px 0 0; color:#a0c4d8; font-size:13px; }
    .body { padding:32px 40px; color:#333; }
    .body h2 { color:#1a1a2e; margin-top:0; }
    .body p { line-height:1.7; color:#555; }
    .cta-btn { display:inline-block; margin:20px 0; padding:14px 32px; background:linear-gradient(135deg,#00d4ff,#0099bb); color:#fff; font-weight:700; text-decoration:none; border-radius:8px; font-size:15px; }
    .info-box { background:#f8fafc; border-left:4px solid #00d4ff; padding:16px 20px; border-radius:4px; margin:20px 0; }
    .info-box p { margin:4px 0; font-size:14px; }
    .info-box strong { color:#1a1a2e; }
    .footer { background:#1a1a2e; padding:20px 40px; text-align:center; }
    .footer p { margin:0; color:#6b8fa8; font-size:12px; }
    .highlight { color:#FF9933; font-weight:700; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>🏛️ SAMYATI</h1>
      <p>Your AI-Powered Indian Heritage & Travel Companion</p>
    </div>
    <div class="body">${body}</div>
    <div class="footer">
      <p>© 2026 Samyati. Explore India's incredible heritage.</p>
      <p style="margin-top:8px">This email was sent to you because you have an account with Samyati.</p>
    </div>
  </div>
</body>
</html>`;

// ─── Welcome Email ─────────────────────────────────────────────────────────────
export const sendWelcomeEmail = async (user) => {
  try {
    const transporter = createTransporter();
    const body = `
      <h2>Namaste, ${user.username}! 🙏</h2>
      <p>Welcome to <strong>Samyati</strong> — your AI-powered companion for exploring India's incredible heritage sites and monuments.</p>
      <p>Here's what you can do with Samyati:</p>
      <ul>
        <li>🤖 Chat with our AI to discover monuments and plan trips</li>
        <li>🎟️ Book tickets to forts, temples, museums & more</li>
        <li>🗺️ Get personalized travel itineraries</li>
        <li>⭐ Save your favorite monuments</li>
      </ul>
      <a href="${process.env.CLIENT_URL}" class="cta-btn">Start Exploring →</a>
      <p style="margin-top:24px;font-size:13px;color:#888">Happy travels! — Team Samyati</p>`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: "Welcome to Samyati — Explore India's Heritage! 🏛️",
      html: baseTemplate("Welcome to Samyati", body),
    });

    logger.info(`Welcome email sent to ${user.email}`);
  } catch (err) {
    logger.error(`Failed to send welcome email: ${err.message}`);
    // Non-critical — don't throw
  }
};

// ─── Booking Confirmation Email ────────────────────────────────────────────────
export const sendBookingConfirmationEmail = async (booking, user) => {
  try {
    const transporter = createTransporter();
    const visitDate = new Date(booking.bookAt).toLocaleDateString("en-IN", {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
    });

    const body = `
      <h2>Booking Confirmed! 🎉</h2>
      <p>Great news, <strong>${booking.fullName}</strong>! Your visit has been confirmed.</p>
      <div class="info-box">
        <p><strong>📍 Monument/Tour:</strong> ${booking.tourName || "Visit"}</p>
        <p><strong>📅 Visit Date:</strong> ${visitDate}</p>
        <p><strong>👥 Guests:</strong> ${booking.guestSize} ${booking.guestSize === 1 ? "person" : "people"}</p>
        <p><strong>📞 Contact:</strong> ${booking.phone}</p>
        <p><strong>🎫 Booking ID:</strong> <span class="highlight">${booking._id}</span></p>
        ${booking.ticketCode ? `<p><strong>🔑 Ticket Code:</strong> <span class="highlight">${booking.ticketCode}</span></p>` : ""}
      </div>
      <p><strong>Important:</strong> Please carry a valid government-issued photo ID on your visit day.</p>
      <a href="${process.env.CLIENT_URL}/dashboard" class="cta-btn">View My Bookings →</a>
      <p style="margin-top:24px;font-size:13px;color:#888">Have a wonderful visit! — Team Samyati</p>`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: booking.userEmail,
      subject: `Booking Confirmed — ${booking.tourName || "Your Visit"} 🎟️`,
      html: baseTemplate("Booking Confirmed", body),
    });

    logger.info(`Booking confirmation email sent for booking ${booking._id}`);
  } catch (err) {
    logger.error(`Failed to send booking confirmation email: ${err.message}`);
  }
};

// ─── Password Reset Email ──────────────────────────────────────────────────────
export const sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const transporter = createTransporter();
    const resetURL = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    const body = `
      <h2>Reset Your Password 🔐</h2>
      <p>Hi <strong>${user.username}</strong>, we received a request to reset your Samyati password.</p>
      <p>Click the button below to set a new password. This link expires in <strong>10 minutes</strong>.</p>
      <a href="${resetURL}" class="cta-btn">Reset My Password →</a>
      <div class="info-box" style="margin-top:24px">
        <p>If you didn't request a password reset, please ignore this email. Your account is safe.</p>
      </div>
      <p style="font-size:12px;color:#888;margin-top:16px">If the button doesn't work, copy and paste this URL: ${resetURL}</p>`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: "Reset Your Samyati Password (expires in 10 min)",
      html: baseTemplate("Password Reset", body),
    });

    logger.info(`Password reset email sent to ${user.email}`);
  } catch (err) {
    logger.error(`Failed to send password reset email: ${err.message}`);
    throw err; // This one is critical — re-throw
  }
};

// ─── Cancellation Email ────────────────────────────────────────────────────────
export const sendCancellationEmail = async (booking) => {
  try {
    const transporter = createTransporter();
    const body = `
      <h2>Booking Cancelled</h2>
      <p>Your booking has been cancelled successfully.</p>
      <div class="info-box">
        <p><strong>📍 Monument/Tour:</strong> ${booking.tourName || "Visit"}</p>
        <p><strong>🎫 Booking ID:</strong> ${booking._id}</p>
      </div>
      <p>We hope to see you again on Samyati. Book another visit anytime!</p>
      <a href="${process.env.CLIENT_URL}/tours" class="cta-btn">Explore Monuments →</a>`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: booking.userEmail,
      subject: "Booking Cancelled — Samyati",
      html: baseTemplate("Booking Cancelled", body),
    });
  } catch (err) {
    logger.error(`Failed to send cancellation email: ${err.message}`);
  }
};

import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getMyBookings, cancelBooking } from "../services/bookingService";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import "../styles/dashboard.css";

const statusColors = {
  confirmed: "#22c55e",
  pending: "#f59e0b",
  cancelled: "#ef4444",
  used: "#6366f1",
};

const statusLabels = {
  confirmed: "✅ Confirmed",
  pending: "⏳ Pending",
  cancelled: "❌ Cancelled",
  used: "🎫 Used",
};

const BookingCard = ({ booking, onCancel }) => (
  <motion.div
    className="booking-card"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className="booking-card__header">
      <h4>{booking.tourName}</h4>
      <span
        className="booking-status-badge"
        style={{ background: `${statusColors[booking.status]}22`, color: statusColors[booking.status], border: `1px solid ${statusColors[booking.status]}44` }}
      >
        {statusLabels[booking.status]}
      </span>
    </div>
    <div className="booking-card__details">
      <div className="booking-detail">
        <span>📅 Date</span>
        <strong>{new Date(booking.bookAt).toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</strong>
      </div>
      <div className="booking-detail">
        <span>👤 Name</span>
        <strong>{booking.fullName}</strong>
      </div>
      <div className="booking-detail">
        <span>👥 Guests</span>
        <strong>{booking.guestSize}</strong>
      </div>
      <div className="booking-detail">
        <span>🎟️ Ticket</span>
        <strong className="ticket-code">{booking.ticketCode}</strong>
      </div>
    </div>
    {booking.status === "confirmed" && (
      <button
        className="btn-cancel-booking"
        onClick={() => onCancel(booking._id)}
      >
        Cancel Booking
      </button>
    )}
  </motion.div>
);

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getMyBookings({ page, limit: 10 })
      .then(setBookings)
      .catch(() => toast.error("Could not load bookings"))
      .finally(() => setLoading(false));
  }, [user, page]);

  const handleCancel = async (id) => {
    const confirm = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirm) return;
    try {
      await cancelBooking(id);
      toast.success("Booking cancelled successfully");
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: "cancelled" } : b))
      );
    } catch {
      toast.error("Could not cancel booking. Please try again.");
    }
  };

  const filtered = activeTab === "all" ? bookings : bookings.filter((b) => b.status === activeTab);

  if (!user) {
    return (
      <div className="dashboard-empty">
        <h2>🔒 Please log in to view your dashboard</h2>
        <Link to="/login" className="btn-primary">Login</Link>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Hero section */}
      <motion.div
        className="dashboard-hero"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="dashboard-hero__avatar">
          {user.photo ? (
            <img src={user.photo} alt={user.username} />
          ) : (
            <div className="avatar-placeholder">
              {user.username?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <h1>Welcome back, {user.username}! 🙏</h1>
          <p>{user.email}</p>
          <span className="role-badge">{user.role === "admin" ? "🛡️ Admin" : "🧳 Traveller"}</span>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="dashboard-stats">
        {[
          { label: "Total Bookings", value: bookings.length, icon: "🎟️" },
          { label: "Confirmed", value: bookings.filter(b => b.status === "confirmed").length, icon: "✅" },
          { label: "Upcoming", value: bookings.filter(b => b.status === "pending").length, icon: "⏳" },
          { label: "Cancelled", value: bookings.filter(b => b.status === "cancelled").length, icon: "❌" },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            className="stat-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="stat-card__icon">{stat.icon}</div>
            <div className="stat-card__value">{stat.value}</div>
            <div className="stat-card__label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Quick links */}
      <div className="dashboard-quicklinks">
        <Link to="/tours" className="quicklink">🏛️ Browse Tours</Link>
        <Link to="/chat" className="quicklink quicklink--highlight">🤖 Chat with AI</Link>
        <Link to="/tours" className="quicklink">🔍 Discover Monuments</Link>
      </div>

      {/* Bookings section */}
      <div className="dashboard-section">
        <h2>My Bookings</h2>

        {/* Tabs */}
        <div className="booking-tabs">
          {["all", "confirmed", "pending", "cancelled", "used"].map((tab) => (
            <button
              key={tab}
              className={`booking-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your bookings...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-bookings">
            <p>🏜️ No bookings found</p>
            <Link to="/tours" className="btn-primary">Explore Tours</Link>
          </div>
        ) : (
          <div className="bookings-grid">
            {filtered.map((booking) => (
              <BookingCard key={booking._id} booking={booking} onCancel={handleCancel} />
            ))}
          </div>
        )}

        {filtered.length > 0 && (
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
            <span>Page {page}</span>
            <button disabled={filtered.length < 10} onClick={() => setPage((p) => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;


import { useCallback, useEffect, useState } from "react";
import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch bookings from Django backend
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    const token = localStorage.getItem("userAccessToken");

    if (!token) {
      setError("Please log in to view your bookings.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/bookings/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("userAccessToken");
        localStorage.removeItem("userRefreshToken");
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error("Unable to load bookings. Please try again.");
      }

      const data = await response.json();

      setBookings(
        Array.isArray(data) ? data : data.results || []
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cancel a booking
  const cancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    const token = localStorage.getItem("userAccessToken");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/bookings/${bookingId}/cancel/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("userAccessToken");
        localStorage.removeItem("userRefreshToken");
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.error || data.detail || "Unable to cancel booking."
        );
      }

      alert("Booking cancelled successfully!");
      await fetchBookings();

    } catch (err) {
      alert(err.message);
    }
  };

  // Load bookings when page opens
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return (
    <div className="my-bookings-page">

      {/* Page heading */}
      <div className="bookings-heading">
        <span className="bookings-tag">YOUR EVENTS</span>
        <h1>My Bookings 🎟️</h1>
        <p>Manage your tickets and keep track of your events.</p>
      </div>

      <div className="bookings-container">

        {/* Top bar */}
        <div className="bookings-topbar">
          <h2>Booking History</h2>

          <button
            className="refresh-btn"
            onClick={fetchBookings}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </div>

        {/* Loading message */}
        {loading && (
          <p className="booking-message">
            Loading your bookings...
          </p>
        )}

        {/* Error message */}
        {error && (
          <p className="booking-error">{error}</p>
        )}

        {/* Empty bookings */}
        {!loading && !error && bookings.length === 0 && (
          <div className="empty-bookings">
            <div className="empty-icon">🎫</div>
            <h2>No Bookings Yet!</h2>
            <p>
              You haven't booked any events yet.
              Explore events and book your tickets.
            </p>
          </div>
        )}

        {/* Booking cards */}
        {!loading && !error && bookings.map((booking) => {

          const status = String(booking.status || "").toLowerCase();

          return (
            <div
              className="booking-card"
              key={booking.booking_id}
            >

              {/* Card header */}
              <div className="booking-card-header">
                <div>
                  <span className="event-label">
                    EVENT BOOKING
                  </span>

                  <h3>
                    {booking.event_title || "Event"}
                  </h3>
                </div>

                <span className={`booking-status ${status}`}>
                  {booking.status || "Unknown"}
                </span>
              </div>

              {/* Booking details */}
              <div className="booking-details">

                <div>
                  <span>Booking ID</span>
                  <strong>{booking.booking_id}</strong>
                </div>

                <div>
                  <span>Venue</span>
                  <strong>{booking.event_venue || "Not available"}</strong>
                </div>

                <div>
                  <span>Tickets</span>
                  <strong>{booking.quantity}</strong>
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong>
                    ₹{Number(booking.total_price).toLocaleString("en-IN")}
                  </strong>
                </div>

              </div>

              {/* Card footer */}
              <div className="booking-card-footer">

                <small>
                  Booking Date:{" "}
                  {booking.booked_at
                    ? new Date(booking.booked_at).toLocaleString("en-IN")
                    : "Not available"}
                </small>

                {booking.status === "CONFIRMED" && (
                  <button
                    className="cancel-booking-btn"
                    onClick={() => cancelBooking(booking.booking_id)}
                  >
                    Cancel Booking
                  </button>
                )}

              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
}

export default MyBookings;

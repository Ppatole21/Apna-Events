
import { useCallback, useEffect, useState } from "react";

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
        throw new Error(data.error || data.detail || "Unable to cancel booking.");
      }

      alert("Booking cancelled successfully!");
      await fetchBookings();

    } catch (err) {
      alert(err.message);
    }
  };

  // Load bookings when the page opens
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return (
    <div className="my-bookings">
      <h1>My Bookings 🎟️</h1>

      <button onClick={fetchBookings} disabled={loading}>
        {loading ? "Loading..." : "Refresh Bookings"}
      </button>

      {loading && <p>Loading your bookings...</p>}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p>You have no bookings yet.</p>
      )}

      {!loading &&
        !error &&
        bookings.map((booking) => (
          <div className="booking-card" key={booking.booking_id}>
            <h3>{booking.event_title}</h3>

            <p>
              <strong>Booking ID:</strong> {booking.booking_id}
            </p>

            <p>
              <strong>Venue:</strong> {booking.event_venue}
            </p>

            <p>
              <strong>Tickets:</strong> {booking.quantity}
            </p>

            <p>
              <strong>Total Amount:</strong>{" "}
              ₹{Number(booking.total_price).toLocaleString("en-IN")}
            </p>

            <p>
              <strong>Status:</strong> {booking.status}
            </p>

            {booking.status === "CONFIRMED" && (
              <button
                onClick={() => cancelBooking(booking.booking_id)}
              >
                Cancel Booking
              </button>
            )}

            <p>
              <strong>Booking Date:</strong>{" "}
              {new Date(booking.booked_at).toLocaleString("en-IN")}
            </p>
          </div>
        ))}
    </div>
  );
}

export default MyBookings;

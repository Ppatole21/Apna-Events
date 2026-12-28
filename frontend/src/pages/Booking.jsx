
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Booking.css";

function Booking() {
  const location = useLocation();
  const navigate = useNavigate();

  const event = location.state?.event;

  const [quantity, setQuantity] = useState(
    location.state?.quantity || 1
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("userAccessToken");
  const isLoggedIn = Boolean(token);

  if (!event) {
    return (
      <div className="booking-page">
        <div className="booking-not-found">
          <h2>Event Not Found</h2>
          <p>Please select an event before booking.</p>
          <button onClick={() => navigate("/events")}>
            Explore Events
          </button>
        </div>
      </div>
    );
  }

  const price = Number(
    event.unitPrice ??
    String(event.price ?? 0).replace(/[₹,]/g, "")
  );

  const availableTickets = Number(
    event.available_tickets ?? event.availableTickets ?? 0
  );

  const maxTickets = Math.min(10, availableTickets);
  const total = price * quantity;

  const displayDate = event.date
    ? new Date(event.date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "Date not available";

  const eventName = event.name || event.title || "Event";
  const eventImage = event.image || event.image_url;

  function updateQuantity(value) {
    const nextValue = Math.max(
      1,
      Math.min(maxTickets || 1, value)
    );

    setQuantity(nextValue);
    setError("");
  }

  function handleContinueLogin() {
    navigate("/login", {
      state: { event, quantity },
    });
  }

  async function handleConfirmBooking() {
    setError("");

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Please select at least one ticket.");
      return;
    }

    if (quantity > 10 || quantity > availableTickets) {
      setError("Selected ticket quantity is not available.");
      return;
    }

    if (!token) {
      handleContinueLogin();
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/bookings/create/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            event: event.id,
            quantity,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("userAccessToken");
        localStorage.removeItem("userRefreshToken");

        navigate("/login", {
          replace: true,
          state: { event, quantity },
        });

        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.detail ||
          "Unable to complete your booking."
        );
      }

      alert("Your booking has been confirmed successfully!");

      navigate("/my-bookings", { replace: true });

    } catch (err) {
      console.error("Booking Error:", err);
      setError(err.message || "Booking failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="booking-page">

      <div className="booking-heading">
        <span className="booking-eyebrow">YOUR NEXT EXPERIENCE STARTS HERE</span>
        <h1>Complete Your Booking</h1>
        <p>You're just one step away from an unforgettable experience.</p>
      </div>

      <div className="booking-layout">

        <section className="booking-event-card">

          <div className="booking-image-wrapper">
            {eventImage ? (
              <img src={eventImage} alt={eventName} />
            ) : (
              <div className="booking-image-placeholder">
                <span>🎟️</span>
              </div>
            )}

            <span className="booking-image-label">
              EVENT TICKET
            </span>
          </div>

          <div className="booking-event-info">
            <span className="booking-category">
              {event.category || event.category_name || "LIVE EVENT"}
            </span>

            <h2>{eventName}</h2>

            <div className="booking-info-item">
              <span className="booking-info-icon">📅</span>
              <div>
                <small>EVENT DATE</small>
                <strong>{displayDate}</strong>
              </div>
            </div>

            {event.time && (
              <div className="booking-info-item">
                <span className="booking-info-icon">🕒</span>
                <div>
                  <small>EVENT TIME</small>
                  <strong>{event.time}</strong>
                </div>
              </div>
            )}

            {event.venue && (
              <div className="booking-info-item">
                <span className="booking-info-icon">📍</span>
                <div>
                  <small>VENUE</small>
                  <strong>{event.venue}</strong>
                </div>
              </div>
            )}

            <div className="booking-availability">
              <span className="availability-dot"></span>
              {availableTickets} tickets available
            </div>
          </div>
        </section>

        <section className="booking-summary-card">

          <div className="summary-heading">
            <span>BOOKING SUMMARY</span>
            <h2>Your Tickets</h2>
          </div>

          <div className="ticket-price-row">
            <span>Price per ticket</span>
            <strong>₹{price.toLocaleString("en-IN")}</strong>
          </div>

          <div className="quantity-section">
            <label>Number of tickets</label>

            <div className="quantity-selector">
              <button
                type="button"
                onClick={() => updateQuantity(quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease tickets"
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() => updateQuantity(quantity + 1)}
                disabled={quantity >= maxTickets}
                aria-label="Increase tickets"
              >
                +
              </button>
            </div>

            <small>Maximum 10 tickets per booking</small>
          </div>

          <div className="summary-divider"></div>

          <div className="ticket-price-row">
            <span>Ticket subtotal</span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>

          <div className="booking-total">
            <span>Total Amount</span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>

          <p className="booking-tax-note">
            Final amount is calculated using the event ticket price.
          </p>

          {error && (
            <div className="booking-error">
              {error}
            </div>
          )}

          <button
            className="confirm-booking-btn"
            onClick={handleConfirmBooking}
            disabled={
              loading ||
              availableTickets < 1 ||
              quantity < 1 ||
              quantity > maxTickets
            }
          >
            {loading
              ? "Processing Booking..."
              : isLoggedIn
                ? "Confirm Booking →"
                : "Continue to Login →"}
          </button>

          <div className="booking-security">
            <span>🔒</span>
            <p>Your booking details are securely processed.</p>
          </div>

        </section>
      </div>

      <p className="booking-footer-note">
        Thank you for choosing <strong>ApnaEvents</strong>!
      </p>

    </main>
  );
}

export default Booking;

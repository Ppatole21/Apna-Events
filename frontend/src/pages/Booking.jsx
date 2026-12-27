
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
        <h1>Event Not Found</h1>
        <p>Please select an event first.</p>
        <button onClick={() => navigate("/events")}>
          Browse Events
        </button>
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

  const total = price * quantity;

  const maxTickets = Math.min(10, availableTickets);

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

  function handleContinueLogin() {
    navigate("/login", {
      state: {
        event,
        quantity,
      },
    });
  }

  async function handleConfirmBooking() {
    setError("");

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Please select at least one ticket.");
      return;
    }

    if (quantity > 10) {
      setError("You can book a maximum of 10 tickets at a time.");
      return;
    }

    if (quantity > availableTickets) {
      setError("Selected quantity exceeds available tickets.");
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
          state: {
            event,
            quantity,
          },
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

      alert("Booking confirmed successfully!");

      navigate("/my-bookings", {
        replace: true,
      });

    } catch (err) {
      console.error("Booking Error:", err);
      setError(err.message || "Booking failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="booking-page">
      <h1>Book Your Tickets 🎟️</h1>

      <div className="booking-card">
        <img
          src={event.image}
          alt={event.name || event.title}
        />

        <div className="booking-details">
          <h2>{event.name || event.title}</h2>

          <p>
            Category: {event.category || event.category_name || "General"}
          </p>

          <p>Date: {displayDate}</p>

          <h3>
            Ticket Price: ₹{price.toLocaleString("en-IN")}
          </h3>

          <p>Available Tickets: {availableTickets}</p>

          <label htmlFor="ticket-quantity">
            Number of Tickets:
          </label>

          <input
            id="ticket-quantity"
            type="number"
            min="1"
            max={maxTickets}
            value={quantity}
            onChange={(e) => {
              const value = Number(e.target.value);
              setQuantity(value);
              setError("");
            }}
          />

          <p>
            Maximum 10 tickets per booking.
          </p>

          <h2>
            Total Amount: ₹{total.toLocaleString("en-IN")}
          </h2>

          {error && (
            <p className="booking-error">
              {error}
            </p>
          )}

          {!isLoggedIn ? (
            <button onClick={handleContinueLogin}>
              Continue to Login
            </button>
          ) : (
            <button
              onClick={handleConfirmBooking}
              disabled={
                loading ||
                availableTickets < 1 ||
                quantity < 1 ||
                quantity > maxTickets
              }
            >
              {loading ? "Booking..." : "Confirm Booking"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Booking;

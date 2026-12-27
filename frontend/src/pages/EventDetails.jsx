
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./EventDetails.css";

// Event images
const eventImages = {
  "BTS concert": "https://th.bing.com/th/id/OIP.-RdpqqqJJEBdx91otX4tawHaE8?w=334&h=223&c=7&r=0&o=7&pid=1.7&rm=3",
  "TXT concert": "https://th.bing.com/th/id/OIP.ICHDdCJtc8NC34w_Ma5zZgHaEK?w=389&h=219&c=7&r=0&o=7&pid=1.7&rm=3",
  "BLACKPINK concert": "https://th.bing.com/th/id/OIP.rDBi8z4dWb8PYLxZaElPmgHaEK?w=346&h=195&c=7&r=0&o=7&pid=1.7&rm=3",
  "K-drama Movie Night": "https://th.bing.com/th/id/OIP.hCoKT7v_vO8L5BbsLK7LlwHaEo?w=350&h=218&c=7&r=0&o=7&pid=1.7&rm=3",
  "Korean Food Festival": "https://th.bing.com/th/id/OIP.LYvSFPzCsrk3rT7EO5JbRAHaEJ?w=304&h=190&c=7&r=0&o=7&pid=1.7&rm=3",
  "Bollywood Music Night": "https://th.bing.com/th/id/OIP.JHRh9a1MD0itgvedUwaq7QHaDt?w=403&h=201&c=7&r=0&o=7&pid=1.7&rm=3",
  "Indian Classical Dance Show": "https://th.bing.com/th/id/OIP.giKHeWaSWJaN4Ixh1Z69JAHaEC?w=403&h=219&c=7&r=0&o=7&pid=1.7&rm=3",
  "Holi Celebration Festival": "https://th.bing.com/th/id/OIP.R0a3WD9RIlARLaIkL74regHaEo?w=297&h=190&c=7&r=0&o=7&pid=1.7&rm=3",
  "Indian Music Concert": "https://th.bing.com/th/id/OIP.0NM4d-LQPmPlANPV6YbeUgHaE8?w=321&h=214&c=7&r=0&o=7&pid=1.7&rm=3",
  "Diwali Celebration Festival": "https://th.bing.com/th/id/OIP.Sz-uopW-qUSlx3OeVlhsiAHaHa?w=218&h=218&c=7&r=0&o=7&pid=1.7&rm=3"
};

// Event locations
const eventCities = {
  "BTS concert": "Seoul, South Korea",
  "TXT concert": "Busan, South Korea",
  "BLACKPINK concert": "Incheon, South Korea",
  "K-drama Movie Night": "Daegu, South Korea",
  "Korean Food Festival": "Jeju, South Korea",
  "Bollywood Music Night": "Mumbai, India",
  "Indian Classical Dance Show": "Chennai, India",
  "Holi Celebration Festival": "Jaipur, India",
  "Indian Music Concert": "Kolkata, India",
  "Diwali Celebration Festival": "Pune, India"
};

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch selected event from backend
  useEffect(() => {
    let isMounted = true;

    async function fetchEvent() {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://127.0.0.1:8000/api/events/${id}/`
        );

        const item = response.data;

        if (!isMounted) return;

        setEvent({
          ...item,
          name: item.title,
          category: item.category_name || "General",
          venue: eventCities[item.title] || item.venue,
          image: eventImages[item.title] || "",
          displayDate: item.date
            ? new Date(item.date + "T00:00:00").toLocaleDateString(
                "en-IN",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                }
              )
            : "Date not available",
          displayPrice: Number(item.price).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
          })
        });

      } catch (err) {
        console.error("Event details error:", err);

        if (isMounted) {
          setError(
            err.response?.status === 404
              ? "Event not found."
              : "Unable to load event details. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchEvent();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Navigate to booking page
  function handleBooking() {
    if (
      !event ||
      !event.is_active ||
      Number(event.available_tickets) <= 0
    ) {
      return;
    }

    navigate("/booking", {
      state: {
        event: {
          ...event,
          price: Number(event.price),
          unitPrice: Number(event.price)
        }
      }
    });
  }

  // Loading screen
  if (loading) {
    return (
      <div className="event-details-page">
        <p>Loading event details...</p>
      </div>
    );
  }

  // Error screen
  if (error || !event) {
    return (
      <div className="event-details-page">
        <h2>{error || "Event not found."}</h2>

        <button
          className="details-back-btn"
          onClick={() => navigate("/events")}
        >
          ← Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="event-details-page">

      {/* Back button */}
      <button
        className="details-back-btn"
        onClick={() => navigate("/events")}
      >
        ← Back to Events
      </button>

      {/* Event details card */}
      <div className="event-details-card">

        {/* Event image */}
        {event.image ? (
          <img
            className="event-details-image"
            src={event.image}
            alt={event.name}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="event-details-image-placeholder">
            Event Image Not Available
          </div>
        )}

        {/* Event information */}
        <div className="event-details-content">

          <h1>{event.name}</h1>

          <p>
            <strong>Category:</strong> {event.category}
          </p>

          <p>
            <strong>Location:</strong> 📍 {event.venue}
          </p>

          <p>
            <strong>Date:</strong> {event.displayDate}
          </p>

          <p>
            <strong>Time:</strong> {event.time || "To be announced"}
          </p>

          <h2>About This Event</h2>

          <p>
            {event.description ||
              "More event information will be announced soon."}
          </p>

          <h2>Ticket Information</h2>

          <h2 className="details-price">
            {event.displayPrice}
          </h2>

          <p>
            <strong>Available Tickets:</strong>{" "}
            {event.available_tickets}
          </p>

          <p>
            <strong>Event Status:</strong>{" "}
            {event.is_active ? "Available" : "Unavailable"}
          </p>

          {/* Booking button */}
          <button
            className="details-book-btn"
            onClick={handleBooking}
            disabled={
              !event.is_active ||
              Number(event.available_tickets) <= 0
            }
          >
            {!event.is_active
              ? "Event Unavailable"
              : Number(event.available_tickets) <= 0
              ? "Sold Out"
              : "Book Tickets"}
          </button>

        </div>
      </div>
    </div>
  );
}

export default EventDetails;

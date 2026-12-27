
import { useEffect, useState } from "react";
import "./Favorites.css";

function Favorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("eventFavorites")) || [];
    } catch {
      return [];
    }
  });

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch events from Django backend
  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/events/"
        );

        if (!response.ok) {
          throw new Error("Unable to load events.");
        }

        const data = await response.json();

        setEvents(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  // Remove an event from favorites
  function removeFavorite(eventId) {
    const updated = favorites.filter(
      (id) => id !== eventId
    );

    setFavorites(updated);

    localStorage.setItem(
      "eventFavorites",
      JSON.stringify(updated)
    );
  }

  // Display only favorite events
  const favoriteEvents = events.filter((event) =>
    favorites.some((id) => String(id) === String(event.id))
  );

  return (
    <div className="favorites-page">
      <h1>♡ My Favorite Events</h1>
      <p>Your saved events are collected here.</p>

      {loading && <p>Loading favorite events...</p>}

      {error && (
        <p className="booking-error">{error}</p>
      )}

      {!loading && !error && favoriteEvents.length === 0 && (
        <div className="empty-favorites">
          <h2>No favorite events yet! ♡</h2>
          <p>
            Visit the Events page and click the heart to save an event.
          </p>
        </div>
      )}

      {!loading && !error && favoriteEvents.length > 0 && (
        <div className="favorites-container">
          {favoriteEvents.map((event) => (
            <div className="favorite-card" key={event.id}>
              {event.image && (
                <img
                  src={event.image}
                  alt={event.title}
                />
              )}

              <div className="favorite-info">
                <h2>{event.title}</h2>

                <p>
                  Category: {event.category_name || "General"}
                </p>

                <p>Date: {event.date}</p>

                <p>Venue: {event.venue}</p>

                <h3>
                  ₹{Number(event.price).toLocaleString("en-IN")}
                </h3>

                <button
                  onClick={() => removeFavorite(event.id)}
                >
                  Remove from Favorites ♥
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorites;

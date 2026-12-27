
import { useEffect, useState } from "react";
import "./Favorites.css";

function Favorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("eventFavorites") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    function updateFavorites() {
      try {
        setFavorites(
          JSON.parse(localStorage.getItem("eventFavorites") || "[]")
        );
      } catch {
        setFavorites([]);
      }
    }

    window.addEventListener("storage", updateFavorites);

    return () => window.removeEventListener("storage", updateFavorites);
  }, []);

  function removeFavorite(eventId) {
  const updatedFavorites = favorites.filter(
    (event) => event.id !== eventId
  );

  setFavorites(updatedFavorites);
  localStorage.setItem("eventFavorites", JSON.stringify(updatedFavorites));

  window.dispatchEvent(new Event("favoritesUpdated"));
}

  return (
    <div className="favorites-page">
      <h1>♡ My Favorite Events</h1>
      <p>Your saved events are collected here.</p>

      {favorites.length === 0 ? (
        <div className="empty-favorites">
          <h2>No favorite events yet! ♡</h2>
          <p>Visit the Events page and click the heart to save an event.</p>
        </div>
      ) : (
        <div className="favorites-container">
          {favorites.map((event) => (
            <div className="favorite-card" key={event.id}>
              <img src={event.image} alt={event.name} />

              <div className="favorite-info">
                <h2>{event.name}</h2>
                <p>Category: {event.category}</p>
                <p>Date: {event.date}</p>
                <h3>{event.price}</h3>

                <button onClick={() => removeFavorite(event.id)}>
                  Remove from Favorites ❤️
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

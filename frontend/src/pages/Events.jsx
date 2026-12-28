
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Events.css";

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

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");

  // Fetch events from Django API
  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/api/events/"
        );

        const apiEvents = response.data
          .filter((item) => eventImages[item.title])
          .map((item) => ({
            ...item,
            name: item.title,
            venue: eventCities[item.title] || item.venue,
            category: item.category_name || "General",

            displayDate: new Date(
              item.date + "T00:00:00"
            ).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
            }),

            displayPrice: Number(item.price).toLocaleString(
              "en-IN",
              {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
              }
            ),

            image: eventImages[item.title]
          }));

        setEvents(apiEvents);

        // Restore saved favorites
        const saved = JSON.parse(
          localStorage.getItem("eventFavorites") || "[]"
        );

        const savedTitles = saved
          .map((item) => {
            if (typeof item === "number") return null;
            return item.name || item.title;
          })
          .filter(Boolean);

        const updatedFavorites = apiEvents.filter((event) =>
          savedTitles.includes(event.title)
        );

        setFavorites(updatedFavorites);

        localStorage.setItem(
          "eventFavorites",
          JSON.stringify(updatedFavorites)
        );

      } catch (err) {
        console.error("Error fetching events:", err);

        setError(
          "Unable to load events. Please check whether the backend server is running."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  // Get unique categories in alphabetical order
  const categories = [
    ...new Set(
      events.map((event) => event.category).filter(Boolean)
    )
  ].sort((a, b) => a.localeCompare(b));

  // Get unique locations in alphabetical order
  const locations = [
    ...new Set(
      events.map((event) => event.venue).filter(Boolean)
    )
  ].sort((a, b) => a.localeCompare(b));

  // Apply all four filters
  const filteredEvents = events.filter((event) => {
    const price = Number(event.price);
    const venue = (event.venue || "").toLowerCase();

    const matchesRegion =
      selectedRegion === "All" ||
      (selectedRegion === "Korean" &&
        venue.includes("south korea")) ||
      (selectedRegion === "Indian" &&
        venue.includes("india"));

    const matchesCategory =
      selectedCategory === "All" ||
      event.category === selectedCategory;

    const matchesLocation =
      selectedLocation === "All" ||
      event.venue === selectedLocation;

    let matchesPrice = true;
    
    
    if (selectedPrice === "Free") {
  matchesPrice = price === 0;
} else if (selectedPrice === "Under 5,000") {
  matchesPrice = price > 0 && price < 5000;
} else if (selectedPrice === "5,000-10,000") {
  matchesPrice = price >= 5000 && price <= 10000;
} else if (selectedPrice === "10,000-25,000") {
  matchesPrice = price > 10000 && price <= 25000;
} else if (selectedPrice === "25,000-50,000") {
  matchesPrice = price > 25000 && price <= 50000;
} else if (selectedPrice === "Above 50,000") {
  matchesPrice = price > 50000;
}

    return (
      matchesRegion &&
      matchesCategory &&
      matchesLocation &&
      matchesPrice
    );
  });

  // Reset all filters
  function resetFilters() {
    setSelectedRegion("All");
    setSelectedCategory("All");
    setSelectedLocation("All");
    setSelectedPrice("All");
  }

  // Add or remove favorites
  function toggleFavorite(event) {
    const alreadySaved = favorites.some(
      (item) => item.id === event.id
    );

    const updatedFavorites = alreadySaved
      ? favorites.filter((item) => item.id !== event.id)
      : [...favorites, event];

    setFavorites(updatedFavorites);

    localStorage.setItem(
      "eventFavorites",
      JSON.stringify(updatedFavorites)
    );

    window.dispatchEvent(new Event("favoritesUpdated"));
  }

  // Navigate to Event Details page
  function handleViewDetails(event) {
    navigate(`/event-details/${event.id}`);
  }

  // Navigate to booking page
  function handleBooking(event) {
    navigate("/booking", {
      state: {
        event: {
          ...event,
          price: event.displayPrice,
          unitPrice: Number(event.price)
        }
      }
    });
  }

  if (loading) {
    return <div className="events-page">Loading events...</div>;
  }

  if (error) {
    return <div className="events-page">{error}</div>;
  }

  return (
    <div className="events-page">

      <h1>Korean & Indian Events 💜</h1>

      {/* EVENT FILTERS */}
      <div className="event-filters">

        <div className="filter-group">
          <label>Region</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Korean">Korean</option>
            <option value="Indian">Indian</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Location</label>
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
          >
            <option value="All">All</option>
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Ticket Price</label>
          <select
            value={selectedPrice}
            onChange={(e) => setSelectedPrice(e.target.value)}
          >
            <option value="All">All</option>
<option value="Free">Free</option>
<option value="Under 5,000">Under ₹5,000</option>
<option value="5,000-10,000">₹5,000 – ₹10,000</option>
<option value="10,000-25,000">₹10,000 – ₹25,000</option>
<option value="25,000-50,000">₹25,000 – ₹50,000</option>
<option value="Above 50,000">Above ₹50,000</option>
          </select>
        </div>

        <button
          className="reset-filter-btn"
          onClick={resetFilters}
        >
          Reset Filters
        </button>

      </div>

      {/* FILTER RESULT COUNT */}
      <p className="filter-result-count">
        Showing {filteredEvents.length} of {events.length} events
      </p>

      {/* EVENT CARDS */}
      <div className="events-container">

        {filteredEvents.length === 0 ? (
          <p className="no-events">
            No events found. Please change your filters.
          </p>
        ) : (
          filteredEvents.map((event) => {
            const isFavorite = favorites.some(
              (item) => item.id === event.id
            );

            return (
              <div className="event-card" key={event.id}>

                <div className="event-image-container">
                  <img src={event.image} alt={event.name} />

                  <button
                    className={`favorite-btn ${
                      isFavorite ? "active" : ""
                    }`}
                    onClick={() => toggleFavorite(event)}
                    aria-label={
                      isFavorite
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                  >
                    {isFavorite ? "❤️" : "♡"}
                  </button>
                </div>

                <div className="event-info">
                  <h2>{event.name}</h2>

                  <p>Category: {event.category}</p>
                  <p>Location: 📍 {event.venue}</p>
                  <p>Date: {event.displayDate}</p>

                  <h3>{event.displayPrice}</h3>

                  {/* View Details Button */}
                  <button
                    className="view-details-btn"
                    onClick={() => handleViewDetails(event)}
                  >
                    View Details
                  </button>

                  {/* Book Now Button */}
                  <button onClick={() => handleBooking(event)}>
                    Book Now
                  </button>
                </div>

              </div>
            );
          })
        )}

      </div>
    </div>
  );
}

export default Events;

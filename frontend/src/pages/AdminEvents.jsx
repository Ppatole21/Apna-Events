
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminEvents.css";

function AdminEvents() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const adminUsername =
    localStorage.getItem("adminUsername") || "Administrator";

  const token = localStorage.getItem("adminAccessToken");

  const emptyForm = {
    category: "",
    title: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    price: "",
    capacity: "",
    available_tickets: ""
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    fetchEvents();
  }, []);

  // Fetch active events
  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        "http://127.0.0.1:8000/api/events/",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setEvents(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add or update event
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const data = {
      ...form,
      category: form.category ? Number(form.category) : null,
      price: Number(form.price),
      capacity: Number(form.capacity),
      available_tickets: Number(form.available_tickets)
    };

    try {
      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/events/${editingId}/update/`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setMessage("Event updated successfully!");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/events/create/",
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setMessage("Event created successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await fetchEvents();

    } catch (err) {
      setError(
        JSON.stringify(
          err.response?.data || "Unable to save event."
        )
      );
    }
  };

  // Edit event
  const handleEdit = (event) => {
    setEditingId(event.id);

    setForm({
      category: event.category || "",
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      venue: event.venue,
      price: event.price,
      capacity: event.capacity,
      available_tickets: event.available_tickets
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Deactivate event
  const handleDeactivate = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this event?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/events/${eventId}/deactivate/`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage("Event deactivated successfully!");
      await fetchEvents();

    } catch (err) {
      setError("Unable to deactivate event.");
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
  };

  // Filter events
  const filteredEvents = events.filter((event) =>
    `${event.title} ${event.venue} ${event.category_name}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalTickets = events.reduce(
    (total, event) =>
      total + Number(event.available_tickets || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  };

  return (
    <div className="event-management-layout">

      {/* Sidebar */}
      <aside className="event-sidebar">

        <div className="event-sidebar-brand">
          <div className="event-brand-icon">A</div>
          <h2>ApnaEvents</h2>
        </div>

        <p className="event-sidebar-label">MAIN MENU</p>

        <nav className="event-sidebar-nav">

          <button onClick={() => navigate("/admin/dashboard")}>
            <span>▦</span>
            Dashboard
          </button>

          <button className="selected">
            <span>◷</span>
            Manage Events
          </button>

          <button onClick={() => navigate("/")}>
            <span>⌂</span>
            Visit Website
          </button>

        </nav>

        <div className="event-sidebar-bottom">

          <button onClick={() => navigate("/admin/change-password")}>
            <span>⚙</span>
            Change Password
          </button>

          <button
            onClick={() => {
              localStorage.removeItem("adminAccessToken");
              localStorage.removeItem("adminRefreshToken");
              localStorage.removeItem("adminUsername");
              navigate("/admin/login", { replace: true });
            }}
          >
            <span>↪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="event-management-main">

        {/* Topbar */}
        <header className="event-management-topbar">

          <div>
            <p className="event-breadcrumb">
              Admin Panel / Manage Events
            </p>
            <h1>Event Management</h1>
          </div>

          <div className="event-admin-profile">
            <div className="event-admin-avatar">
              {adminUsername.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{adminUsername}</strong>
              <small>Administrator</small>
            </div>
          </div>

        </header>

        {/* Welcome Banner */}
        <section className="event-management-banner">

          <div>
            <span>APNAEVENTS ADMINISTRATION</span>
            <h2>Manage Your Events</h2>
            <p>
              Create exciting experiences, update event details
              and manage ticket availability.
            </p>
          </div>

          <div className="event-banner-icon">✦</div>

        </section>

        {/* Messages */}
        {message && (
          <div className="event-success-message">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="event-error-message">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="event-overview-grid">

          <div className="event-overview-card">
            <div className="overview-icon purple-icon">▦</div>
            <div>
              <p>Total Active Events</p>
              <h2>{events.length}</h2>
              <small>Currently listed events</small>
            </div>
          </div>

          <div className="event-overview-card">
            <div className="overview-icon blue-icon">🎟</div>
            <div>
              <p>Available Tickets</p>
              <h2>{totalTickets.toLocaleString("en-IN")}</h2>
              <small>Tickets remaining</small>
            </div>
          </div>

          <div className="event-overview-card">
            <div className="overview-icon orange-icon">✚</div>
            <div>
              <p>Manage Events</p>
              <h2>{events.length}</h2>
              <small>Add or update events</small>
            </div>
          </div>

        </section>

        {/* Add Event Form */}
        <section className="event-form-section">

          <div className="event-section-heading">
            <div>
              <span className="event-section-tag">
                EVENT DETAILS
              </span>

              <h2>
                {editingId ? "Update Event" : "Add New Event"}
              </h2>

              <p>
                Fill in the details below to manage your event.
              </p>
            </div>

            <div className="form-heading-icon">✎</div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="event-form-grid">

              <div className="event-input-group">
                <label>Category ID</label>
                <input
                  type="number"
                  name="category"
                  placeholder="Enter category ID"
                  value={form.category}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="event-input-group">
                <label>Event Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter event title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="event-input-group full-width">
                <label>Event Description</label>
                <textarea
                  name="description"
                  placeholder="Describe your event..."
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="event-input-group">
                <label>Event Date</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="event-input-group">
                <label>Event Time</label>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="event-input-group full-width">
                <label>Event Venue</label>
                <input
                  type="text"
                  name="venue"
                  placeholder="Enter event location"
                  value={form.venue}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="event-input-group">
                <label>Ticket Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  placeholder="Enter ticket price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="event-input-group">
                <label>Total Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  placeholder="Enter total capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="event-input-group">
                <label>Available Tickets</label>
                <input
                  type="number"
                  name="available_tickets"
                  placeholder="Enter available tickets"
                  value={form.available_tickets}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

            </div>

            <div className="event-form-actions">

              <button type="submit" className="save-event-btn">
                {editingId ? "✓ Update Event" : "+ Add Event"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-event-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* Existing Events */}
        <section className="existing-events-section">

          <div className="existing-events-heading">

            <div>
              <span className="event-section-tag">
                YOUR COLLECTION
              </span>

              <h2>Existing Events</h2>
              <p>View and manage your published events.</p>
            </div>

            <span className="event-count">
              {events.length} Events
            </span>

          </div>

          {/* Search */}
          <div className="event-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by event name, venue or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="event-loading">Loading events...</p>
          ) : filteredEvents.length === 0 ? (
            <div className="no-events-message">
              <span>◷</span>
              <h3>No events found</h3>
              <p>Try another search or add a new event.</p>
            </div>
          ) : (

            <div className="managed-events-grid">

              {filteredEvents.map((event) => (

                <article className="managed-event-card" key={event.id}>

                  <div className="managed-event-card-top">
                    <span className="managed-event-category">
                      {event.category_name || "General"}
                    </span>

                    <span className="event-status-active">
                      ● Active
                    </span>
                  </div>

                  <h3>{event.title}</h3>

                  <p className="managed-event-description">
                    {event.description || "Discover this exciting event."}
                  </p>

                  <div className="managed-event-details">

                    <div>
                      <span>📅</span>
                      <p>{formatDate(event.date)}</p>
                    </div>

                    <div>
                      <span>📍</span>
                      <p>{event.venue}</p>
                    </div>

                    <div>
                      <span>🕒</span>
                      <p>{event.time || "Time not available"}</p>
                    </div>

                  </div>

                  <div className="managed-event-footer">

                    <div>
                      <small>Ticket Price</small>
                      <strong>
                        ₹{Number(event.price).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div>
                      <small>Available Tickets</small>
                      <strong>{event.available_tickets}</strong>
                    </div>

                  </div>

                  <div className="managed-event-actions">

                    <button
                      className="edit-event-btn"
                      onClick={() => handleEdit(event)}
                    >
                      ✎ Edit
                    </button>

                    <button
                      className="deactivate-event-btn"
                      onClick={() => handleDeactivate(event.id)}
                    >
                      Deactivate
                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

        <footer className="event-management-footer">
          © 2026 ApnaEvents. Admin Management System.
        </footer>

      </main>

    </div>
  );
}

export default AdminEvents;

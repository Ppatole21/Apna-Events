
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminBookings.css";

function AdminBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const adminUsername =
    localStorage.getItem("adminUsername") || "Administrator";

  useEffect(() => {
    const token = localStorage.getItem("adminAccessToken");

    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    const fetchBookings = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/admin/bookings/",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminAccessToken");
          localStorage.removeItem("adminRefreshToken");
          localStorage.removeItem("adminUsername");
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load bookings.");
        }

        const data = await response.json();
        setBookings(data);
      } catch (err) {
        setError(err.message || "Could not connect to Django.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminAccessToken");
    localStorage.removeItem("adminRefreshToken");
    localStorage.removeItem("adminUsername");
    navigate("/admin/login", { replace: true });
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  return (
    <div className="admin-bookings-layout">

      <aside className="admin-bookings-sidebar">
        <h2>ApnaEvents</h2>

        <p>MAIN MENU</p>

        <button onClick={() => navigate("/admin/dashboard")}>
          Dashboard
        </button>

        <button onClick={() => navigate("/admin/events")}>
          Manage Events
        </button>

        <button className="selected">
          Manage Bookings
        </button>

        <button onClick={() => navigate("/")}>
          Visit Website
        </button>

        <div className="bookings-sidebar-bottom">
          <button onClick={() => navigate("/admin/change-password")}>
            Change Password
          </button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-bookings-main">

        <header className="admin-bookings-header">
          <div>
            <h1>Manage Bookings</h1>
            <p>View and monitor all customer bookings.</p>
          </div>

          <div>
            <strong>{adminUsername}</strong>
            <small> Administrator</small>
          </div>
        </header>

        <section className="admin-bookings-content">
          <h2>All Bookings</h2>

          <p>
            Total Bookings: <strong>{bookings.length}</strong>
          </p>

          {loading && <p>Loading bookings...</p>}

          {error && <p role="alert">Error: {error}</p>}

          {!loading && !error && bookings.length === 0 && (
            <p>No bookings found.</p>
          )}

          {!loading && !error && bookings.length > 0 && (
            <div className="admin-bookings-table-wrapper">
              <table className="admin-bookings-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Event</th>
                    <th>Venue</th>
                    <th>Tickets</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th>Booking Date</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.booking_id}>
                      <td>{booking.booking_id}</td>
                      <td>{booking.username}</td>
                      <td>{booking.email}</td>
                      <td>{booking.event_title}</td>
                      <td>{booking.event_venue}</td>
                      <td>{booking.quantity}</td>
                      <td>{formatMoney(booking.total_price)}</td>
                      <td>
                        <span
                          className={`booking-status ${
                            booking.status === "CONFIRMED"
                              ? "confirmed"
                              : "cancelled"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        {new Date(booking.booked_at).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="admin-bookings-footer">
          © 2026 ApnaEvents. Admin Management System.
        </footer>

      </main>
    </div>
  );
}

export default AdminBookings;

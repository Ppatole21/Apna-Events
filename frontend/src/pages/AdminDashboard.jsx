
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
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

    const fetchDashboardData = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/admin/dashboard-stats/",
          {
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
          throw new Error("Unable to load dashboard statistics.");
        }

        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err.message || "Could not connect to Django.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminAccessToken");
    localStorage.removeItem("adminRefreshToken");
    localStorage.removeItem("adminUsername");
    navigate("/admin/login", { replace: true });
  };

  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-logo">A</div>
          <h2>ApnaEvents</h2>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="admin-nav">
          <button className="nav-item active">
            <span>⌂</span> Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/events")}
          >
            <span>▣</span> Manage Events
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/admin/bookings")}
          >
            <span>▤</span> Manage Bookings
          </button>

          <button className="nav-item" onClick={() => navigate("/")}>
            <span>⌕</span> Visit Website
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => navigate("/admin/change-password")}
          >
            <span>⚙</span> Change Password
          </button>

          <button
            className="nav-item logout-item"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h2>Admin Dashboard</h2>
            <p>Manage your events and monitor bookings.</p>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">
              {adminUsername.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{adminUsername}</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <p>APNAEVENTS ADMIN PANEL</p>
            <h1>Welcome Back, Administrator!</h1>
            <span>
              Here's an overview of your event booking system.
            </span>
          </div>
          <div className="welcome-icon">🎉</div>
        </section>

        {error && <p role="alert">Error: {error}</p>}

        {loading && <p>Loading dashboard statistics...</p>}

        {stats && !loading && (
          <>
            <section className="dashboard-section">
              <h2>Dashboard Statistics</h2>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple">🎪</div>
                  <p>Total Events</p>
                  <h2>{stats.total_events}</h2>
                  <small>All events</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">✓</div>
                  <p>Active Events</p>
                  <h2>{stats.active_events}</h2>
                  <small>Currently active</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">×</div>
                  <p>Inactive Events</p>
                  <h2>{stats.inactive_events}</h2>
                  <small>Deactivated events</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">🎟</div>
                  <p>Available Tickets</p>
                  <h2>{stats.available_tickets}</h2>
                  <small>Tickets remaining</small>
                </div>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>Booking Statistics</h2>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple">▤</div>
                  <p>Total Bookings</p>
                  <h2>{stats.total_bookings}</h2>
                  <small>All customer bookings</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">✓</div>
                  <p>Confirmed Bookings</p>
                  <h2>{stats.confirmed_bookings}</h2>
                  <small>Successful bookings</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">×</div>
                  <p>Cancelled Bookings</p>
                  <h2>{stats.cancelled_bookings}</h2>
                  <small>Cancelled reservations</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">₹</div>
                  <p>Total Revenue</p>
                  <h2>{formatCurrency(stats.total_revenue)}</h2>
                  <small>Booking revenue</small>
                </div>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>Users and Visitor Details</h2>

              <div className="stats-grid">
                <div className="stat-card">
                  <p>Total Users</p>
                  <h2>{stats.total_users}</h2>
                </div>

                <div className="stat-card">
                  <p>Total Visits</p>
                  <h2>{stats.total_visits}</h2>
                </div>

                <div className="stat-card">
                  <p>Today's Visits</p>
                  <h2>{stats.today_visits}</h2>
                </div>

                <div className="stat-card">
                  <p>Unique Visitors</p>
                  <h2>{stats.unique_visitors}</h2>
                </div>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>Popular Pages</h2>

              <div className="popular-pages">
                {stats.popular_pages?.map((page, index) => (
                  <p key={page.page_visited}>
                    <span>
                      {index + 1}. {page.page_visited}
                    </span>
                    <strong>{page.total} visits</strong>
                  </p>
                ))}
              </div>
            </section>
          </>
        )}

        <section className="dashboard-section">
          <h2>Quick Actions</h2>

          <div className="quick-actions">
            <button onClick={() => navigate("/admin/events")}>
              <span>🎪</span>
              <div>
                <strong>Manage Events</strong>
                <small>Create and update events</small>
              </div>
              <b>›</b>
            </button>

            <button onClick={() => navigate("/admin/bookings")}>
              <span>🎟</span>
              <div>
                <strong>Manage Bookings</strong>
                <small>View customer bookings</small>
              </div>
              <b>›</b>
            </button>

            <button onClick={() => navigate("/")}>
              <span>🌐</span>
              <div>
                <strong>Visit Website</strong>
                <small>Open the ApnaEvents website</small>
              </div>
              <b>›</b>
            </button>
          </div>
        </section>

        <footer className="admin-footer">
          © 2026 ApnaEvents. Admin Management System.
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/admin/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Invalid admin username or password."
        );
      }

      if (!data.access || !data.refresh) {
        throw new Error("Authentication tokens were not received.");
      }

      localStorage.setItem("adminAccessToken", data.access);
      localStorage.setItem("adminRefreshToken", data.refresh);
      localStorage.setItem(
        "adminUsername",
        data.username || username.trim()
      );

      navigate("/admin/dashboard", { replace: true });

    } catch (err) {
      console.error("Admin Login Error:", err);

      if (err instanceof TypeError) {
        setError(
          "Cannot connect to Django. Check that the backend is running and CORS is configured."
        );
      } else {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-logo">A</div>

        <h1>ApnaEvents</h1>

        <p className="admin-login-subtitle">
          Administrator Portal
        </p>

        <h2>Welcome Back!</h2>

        <p className="admin-login-description">
          Sign in to manage your events and bookings.
        </p>

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <input
            type="text"
            placeholder="Enter admin username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="admin-login-error">{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="admin-login-footer">
          ApnaEvents Admin Management System
        </p>

      </div>
    </div>
  );
}

export default AdminLogin;

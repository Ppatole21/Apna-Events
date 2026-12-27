
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Send login details to Django
      const response = await fetch(
        "http://127.0.0.1:8000/api/user/login/",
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
          data.error || data.detail || "Invalid username or password."
        );
      }

      if (!data.access || !data.refresh) {
        throw new Error("Login tokens were not received.");
      }

      // Verify user profile
      const profileResponse = await fetch(
        "http://127.0.0.1:8000/api/user/profile/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${data.access}`,
            "Content-Type": "application/json",
          },
        }
      );

      const profile = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(
          profile.error || "Unable to verify your user profile."
        );
      }

      // Store user authentication details
      localStorage.setItem("userAccessToken", data.access);
      localStorage.setItem("userRefreshToken", data.refresh);
      localStorage.setItem("userUsername", profile.username);
      localStorage.setItem("userId", profile.id);

      // Notify other components about login
      window.dispatchEvent(new Event("authChanged"));

      // Return to the selected booking after login
      const pendingBooking = location.state;

      if (pendingBooking?.event && pendingBooking?.quantity) {
        navigate("/booking", {
          replace: true,
          state: {
            event: pendingBooking.event,
            quantity: pendingBooking.quantity,
            loggedIn: true,
          },
        });
      } else {
        navigate("/my-bookings", {
          replace: true,
        });
      }

    } catch (err) {
      console.error("User Login Error:", err);

      setError(
        err instanceof TypeError
          ? "Cannot connect to the server. Please check Django."
          : err.message || "Login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">A</div>

        <h1>Welcome Back!</h1>
        <p>Login to your ApnaEvents account</p>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="register-text">
          Don't have an account?{" "}
          <Link to="/register">Create Account</Link>
        </p>

        <p>
          Administrator? <Link to="/admin/login">Admin Login</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Login;


import { useState } from "react";
import { Link } from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Forgot password page is working. Email reset functionality will be connected next.");
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h1>ApnaEvents</h1>
        <h2>Forgot Password?</h2>

        <p>
          Enter your registered email address to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">Send Reset Link</button>
        </form>

        <p>
          <Link to="/admin/login">Back to Admin Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;

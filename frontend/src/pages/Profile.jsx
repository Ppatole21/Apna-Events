
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("userAccessToken");

    if (!token) {
      setError("Please log in to view your profile.");
      setLoading(false);
      return;
    }

    async function fetchProfile() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/user/profile/",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.detail || "Unable to load profile."
          );
        }

        setProfile(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="profile">
      <h1>My Profile</h1>

      {error && (
        <div>
          <p>{error}</p>
          <button onClick={() => navigate("/login")}>
            Login
          </button>
        </div>
      )}

      {profile && (
        <div>
          <p><strong>Username:</strong> {profile.username}</p>
          <p><strong>Email:</strong> {profile.email}</p>
          <p><strong>First Name:</strong> {profile.first_name || "Not provided"}</p>
          <p><strong>Last Name:</strong> {profile.last_name || "Not provided"}</p>
          <p>
            <strong>Joined:</strong>{" "}
            {new Date(profile.date_joined).toLocaleDateString()}
          </p>
        </div>
      )}
    </div>
  );
}

export default Profile;


import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";

function Header() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("userAccessToken"))
  );

  const [favoriteCount, setFavoriteCount] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("eventFavorites") || "[]"
      ).length;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    function updateHeader() {
      setIsLoggedIn(
        Boolean(localStorage.getItem("userAccessToken"))
      );

      try {
        setFavoriteCount(
          JSON.parse(
            localStorage.getItem("eventFavorites") || "[]"
          ).length
        );
      } catch {
        setFavoriteCount(0);
      }
    }

    window.addEventListener("storage", updateHeader);
    window.addEventListener("favoritesUpdated", updateHeader);
    window.addEventListener("authChanged", updateHeader);

    return () => {
      window.removeEventListener("storage", updateHeader);
      window.removeEventListener("favoritesUpdated", updateHeader);
      window.removeEventListener("authChanged", updateHeader);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("userAccessToken");
    localStorage.removeItem("userRefreshToken");
    localStorage.removeItem("userUsername");

    window.dispatchEvent(new Event("authChanged"));

    navigate("/login");
  }

  return (
    <header className="header">
      <div className="logo">
        Apna<span>Events</span>
      </div>

      <nav className="navbar">
        <Link to="/">Home</Link>
        <Link to="/events">Events</Link>

        <Link to="/favorites">
          ♡ Favorites
          <span className="favorite-count">{favoriteCount}</span>
        </Link>

        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>

        {isLoggedIn ? (
          <>
            <Link to="/my-bookings">My Bookings</Link>
            <button onClick={handleLogout} className="login-btn">
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="login-btn">
            Login
          </Link>
        )}
      </nav>
    </header>
  );
}

export default Header;


import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import EventDetails from "./pages/EventDetails";

import Header from "./components/Header";

import Home from "./pages/Home";
import Events from "./pages/Events";
import Favorites from "./pages/Favorites";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Normal User Pages
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminEvents from "./pages/AdminEvents";
import AdminBookings from "./pages/AdminBookings";
import ChangePassword from "./pages/ChangePassword";

import "./App.css";

function AppContent() {
  const location = useLocation();
  const lastTrackedPath = useRef("");

  // Track every website page visit
  useEffect(() => {
    const currentPath = location.pathname;

    if (lastTrackedPath.current === currentPath) {
      return;
    }

    lastTrackedPath.current = currentPath;

    let sessionKey = sessionStorage.getItem("visitorSessionKey");

    if (!sessionKey) {
      sessionKey = crypto.randomUUID();
      sessionStorage.setItem("visitorSessionKey", sessionKey);
    }

    fetch("http://127.0.0.1:8000/api/track-visitor/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        session_key: sessionKey,
        page_visited: currentPath,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          console.error("Visitor tracking failed:", response.status);
        }
      })
      .catch((error) => {
        console.error("Visitor tracking error:", error);
      });
  }, [location.pathname]);

  // Hide public header on admin pages
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <div className="app">
      {!isAdminPage && <Header />}

      <Routes>
        {/* Public Website */}
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* User Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Normal User Pages */}
        <Route path="/booking" element={<Booking />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/event-details/:id" element={<EventDetails />} />
        {/* Admin Pages */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/events" element={<AdminEvents />} />
        <Route path="/admin/bookings" element={<AdminBookings />} />
        <Route
          path="/admin/change-password"
          element={<ChangePassword />}
        />
        
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;

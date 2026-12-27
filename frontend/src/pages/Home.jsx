
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="apna-home">
      <style>{`
        .apna-home {
          color: #25213b;
          font-family: Arial, sans-serif;
        }

        .hero {
          min-height: 570px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 60px 20px;
          color: white;
          background:
            linear-gradient(rgba(12, 8, 35, 0.65), rgba(12, 8, 35, 0.75)),
            url("https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1600");
          background-size: cover;
          background-position: center;
        }

        .hero-content {
          max-width: 850px;
        }

        .hero-tag {
          display: inline-block;
          padding: 10px 22px;
          border: 1px solid white;
          border-radius: 30px;
          letter-spacing: 2px;
          font-size: 13px;
          margin-bottom: 25px;
        }

        .hero h1 {
          font-size: 58px;
          margin: 0 0 20px;
          line-height: 1.2;
        }

        .hero h1 span {
          display: block;
          color: #d9a5ff;
          font-size: 70px;
        }

        .hero p {
          font-size: 19px;
          line-height: 1.7;
          margin-bottom: 35px;
        }

        .hero-button {
          display: inline-block;
          padding: 15px 35px;
          border-radius: 30px;
          background: linear-gradient(135deg, #6545ed, #a13cf5);
          color: white;
          text-decoration: none;
          font-weight: bold;
          transition: 0.3s;
        }

        .hero-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 20px #6545ed66;
        }

        .home-section {
          padding: 65px 8%;
          text-align: center;
        }

        .home-section h2 {
          font-size: 32px;
          margin-bottom: 12px;
        }

        .section-description {
          color: #777;
          margin-bottom: 40px;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 25px;
        }

        .feature-card {
          padding: 30px 22px;
          border-radius: 15px;
          background: #f8f5ff;
          transition: 0.3s;
        }

        .feature-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 8px 25px #00000012;
        }

        .feature-icon {
          font-size: 40px;
          margin-bottom: 15px;
        }

        .feature-card h3 {
          margin-bottom: 12px;
          color: #6545ed;
        }

        .feature-card p {
          color: #666;
          line-height: 1.6;
        }

        .home-cta {
          background: #21183e;
          color: white;
          padding: 55px 20px;
          text-align: center;
        }

        .home-cta h2 {
          font-size: 30px;
          margin-bottom: 15px;
        }

        .home-cta p {
          color: #ddd;
          margin-bottom: 25px;
        }

        @media (max-width: 700px) {
          .hero h1 {
            font-size: 38px;
          }

          .hero h1 span {
            font-size: 47px;
          }

          .hero p {
            font-size: 16px;
          }

          .feature-grid {
            grid-template-columns: 1fr;
          }

          .home-section {
            padding: 45px 20px;
          }
        }
      `}</style>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-tag">
            DISCOVER • BOOK • ENJOY
          </div>

          <h1>
            Welcome to
            <span>ApnaEvents</span>
          </h1>

          <p>
            Discover amazing events, explore unforgettable
            experiences, and book your tickets easily.
          </p>

          <Link to="/events" className="hero-button">
            Explore Events →
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="home-section">
        <h2>Why Choose ApnaEvents?</h2>

        <p className="section-description">
          Everything you need for a memorable event experience.
        </p>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">🎉</div>
            <h3>Discover Events</h3>
            <p>
              Explore exciting concerts, festivals, workshops
              and other upcoming events.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎟️</div>
            <h3>Easy Booking</h3>
            <p>
              Select your event, choose your tickets and
              complete your booking easily.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Manage Bookings</h3>
            <p>
              View your bookings, check booking status and
              manage eligible cancellations.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="home-cta">
        <h2>Your Next Experience Starts Here!</h2>

        <p>
          Find your favourite event and make unforgettable memories.
        </p>

        <Link to="/events" className="hero-button">
          Browse Events →
        </Link>
      </section>
    </div>
  );
}

export default Home;

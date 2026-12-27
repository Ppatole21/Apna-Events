
import "./About.css";

function About() {
  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-tag">ABOUT APNAEVENTS</span>
          <h1>
            Every Event Has a Story.<br />
            <span>Make Yours Unforgettable.</span>
          </h1>
          <p>
            Discover exciting experiences, connect with your interests,
            and create memories that last a lifetime.
          </p>
        </div>
      </section>

      {/* Who We Are */}
      <section className="about-section who-section">
        <div className="about-text">
          <span className="section-label">WHO WE ARE</span>
          <h2>Welcome to ApnaEvents!</h2>
          <p>
            ApnaEvents is an event discovery and booking platform created
            for people who love exploring new experiences. From live
            music concerts and cultural festivals to entertainment
            shows, technology events, and social gatherings, we bring
            exciting events together in one place.
          </p>
          <p>
            We believe that events are more than just gatherings.
            They are opportunities to connect, celebrate, learn,
            discover, and create unforgettable memories.
          </p>
        </div>

        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900"
            alt="People enjoying a live music event"
          />
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="mission-section">
        <div className="mission-card">
          <div className="about-icon">🎯</div>
          <h2>Our Mission</h2>
          <p>
            Our mission is to make event discovery simple and enjoyable.
            We aim to connect people with experiences they love through
            an accessible, convenient, and user-friendly platform.
          </p>
        </div>

        <div className="mission-card">
          <div className="about-icon">🌟</div>
          <h2>Our Vision</h2>
          <p>
            Our vision is to become a trusted destination for discovering
            events and experiences, bringing people together through
            entertainment, creativity, culture, and community.
          </p>
        </div>
      </section>

      {/* What We Offer */}
      <section className="offer-section">
        <div className="section-heading">
          <span className="section-label">OUR SERVICES</span>
          <h2>What We Offer</h2>
          <p>Everything you need to discover your next great experience.</p>
        </div>

        <div className="offer-grid">
          <div className="offer-card">
            <div className="about-icon">🎵</div>
            <h3>Explore Events</h3>
            <p>
              Discover music concerts, festivals, cultural programs,
              entertainment shows, and many more exciting events.
            </p>
          </div>

          <div className="offer-card">
            <div className="about-icon">🎟️</div>
            <h3>Easy Booking</h3>
            <p>
              Explore event details and enjoy a convenient,
              user-friendly ticket booking experience.
            </p>
          </div>

          <div className="offer-card">
            <div className="about-icon">❤️</div>
            <h3>Save Favorites</h3>
            <p>
              Save the events you love and find all your preferred
              experiences together in one place.
            </p>
          </div>

          <div className="offer-card">
            <div className="about-icon">📋</div>
            <h3>Booking History</h3>
            <p>
              Keep your booking information organized and easily
              refer to your event plans.
            </p>
          </div>

          <div className="offer-card">
            <div className="about-icon">📱</div>
            <h3>Responsive Design</h3>
            <p>
              Enjoy a smooth browsing experience on desktops,
              tablets, and mobile devices.
            </p>
          </div>

          <div className="offer-card">
            <div className="about-icon">✨</div>
            <h3>Discover Experiences</h3>
            <p>
              Find new interests, explore different activities,
              and make every occasion special.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-section">
        <div className="section-heading">
          <span className="section-label">WHY APNAEVENTS?</span>
          <h2>Why Choose Us?</h2>
        </div>

        <div className="why-grid">
          <div>✓ Easy-to-use platform</div>
          <div>✓ Wide range of events</div>
          <div>✓ Simple event discovery</div>
          <div>✓ Convenient favorites list</div>
          <div>✓ Modern and responsive design</div>
          <div>✓ User-friendly experience</div>
        </div>
      </section>

      {/* Closing Section */}
      <section className="about-bottom">
        <h2>Find It. Feel It. Live It.</h2>
        <p>
          Your next unforgettable experience starts with ApnaEvents.
          Discover something exciting today!
        </p>
      </section>

    </div>
  );
}

export default About;

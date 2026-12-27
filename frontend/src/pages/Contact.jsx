
import "./Contact.css";

function Contact() {
  function handleSubmit(event) {
    event.preventDefault();

    alert("Thank you for contacting ApnaEvents! We appreciate your message.");

    event.target.reset();
  }

  return (
    <div className="contact-page">
      <div className="contact-heading">
        <h1>Contact Us</h1>
        <p>Have a question? We'd love to hear from you.</p>
      </div>

      <div className="contact-container">
        <div className="contact-info">
          <h2>Get In Touch</h2>

          <p>
            We are here to help you with your event bookings.
          </p>

          <p>
            <strong>Email:</strong> support@apnaevents.com
          </p>

          <p>
            <strong>Phone:</strong> +91 9876543210
          </p>

          <p>
            <strong>Location:</strong> India
          </p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>Send Us a Message</h2>

          <input
            type="text"
            placeholder="Your Name"
            required
          />

          <input
            type="email"
            placeholder="Your Email"
            required
          />

          <input
            type="text"
            placeholder="Subject"
            required
          />

          <textarea
            placeholder="Write your message..."
            rows="5"
            required
          ></textarea>

          <button type="submit">Send Message</button>
        </form>
      </div>
    </div>
  );
}

export default Contact;

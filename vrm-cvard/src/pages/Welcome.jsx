import React, { useEffect, useState } from 'react';
import Header from '../components/Header';

const Welcome = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [customerTestimonials, setCustomerTestimonials] = useState([]);
  const [reviewSlide, setReviewSlide] = useState(0);
  const [reviewTrackIndex, setReviewTrackIndex] = useState(1);
  const [isReviewTrackResetting, setIsReviewTrackResetting] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState(false);
  const reviewPointerStartXRef = React.useRef(0);

  const formatReviewDate = (dateValue) => {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return dateValue;
    return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  };

  useEffect(() => {
    fetch('/api/reviews')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load reviews');
        return response.json();
      })
      .then((reviews) => {
        setCustomerTestimonials(reviews);
        setReviewSlide(0);
        setReviewTrackIndex(1);
      })
      .catch((error) => {
        console.error('Unable to load reviews:', error);
        setReviewsError(true);
      })
      .finally(() => setReviewsLoading(false));
  }, []);

  const testimonials = customerTestimonials;
  const reviewsPerSlide = 6;
  const reviewSlides = Array.from(
    { length: Math.ceil(testimonials.length / reviewsPerSlide) },
    (_, slideIndex) => testimonials.slice(
      slideIndex * reviewsPerSlide,
      (slideIndex + 1) * reviewsPerSlide,
    ),
  );

  // Clone the last and first slides so moving past either edge keeps the
  // swipe direction continuous. The track is reset invisibly after the
  // transition reaches a cloned slide.
  const reviewTrackSlides = reviewSlides.length > 1
    ? [reviewSlides[reviewSlides.length - 1], ...reviewSlides, reviewSlides[0]]
    : reviewSlides;

  const moveReviewSlide = (direction) => {
    if (reviewSlides.length < 2) return;
    setReviewSlide((currentSlide) => (
      (currentSlide + direction + reviewSlides.length) % reviewSlides.length
    ));
    setReviewTrackIndex((currentIndex) => currentIndex + direction);
  };

  const handleReviewTrackTransitionEnd = () => {
    if (reviewSlides.length < 2) return;

    if (reviewTrackIndex === 0 || reviewTrackIndex === reviewSlides.length + 1) {
      setIsReviewTrackResetting(true);
      setReviewTrackIndex(reviewTrackIndex === 0 ? reviewSlides.length : 1);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsReviewTrackResetting(false));
      });
    }
  };

  const goToReviewSlide = (slideIndex) => {
    setReviewSlide(slideIndex);
    setReviewTrackIndex(slideIndex + 1);
  };

  const handleReviewPointerStart = (event) => {
    reviewPointerStartXRef.current = event.clientX;
  };

  const handleReviewPointerEnd = (event) => {
    const deltaX = reviewPointerStartXRef.current - event.clientX;
    if (Math.abs(deltaX) > 50) moveReviewSlide(deltaX > 0 ? 1 : -1);
  };

  const services = [
    { name: 'Entry Level Resume', price: '₹499' },
    { name: 'Professional Resume', price: '₹799' },
    { name: 'Executive Resume', price: '₹1299' },
    { name: 'ATS Optimized Resume', price: '₹999' },
    { name: 'Cover Letter', price: '₹399' },
    { name: 'LinkedIn Profile Optimization', price: '₹599' }
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Create WhatsApp message
    const message = `Hi! I'm interested in your resume services.%0A%0AName: ${formData.name}%0AEmail: ${formData.email}%0APhone: ${formData.phone}%0AMessage: ${formData.message}`;
    window.open(`https://wa.me/918128530118?text=${message}`, '_blank');
  };

  return (
    <div className="welcome-page" id="home">
      <Header />

      {/* Welcome Hero Section */}
      <div className="welcome-hero">
        <div className="welcome-hero-content">
          <h1 className="welcome-title">
            Welcome to <span className="welcome-highlight">Vindhyachal Resume Maker</span>
          </h1>
          <p className="welcome-subtitle">
            Transform Your Career with Professional Resume Services
          </p>
          <p className="welcome-description">
            We specialize in crafting ATS-optimized resumes that help you stand out in today's competitive job market.
            From entry-level to executive positions, we've got you covered with personalized, professional resume solutions.
          </p>
          <div className="welcome-stats">
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Happy Clients</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">95%</div>
              <div className="stat-label">Success Rate</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">24hrs</div>
              <div className="stat-label">Quick Delivery</div>
            </div>
          </div>
        </div>
      </div>

      <div className="welcome-container" id="services">
        {/* Left Column - Services */}
        <div className="services-section">
          <h2 className="section-title">Our Services</h2>
          <div className="services-list">
            {services.map((service, index) => (
              <div key={index} className="service-item">
                <span className="service-name">{service.name}</span>
                <span className="service-price">{service.price}</span>
              </div>
            ))}
          </div>
          <p className="services-note">
            All resumes are ATS-friendly and tailored to Indian and global job markets
          </p>
        </div>

        {/* Right Column - Contact Form */}
        <div className="form-section">
          <h2 className="section-title">Connect With Us</h2>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Enter your name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows="4"
                placeholder="Tell us about your requirements"
              ></textarea>
            </div>

            <button type="submit" className="submit-button">
              Send via WhatsApp
            </button>
          </form>
        </div>
      </div>

      {/* Reviews Section */}
      <div id="reviews" style={{ padding: '40px 20px' }}>
        <h2 className="section-title" style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>Customer Reviews</h2>

        <div
          className="reviews-carousel"
          onPointerDown={handleReviewPointerStart}
          onPointerUp={handleReviewPointerEnd}
          onPointerCancel={handleReviewPointerEnd}
        >
          <div className="reviews-viewport">
            <div
              className="reviews-track"
              onTransitionEnd={handleReviewTrackTransitionEnd}
              style={{
                transform: `translateX(-${reviewTrackIndex * 100}%)`,
                transition: isReviewTrackResetting ? 'none' : undefined,
              }}
            >
              {reviewTrackSlides.map((slide, slideIndex) => (
                <div className="review-slide" key={slideIndex}>
                  <div className="testimonials-grid">
                    {slide.map((testimonial) => (
                      <div key={testimonial._id || `${testimonial.name}-${testimonial.date}`} className="testimonial-card">
                        <div className="testimonial-header">
                          <div className="testimonial-info">
                            <h4 className="testimonial-name">{testimonial.name}</h4>
                            <p className="testimonial-service">{testimonial.service}</p>
                          </div>
                          <div className="testimonial-rating">
                            {[...Array(testimonial.rating)].map((_, starIndex) => (
                              <span key={starIndex} className="star">★</span>
                            ))}
                          </div>
                        </div>
                        <p className="testimonial-text">{testimonial.review}</p>
                        <p className="testimonial-date">{formatReviewDate(testimonial.date)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {reviewsLoading && <p className="reviews-status">Loading reviews...</p>}
        {reviewsError && (
          <p className="reviews-status">Reviews temporarily unavailable. Please try again shortly.</p>
        )}

        {!reviewsLoading && !reviewsError && reviewSlides.length > 1 && (
          <div className="review-dots" aria-label="Review slides">
            {reviewSlides.map((_, slideIndex) => (
              <button
                key={slideIndex}
                type="button"
                className={`review-dot ${slideIndex === reviewSlide ? 'active' : ''}`}
                onClick={() => goToReviewSlide(slideIndex)}
                aria-label={`Go to review slide ${slideIndex + 1}`}
                aria-current={slideIndex === reviewSlide ? 'true' : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {/* Contact Us Footer */}
      <div id="contact" className="contact-footer">
        <div className="contact-content">
          <h2 className="section-title contact-main-title">Contact Us</h2>

          <div className="contact-grid">
            <div className="contact-info-card">
              <h3 className="contact-card-title">Contact Information</h3>
              <div className="contact-info-columns">
                <div className="contact-column">
                  <h4 className="contact-column-title">Get In Touch</h4>
                  <div className="contact-item">
                    <i className="fas fa-phone"></i>
                    <span>+91 8128530118</span>
                  </div>
                  <div className="contact-item">
                    <i className="fas fa-envelope"></i>
                    <span>info.vindhyachal8@gmail.com</span>
                  </div>
                </div>
                <div className="contact-column">
                  <h4 className="contact-column-title">Our Address</h4>
                  <div className="contact-item">
                    <i className="fas fa-map-marker-alt"></i>
                    <div className="address-block">
                      <span>Vindhyachal Resume Maker</span>
                      <span>Professional Resume Services</span>
                      <span>Serving Globally</span>
                      <span>India</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-info-card">
              <h3 className="contact-card-title">Connect & Collaborate</h3>
              <p className="contact-description">
                We'd love to hear from you! Whether you're looking for professional resume services or want to collaborate,
                feel free to reach out through any of our channels.
              </p>
              <div className="social-icons-row">
                <a href="https://wa.me/918128530118" target="_blank" rel="noopener noreferrer" className="social-circle whatsapp" title="WhatsApp">
                  <i className="fab fa-whatsapp"></i>
                </a>
                <a href="tel:+918128530118" target="_blank" rel="noopener noreferrer" className="social-circle call" title="Call">
                  <i className="fas fa-phone"></i>
                </a>
                <a href="https://instagram.com/vrm.resumes" target="_blank" rel="noopener noreferrer" className="social-circle instagram" title="Instagram">
                  <i className="fab fa-instagram"></i>
                </a>
                <a href="https://linkedin.com/in/yourusername" target="_blank" rel="noopener noreferrer" className="social-circle linkedin" title="LinkedIn">
                  <i className="fab fa-linkedin"></i>
                </a>
                <a href="https://facebook.com/yourpage" target="_blank" rel="noopener noreferrer" className="social-circle facebook" title="Facebook">
                  <i className="fab fa-facebook"></i>
                </a>
                <a href="mailto:info.vindhyachal8@gmail.com" target="_blank" rel="noopener noreferrer" className="social-circle email" title="Email">
                  <i className="fas fa-envelope"></i>
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© 2024 Vindhyachal Resume Maker. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;

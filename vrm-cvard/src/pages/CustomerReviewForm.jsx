import React, { useState } from 'react';

const CustomerReviewForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    serviceOpted: '',
    rating: 0,
    message: '',
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRatingClick = (value) => {
    setFormData({
      ...formData,
      rating: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          service: formData.serviceOpted,
          rating: formData.rating,
          review: formData.message,
        }),
      });

      if (!response.ok) throw new Error('Unable to save review');
      window.location.href = '/#reviews';
    } catch (error) {
      console.error('Unable to save review:', error);
      window.alert('Review save nahi ho paaya. Please try again.');
    }
  };

  return (
    <div className="welcome-page">
      <div className="welcome-hero">
        <div className="welcome-hero-content customer-review-hero-content">
          <div className="form-section" style={{ margin: '0 auto', maxWidth: 720 }}>
            <div className="customer-review-heading">
              <h1>Share Your Feedback</h1>
              <p>
                Your experience matters to us. Tell us how we helped you move one step closer to your dream career.
              </p>
            </div>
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
                <label htmlFor="serviceOpted">Service Opted</label>
                <select
                  id="serviceOpted"
                  name="serviceOpted"
                  value={formData.serviceOpted}
                  onChange={handleInputChange}
                  required
                >
                  <option value="" disabled>
                    Select a service
                  </option>
                  <option value="Entry Level Resume">Entry Level Resume</option>
                  <option value="Professional Resume">Professional Resume</option>
                  <option value="Executive Resume">Executive Resume</option>
                  <option value="ATS Optimized Resume">ATS Optimized Resume</option>
                  <option value="Cover Letter">Cover Letter</option>
                  <option value="LinkedIn Profile Optimization">
                    LinkedIn Profile Optimization
                  </option>
                </select>
              </div>

              <div className="form-group">
                <label>Rate (out of 5)</label>
                <div
                  className="rating-stars"
                  role="radiogroup"
                  aria-label="Rate out of 5"
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`star-button ${
                        formData.rating >= value ? 'active' : ''
                      }`}
                      onClick={() => handleRatingClick(value)}
                      aria-label={`${value} star`}
                      aria-checked={formData.rating === value}
                      role="radio"
                    >
                      ★
                    </button>
                  ))}
                </div>

                {/* Hidden input to allow native form validation for rating */}
                <input
                  className="rating-hidden-input"
                  type="number"
                  id="rating"
                  name="rating"
                  value={formData.rating}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      rating: Number(e.target.value),
                    })
                  }
                  min="1"
                  max="5"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Your Review</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Write your review / feedback"
                />
              </div>

              <button
                type="submit"
                className="submit-button customer-review-submit-button"
              >
                Write a Review
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerReviewForm;


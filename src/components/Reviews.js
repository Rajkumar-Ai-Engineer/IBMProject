import React from 'react';

const Reviews = ({ 
  reviews, 
  onSubmit, 
  selectedRating, 
  hoveredRating, 
  onStarClick, 
  onStarHover, 
  onStarLeave 
}) => {
  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <section className="reviews">
      <div className="container">
        <h2>Reviews</h2>
        <div>
          {reviews.map((review, index) => (
            <blockquote key={index}>
              "{review.text}" - {review.author} 
              <span style={{color:'#ffd700'}}> {renderStars(review.rating)}</span>
            </blockquote>
          ))}
          <form onSubmit={onSubmit}>
            <input 
              type="text" 
              name="reviewerName" 
              placeholder="Your Name" 
              style={{width:'100%', marginBottom:'10px', padding:'8px'}} 
              required 
            />
            <div className="rating" style={{marginBottom:'10px'}}>
              <span>Rating: </span>
              {[1, 2, 3, 4, 5].map(star => (
                <span 
                  key={star}
                  className="star" 
                  style={{
                    color: star <= (hoveredRating || selectedRating) ? '#ffd700' : '#ccc',
                    cursor: 'pointer'
                  }}
                  onClick={() => onStarClick(star)}
                  onMouseEnter={() => onStarHover(star)}
                  onMouseLeave={onStarLeave}
                >
                  ★
                </span>
              ))}
            </div>
            <textarea 
              name="reviewText" 
              placeholder="Share your reviews..." 
              rows="4" 
              style={{width:'100%'}} 
              required
            />
            <br />
            <button type="submit">Submit Review</button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
import React from 'react';

const Feedback = ({ onSubmit }) => {
  return (
    <section className="feedback">
      <div className="container">
        <h2>Feedback</h2>
        <form onSubmit={onSubmit}>
          <textarea 
            name="feedbackText" 
            placeholder="Share your feedback..." 
            rows="4" 
            style={{width:'100%'}}
          />
          <br />
          <button type="submit">Submit Feedback</button>
        </form>
      </div>
    </section>
  );
};

export default Feedback;
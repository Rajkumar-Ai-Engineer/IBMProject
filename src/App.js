import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Gallery from './components/Gallery';
import Lightbox from './components/Lightbox';
import Blog from './components/Blog';
import Feedback from './components/Feedback';
import Reviews from './components/Reviews';
import SuccessStories from './components/SuccessStories';
import Footer from './components/Footer';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [images, setImages] = useState([]);
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    if (user) {
      fetchImages();
      fetchReviews();
    }
  }, [user]);

  const fetchImages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/images');
      const data = await response.json();
      setImages(data);
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/reviews');
      const data = await response.json();
      setReviews(data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('gallery');
  };

  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('gallery');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('login');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const formData = new FormData();
      formData.append('image', file);

      try {
        const response = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        setImages(prev => [data, ...prev]);
        alert('Image uploaded successfully!');
      } catch (error) {
        console.error('Error uploading image:', error);
        alert('Error uploading image');
      }
    }
    e.target.value = '';
  };

  const handleClearImages = async () => {
    if (window.confirm('Are you sure you want to clear all images?')) {
      try {
        await fetch('http://localhost:5000/api/images/clear', {
          method: 'DELETE'
        });
        setImages([]);
        alert('All images cleared successfully!');
      } catch (error) {
        console.error('Error clearing images:', error);
        alert('Error clearing images');
      }
    }
  };

  const openLightbox = (src) => {
    const fullPath = src.startsWith('http') ? src : `http://localhost:5000${src}`;
    setLightboxImage(fullPath);
  };

  const closeLightbox = () => {
    setLightboxImage(null);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    const feedback = e.target.feedbackText.value;
    if (feedback.trim()) {
      try {
        await fetch('http://localhost:5000/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: feedback })
        });
        alert('Thank you for your feedback!');
        e.target.reset();
      } catch (error) {
        alert('Error submitting feedback');
      }
    } else {
      alert('Please enter your feedback.');
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    const review = e.target.reviewText.value;
    const name = e.target.reviewerName.value;

    if (review.trim() && name.trim() && selectedRating > 0) {
      const newReview = {
        text: review,
        author: name,
        rating: selectedRating
      };
      setReviews(prev => [newReview, ...prev]);
      alert('Review added successfully!');
      e.target.reset();
      setSelectedRating(0);
    } else {
      alert('Please fill in all fields and select a rating.');
    }
  };

  const handleStarClick = (rating) => {
    setSelectedRating(rating);
  };

  const handleStarHover = (rating) => {
    setHoveredRating(rating);
  };

  const handleStarLeave = () => {
    setHoveredRating(0);
  };

  const [lightboxImage, setLightboxImage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const renderCurrentPage = () => {
    if (!user) {
      if (showRegister) {
        return (
          <Register
            onRegisterSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => setShowRegister(false)}
          />
        );
      } else {
        return (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setShowRegister(true)}
          />
        );
      }
    }

    switch (currentPage) {
      case 'gallery':
        return (
          <Gallery
            images={images}
            onImageUpload={handleImageUpload}
            onImageClick={openLightbox}
            onClearImages={handleClearImages}
            onLogout={handleLogout}
          />
        );
      case 'blog':
        return <Blog />;
      case 'feedback':
        return <Feedback onSubmit={handleFeedbackSubmit} />;
      case 'reviews':
        return (
          <Reviews
            reviews={reviews}
            onSubmit={handleReviewSubmit}
            selectedRating={selectedRating}
            hoveredRating={hoveredRating}
            onStarClick={handleStarClick}
            onStarHover={handleStarHover}
            onStarLeave={handleStarLeave}
          />
        );
      case 'success':
        return <SuccessStories />;
      default:
        return (
          <Gallery
            images={images}
            onImageUpload={handleImageUpload}
            onImageClick={openLightbox}
            onClearImages={handleClearImages}
            onLogout={handleLogout}
          />
        );
    }
  };

  return (
    <div className="App">
      <Navbar currentPage={currentPage} onPageChange={setCurrentPage} user={user} onLogout={handleLogout} />

      {renderCurrentPage()}

      <Lightbox image={lightboxImage} onClose={closeLightbox} />

      <Footer />
    </div>
  );
}

export default App;

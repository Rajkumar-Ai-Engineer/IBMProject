import React from 'react';

const Lightbox = ({ image, onClose }) => {
  if (!image) return null;

  return (
    <div className="lightbox" onClick={onClose}>
      <span className="close" onClick={onClose}>&times;</span>
      <img className="lightbox-content" src={image} alt="Preview" />
    </div>
  );
};

export default Lightbox;
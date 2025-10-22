import React from 'react';

const Gallery = ({ images, onImageUpload, onImageClick, onClearImages }) => {
  return (
    <section>
      <div className="container">
        <h1>Image Gallery</h1>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
          <input 
            type="file" 
            id="image_input" 
            accept="image/*" 
            onChange={onImageUpload}
          />
          {images.length > 0 && (
            <button 
              onClick={onClearImages}
              style={{
                background: '#dc3545',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Clear All Images
            </button>
          )}
        </div>
        <div className="gallery">
          {images.map((img, index) => (
            <img 
              key={img._id || index}
              src={`http://localhost:5000${img.path}`} 
              alt={img.filename || `Photo ${index + 1}`}
              onClick={() => onImageClick(img.path)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
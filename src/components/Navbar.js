import React from 'react';

const Navbar = ({ currentPage, onPageChange, user, onLogout }) => {
  const navItems = [
    { id: 'gallery', label: 'Gallery' },
    { id: 'blog', label: 'Blog' },
    { id: 'feedback', label: 'Feedback' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'success', label: 'Success Stories' }
  ];

  return (
    <nav style={{
      background: '#333',
      padding: '1rem',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        display: 'flex',
        gap: '2rem',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h2 style={{ color: 'white', margin: 0 }}>Image Gallery</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {user && (
            <>
              <span style={{ color: 'white' }}>Welcome, {user.email}</span>
              <button
                onClick={onLogout}
                style={{
                  background: 'red',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Logout
              </button>
            </>
          )}
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              style={{
                background: currentPage === item.id ? '#007bff' : 'transparent',
                color: 'white',
                border: '1px solid #007bff',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
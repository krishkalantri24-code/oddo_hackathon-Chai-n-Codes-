import React from 'react';

const AppSimple: React.FC = () => {
  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f5f5dc',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#808000', fontSize: '2rem', marginBottom: '20px' }}>
        ODDO Expense Management
      </h1>
      <p style={{ color: '#8b4513', fontSize: '1.2rem', marginBottom: '20px' }}>
        Premium Olive Green & Wood Brown Theme
      </p>
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        border: '1px solid #87a96b',
        boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)'
      }}>
        <h2 style={{ color: '#808000', marginBottom: '15px' }}>✅ Application is Working!</h2>
        <p style={{ color: '#8b4513', lineHeight: '1.6' }}>
          This is a simple test to ensure the basic React application is working properly.
          The premium components with olive green and wood brown theme are ready to use.
        </p>
        <button style={{
          backgroundColor: '#808000',
          color: 'white',
          border: 'none',
          padding: '12px 24px',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: 'pointer',
          marginTop: '20px',
          boxShadow: '0 2px 4px rgba(128, 128, 0, 0.2)',
          transition: 'all 0.3s ease'
        }}>
          Test Button
        </button>
      </div>
    </div>
  );
};

export default AppSimple;

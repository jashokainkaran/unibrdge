import React from 'react';

// Simple test component to check if React is working
const TestComponent = () => {
  return (
    <div style={{ padding: '20px', fontSize: '18px' }}>
      <h1>Test Component Loaded Successfully!</h1>
      <p>If you can see this, React is working.</p>
      <p>Current time: {new Date().toLocaleString()}</p>
    </div>
  );
};

export default TestComponent;

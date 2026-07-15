import React from 'react';

function Home() {
  return (
    <div className="container">
      <h2>Welcome to MERN Stack on Azure</h2>
      <p style={{ marginBottom: '20px', lineHeight: '1.6' }}>
        This is a full-stack MERN (MongoDB, Express, React, Node.js) application 
        deployed on Microsoft Azure.
      </p>

      <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3 style={{ color: '#667eea', marginBottom: '15px' }}>Features:</h3>
        <ul style={{ paddingLeft: '20px', lineHeight: '2' }}>
          <li>✅ RESTful API with Express.js</li>
          <li>✅ MongoDB Atlas integration</li>
          <li>✅ React frontend with routing</li>
          <li>✅ CRUD operations for Users and Data</li>
          <li>✅ Production-ready deployment setup</li>
          <li>✅ Environment variable configuration</li>
        </ul>
      </div>

      <div style={{ background: '#e7f3ff', padding: '20px', borderRadius: '8px' }}>
        <h3 style={{ color: '#0066cc', marginBottom: '15px' }}>Getting Started:</h3>
        <ol style={{ paddingLeft: '20px', lineHeight: '2' }}>
          <li>Navigate to <strong>Users</strong> to manage user data</li>
          <li>Navigate to <strong>Data</strong> to manage application data</li>
          <li>Check the health status indicator at the top</li>
        </ol>
      </div>
    </div>
  );
}

export default Home;

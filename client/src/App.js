import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Users from './components/Users';
import Data from './components/Data';
import Home from './components/Home';
import axios from 'axios';

function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const response = await axios.get('/api/health');
      setHealth(response.data);
    } catch (error) {
      console.error('Health check failed:', error);
      setHealth({ status: 'ERROR', message: 'Server unreachable' });
    }
  };

  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <h1>MERN Stack on Azure</h1>
          <nav className="nav-menu">
            <Link to="/">Home</Link>
            <Link to="/users">Users</Link>
            <Link to="/data">Data</Link>
          </nav>
          {health && (
            <div className={`health-status ${health.status === 'OK' ? 'healthy' : 'unhealthy'}`}>
              Server: {health.status} | Database: {health.database || 'Unknown'}
            </div>
          )}
        </header>

        <main className="App-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/users" element={<Users />} />
            <Route path="/data" element={<Data />} />
          </Routes>
        </main>

        <footer className="App-footer">
          <p>Deployed on Microsoft Azure</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;

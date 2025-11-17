// client/src/App.js

import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut } from 'react-icons/fi'; // Hamburger, X, and Logout icons
import './App.css';

// Import your pages and components
import HomePage from './components/HomePage';
import WardrobeGallery from './components/WardrobeGallery';
import AddItemForm from './components/AddItemForm';
import LaundryPage from './components/LaundryPage';
import LoginPage from './components/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function AppContent() {
  const { user, logout, isAuthenticated } = useAuth();
  const [isNavOpen, setIsNavOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsNavOpen(false);
  };

  return (
    <Router>
      <div className="App">
        
        {/* --- (NEW) HAMBURGER BUTTON --- */}
        {isAuthenticated && (
          <button className="hamburger-btn" onClick={() => setIsNavOpen(!isNavOpen)}>
            {isNavOpen ? <FiX /> : <FiMenu />}
          </button>
        )}

        {/* --- (NEW) SIDENAV --- */}
        {isAuthenticated && (
          <nav className={`sidenav ${isNavOpen ? 'nav-open' : ''}`}>
            <div className="nav-header">
              <h2>My Wardrobe</h2>
              {user && (
                <div className="user-info">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="user-avatar" />
                  ) : (
                    <div className="user-avatar-placeholder">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <span className="user-name">{user.name || 'User'}</span>
                </div>
              )}
            </div>
            {/* Close the nav when a link is clicked */}
            <Link to="/" onClick={() => setIsNavOpen(false)}>Home</Link>
            <Link to="/wardrobe" onClick={() => setIsNavOpen(false)}>My Wardrobe</Link>
            <Link to="/add" onClick={() => setIsNavOpen(false)}>Add New Item</Link>
            <Link to="/laundry" onClick={() => setIsNavOpen(false)}>My Laundry</Link>
            
            <div className="nav-footer">
              <button className="logout-btn" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </div>
          </nav>
        )}

        {/* --- (NEW) MAIN CONTENT AREA --- */}
        {/* This "pushes" over when the nav is open */}
        <main className={`content-area ${isNavOpen && isAuthenticated ? 'content-pushed' : ''}`}>
          <Routes>
            {/* Authentication Routes */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <HomePage user={user} />
              </ProtectedRoute>
            } />
            <Route path="/wardrobe" element={
              <ProtectedRoute>
                <WardrobeGallery />
              </ProtectedRoute>
            } />
            <Route path="/add" element={
              <ProtectedRoute>
                <AddItemForm />
              </ProtectedRoute>
            } />
            <Route path="/laundry" element={
              <ProtectedRoute>
                <LaundryPage />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
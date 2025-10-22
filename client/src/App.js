// client/src/App.js

import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi'; // Hamburger and X icons
import './App.css';

// Import your pages (no change here)
import HomePage from './components/HomePage';
import WardrobeGallery from './components/WardrobeGallery';
import AddItemForm from './components/AddItemForm';
import LaundryPage from './components/LaundryPage';

// --- (NEW) FAKE USER ---
// We'll pass this down to the HomePage
const DUMMY_USER = {
  name: "Swaroop" // Change this to your name
};
// -----------------------

function App() {
  // (NEW) State to control the Sidenav
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <Router>
      <div className="App">
        
        {/* --- (NEW) HAMBURGER BUTTON --- */}
        <button className="hamburger-btn" onClick={() => setIsNavOpen(!isNavOpen)}>
          {isNavOpen ? <FiX /> : <FiMenu />}
        </button>

        {/* --- (NEW) SIDENAV --- */}
        {/* The 'nav-open' class is added/removed by React state */}
        <nav className={`sidenav ${isNavOpen ? 'nav-open' : ''}`}>
          <h2>My Wardrobe</h2>
          {/* Close the nav when a link is clicked */}
          <Link to="/" onClick={() => setIsNavOpen(false)}>Home</Link>
          <Link to="/wardrobe" onClick={() => setIsNavOpen(false)}>My Wardrobe</Link>
          <Link to="/add" onClick={() => setIsNavOpen(false)}>Add New Item</Link>
          <Link to="/laundry" onClick={() => setIsNavOpen(false)}>My Laundry</Link>
        </nav>

        {/* --- (NEW) MAIN CONTENT AREA --- */}
        {/* This "pushes" over when the nav is open */}
        <main className={`content-area ${isNavOpen ? 'content-pushed' : ''}`}>
          <Routes>
            {/* We now pass the user and a 'setIsNavOpen' function to the HomePage */}
            <Route path="/" element={<HomePage user={DUMMY_USER} />} />
            <Route path="/wardrobe" element={<WardrobeGallery />} />
            <Route path="/add" element={<AddItemForm />} />
            <Route path="/laundry" element={<LaundryPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
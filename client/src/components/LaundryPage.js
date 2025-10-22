// client/src/components/LaundryPage.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './LaundryPage.css'; // <-- (NEW) IMPORT YOUR NEW STYLES

function LaundryPage() {
  const [laundryItems, setLaundryItems] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/clothes')
      .then(response => {
        const dirtyClothes = response.data.filter(item => item.wearCount >= 2);
        setLaundryItems(dirtyClothes);
      })
      .catch(error => {
        console.error('Error fetching clothes:', error);
      });
  }, []);

  const handleMarkAsClean = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/clothes/${id}/clean`);
      setLaundryItems(currentItems =>
        currentItems.filter(item => item._id !== id)
      );
    } catch (err) {
      console.error('Error cleaning item:', err);
    }
  };

  // --- (NEW) THIS RETURN BLOCK IS UPDATED WITH CSS CLASSES ---
  return (
    // Add fade-in animation
    <div className="laundry-page-container fade-in"> 
      <h2>Items to Wash</h2>
      
      {laundryItems.length === 0 ? (
        // Add class for the empty message
        <p className="empty-laundry-message">Your laundry basket is empty!</p> 
      ) : (
        // Add class for the grid container
        <div className="laundry-container"> 
          {laundryItems.map(item => (
            // Add class for each item card
            <div key={item._id} className="laundry-item"> 
              <img 
                src={`http://localhost:5000/${item.imageUrl}`} 
                alt={item.name} 
              />
              <h3>{item.name}</h3>
              <p>{item.category}</p>
              <p>Worn: {item.wearCount} time(s)</p>
              <button onClick={() => handleMarkAsClean(item._id)}>
                Mark as Clean
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LaundryPage;
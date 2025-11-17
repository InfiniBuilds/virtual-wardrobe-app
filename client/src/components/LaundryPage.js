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
    <div className="laundry-page-container fade-in" style={{ padding: '40px 30px', maxWidth: '1400px', margin: '0 auto' }}> 
      <h2 style={{ fontSize: '2.2em', marginBottom: '32px', color: '#ffffff' }}>Items to Wash</h2>
      
      {laundryItems.length === 0 ? (
        <div className="empty-wardrobe">
          <h3>🧺 Your laundry basket is empty!</h3>
          <p>All your clothes are clean</p>
        </div>
      ) : (
        <div className="gallery-container"> 
          {laundryItems.map(item => (
            <div key={item._id} className="clothing-item dirty-laundry"> 
              <img 
                src={`http://localhost:5000/${item.imageUrl}`} 
                alt={item.name} 
              />
              <h3>{item.name}</h3>
              <p>Category: {item.category}</p>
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
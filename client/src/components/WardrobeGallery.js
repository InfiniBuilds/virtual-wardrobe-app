// client/src/components/WardrobeGallery.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './WardrobeGallery.css'; // Make sure this line is here

function WardrobeGallery() {
  const [clothes, setClothes] = useState([]);

  // Fetch data
  useEffect(() => {
    axios.get('http://localhost:5000/api/clothes')
      .then(response => {
        setClothes(response.data);
      })
      .catch(error => {
        console.error('Error fetching clothes:', error);
      });
  }, []);

  // "Wear Item" Button Handler
  const handleWearItem = async (id) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/clothes/${id}/wear`);
      const updatedItem = res.data;
      setClothes(currentClothes => 
        currentClothes.map(item => 
          item._id === id ? updatedItem : item
        )
      );
    } catch (err) {
      console.error('Error wearing item:', err);
    }
  };

  return (
    <div>
      <h2>My Wardrobe</h2>
      <div className="gallery-container">
        {clothes.map(item => (
          // This className is DYNAMIC based on React state!
          <div key={item._id} className={`clothing-item ${item.wearCount >= 2 ? 'dirty-laundry' : ''}`}>
            <img 
              src={`http://localhost:5000/${item.imageUrl}`} 
              alt={item.name} 
              // Removed width="100" - let CSS handle it
            />
            <h3>{item.name}</h3>
            <p>{item.category}</p>
            <p>Worn: {item.wearCount} time(s)</p>
            <button onClick={() => handleWearItem(item._id)}>
              I Wore This
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WardrobeGallery;
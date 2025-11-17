// client/src/components/WardrobeGallery.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './WardrobeGallery.css';

function WardrobeGallery() {
  const [clothes, setClothes] = useState([]);
  const navigate = useNavigate();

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
    <div style={{ padding: '40px 30px', maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '2.2em', marginBottom: '32px', color: '#ffffff' }}>My Wardrobe</h2>
      {clothes.length === 0 ? (
        <div className="empty-wardrobe">
          <h3>👔 Your wardrobe is empty</h3>
          <p>Add some clothes to get started!</p>
          <button 
            onClick={() => navigate('/add')}
            style={{
              marginTop: '20px',
              padding: '14px 32px',
              background: 'linear-gradient(135deg, #7B68EE, #9D8FFF)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1.1em',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(123, 104, 238, 0.3)'
            }}
          >
            Add Your First Item
          </button>
        </div>
      ) : (
        <div className="gallery-container">
          {/* Add Item Card */}
          <div className="add-item-card" onClick={() => navigate('/add')}>
            <div className="add-item-icon">+</div>
            <p>Add New Item</p>
          </div>
          
          {/* Existing Clothes */}
          {clothes.map(item => (
            <div key={item._id} className={`clothing-item ${item.wearCount >= 2 ? 'dirty-laundry' : ''}`}>
              <img 
                src={`http://localhost:5000/${item.imageUrl}`} 
                alt={item.name}
              />
              <h3>{item.name}</h3>
              <p>Category: {item.category}</p>
              <p>Worn: {item.wearCount} time(s)</p>
              <button onClick={() => handleWearItem(item._id)}>
                I Wore This
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WardrobeGallery;
// client/src/components/AddItemForm.js

import React, { useState } from 'react';
import axios from 'axios';
import './AddItemForm.css'; // <-- (NEW) IMPORT YOUR NEW STYLES

function AddItemForm() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false); // (NEW) To style the message

  const onFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); // Clear previous message
    setIsError(false);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('category', category);
    formData.append('image', file);

    try {
      const res = await axios.post('http://localhost:5000/api/clothes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      console.log(res.data);
      setMessage('Item added successfully!');
      setIsError(false); // It's a success message
      
      // Clear the form
      setName('');
      setCategory('');
      setFile(null);
      e.target.reset(); 

    } catch (err) {
      console.error(err);
      setMessage('Error adding item. Please try again.');
      setIsError(true); // It's an error message
    }
  };

  // --- (NEW) THIS RETURN BLOCK IS UPDATED WITH CSS CLASSES ---
  return (
    // Add the main form class and animation
    <div className="add-item-form fade-in"> 
      <h2>Add a New Clothing Item</h2>
      <form onSubmit={handleSubmit}>
        {/* Wrap each label/input pair in a div */}
        <div className="form-group">
          <label htmlFor="itemName">Item Name:</label>
          <input 
            type="text" 
            id="itemName" // Add id for label association
            value={name}
            onChange={(e) => setName(e.target.value)} 
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="itemCategory">Category:</label>
          <input 
            type="text" 
            id="itemCategory"
            value={category}
            onChange={(e) => setCategory(e.target.value)} 
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="itemImage">Image:</label>
          <input 
            type="file" 
            id="itemImage"
            onChange={onFileChange} 
            required
          />
        </div>
        <button type="submit">Add Item</button>
      </form>
      
      {/* (NEW) Add dynamic class for message styling */}
      {message && (
        <p className={`form-message ${isError ? 'error' : 'success'}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default AddItemForm;
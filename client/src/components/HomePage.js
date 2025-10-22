// client/src/components/HomePage.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HomePage.css'; // We'll create this file next for animations

// (NEW) Accept the "user" prop from App.js
function HomePage({ user }) {
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [availableClothes, setAvailableClothes] = useState([]);
  const [suggestion, setSuggestion] = useState('');
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState([
    { summary: 'Work Meeting' },
    { summary: 'Gym' }
  ]);
  
  // (NEW) State for the greeting
  const [greeting, setGreeting] = useState('');

  // This useEffect fetches data AND sets the greeting
  useEffect(() => {
    // 1. (NEW) Set Greeting based on time
    const hours = new Date().getHours();
    if (hours < 12) {
      setGreeting('Good Morning');
    } else if (hours < 18) {
      setGreeting('Good Afternoon');
    } else {
      setGreeting('Good Evening');
    }

    // 2. Fetch Weather
    navigator.geolocation.getCurrentPosition(async (position) => {
      // ... (weather fetching logic is the same) ...
      const { latitude, longitude } = position.coords;
      try {
        const res = await axios.get(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );
        setWeather(res.data.current_weather);
        setWeatherLoading(false);
      } catch (err) {
        console.error('Error fetching weather:', err);
        setWeatherLoading(false);
      }
    },
    (err) => {
      console.error('Error getting location:', err);
      setWeatherLoading(false);
    });

    // 3. Fetch Available Clothes
    axios.get('http://localhost:5000/api/clothes')
      .then(response => {
        const cleanClothes = response.data.filter(item => item.wearCount < 2);
        setAvailableClothes(cleanClothes);
      })
      .catch(error => {
        console.error('Error fetching clothes:', error);
      });
      
  }, []); // Runs once on load

  // (NEW) Helper function to create the dynamic greeting text
  const getGreetingText = () => {
    let weatherText = "Loading weather...";
    if (weather) {
      weatherText = `It's currently ${weather.temperature}°C outside.`;
    }
    // Use the fake user's name
    return `${greeting}, ${user.name}! ${weatherText}`;
  };

  // --- handleSuggestOutfit function (no change) ---
  const handleSuggestOutfit = async () => {
    // ... (your AI suggestion logic is the same) ...
    setSuggestionLoading(true);
    setSuggestion('');
    try {
      const res = await axios.post('http://localhost:5000/api/suggest-outfit', {
        weather: weather,
        events: calendarEvents,
        clothes: availableClothes
      });
      setSuggestion(res.data.suggestion);
      setSuggestionLoading(false);
    } catch (err) {
      console.error('Error getting suggestion:', err);
      setSuggestion('Error: Could not get a suggestion.');
      setSuggestionLoading(false);
    }
  };
  
  // --- (NEW) UPDATED RETURN BLOCK ---
  return (
    // "fade-in" class is for animation
    <div className="homepage-container fade-in">
      
      {/* 1. The new dynamic greeting */}
      <h2 className="homepage-greeting">{getGreetingText()}</h2>

      {/* 2. The Calendar Events */}
      <div className="calendar-widget-home">
        <h3>Today's Events (Dummy)</h3>
        <ul>
          {calendarEvents.map((event, index) => (
            <li key={index}>{event.summary}</li>
          ))}
        </ul>
      </div>
      
      {/* 3. The Outfit Suggester (at the bottom) */}
      <div className="suggester-widget-home">
        <h3>Generate Today's Outfit</h3>
        <button onClick={handleSuggestOutfit} disabled={suggestionLoading}>
          {suggestionLoading ? 'Thinking...' : 'Suggest an Outfit'}
        </button>
        
        {suggestion && (
          <div className="suggestion-box-home">
            <h4>Here's your suggestion:</h4>
            <p>{suggestion}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
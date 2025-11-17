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
  const [suggestedItems, setSuggestedItems] = useState([]);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [occasion, setOccasion] = useState('');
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
    if (navigator.geolocation) {
      console.log('Requesting geolocation permission...');
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          console.log('Location obtained:', latitude, longitude);
          try {
            const res = await axios.get(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
            );
            console.log('Weather data:', res.data.current_weather);
            setWeather(res.data.current_weather);
            setWeatherLoading(false);
          } catch (err) {
            console.error('Error fetching weather:', err);
            setWeatherLoading(false);
          }
        },
        (err) => {
          console.error('Geolocation error:', err.code, err.message);
          if (err.code === 1) {
            console.log('Location permission denied by user');
          } else if (err.code === 2) {
            console.log('Location unavailable');
          } else if (err.code === 3) {
            console.log('Location request timeout');
          }
          setWeatherLoading(false);
          // Use IP-based location as fallback
          fetchLocationByIP();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      console.log('Geolocation not supported by browser');
      setWeatherLoading(false);
      fetchLocationByIP();
    }

    // Function to fetch location by IP and then get weather
    async function fetchLocationByIP() {
      try {
        console.log('Fetching location by IP...');
        // Use ipapi.co for IP-based geolocation
        const locationRes = await axios.get('https://ipapi.co/json/');
        const { latitude, longitude, city, country_name } = locationRes.data;
        console.log(`Location from IP: ${city}, ${country_name} (${latitude}, ${longitude})`);
        
        // Fetch weather for this location
        const weatherRes = await axios.get(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );
        setWeather(weatherRes.data.current_weather);
      } catch (err) {
        console.error('Error fetching location by IP:', err);
        // Last resort: use a default location
        console.log('Using default location (New York)');
        try {
          const res = await axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current_weather=true`
          );
          setWeather(res.data.current_weather);
        } catch (err2) {
          console.error('Error fetching default weather:', err2);
        }
      }
    }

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
    let weatherText = "";
    if (weatherLoading) {
      weatherText = "Loading weather...";
    } else if (weather) {
      weatherText = `It's currently ${weather.temperature}°C outside.`;
    } else {
      weatherText = "Weather unavailable.";
    }
    // Use the actual user's name
    const userName = user?.name || 'User';
    return `${greeting}, ${userName}! ${weatherText}`;
  };

  // --- handleSuggestOutfit function ---
  const handleSuggestOutfit = async () => {
    setSuggestionLoading(true);
    setSuggestion('');
    setSuggestedItems([]);
    try {
      // Include occasion if provided
      const eventsToSend = occasion 
        ? [...calendarEvents, { summary: occasion }]
        : calendarEvents;
        
      const res = await axios.post('http://localhost:5000/api/suggest-outfit', {
        weather: weather,
        events: eventsToSend,
        clothes: availableClothes
      });
      setSuggestion(res.data.suggestion);
      setSuggestedItems(res.data.items || []);
      setSuggestionLoading(false);
    } catch (err) {
      console.error('Error getting suggestion:', err);
      setSuggestion('Error: Could not get a suggestion.');
      setSuggestedItems([]);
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
        <h3>Today's Events</h3>
        <ul>
          {calendarEvents.map((event, index) => (
            <li key={index}>{event.summary}</li>
          ))}
        </ul>
      </div>
      
      {/* 3. The Outfit Suggester (at the bottom) */}
      <div className="suggester-widget-home">
        <h3>Generate Today's Outfit</h3>
        
        {/* Optional Occasion Input */}
        <div className="occasion-input-container">
          <input
            type="text"
            placeholder="Special occasion? (e.g., Date Night, Job Interview, Party)"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="occasion-input"
          />
        </div>
        
        <button onClick={handleSuggestOutfit} disabled={suggestionLoading}>
          {suggestionLoading ? 'Thinking...' : 'Suggest an Outfit'}
        </button>
        
        {suggestion && (
          <div className="suggestion-box-home">
            <h4>Here's your suggestion:</h4>
            <p>{suggestion}</p>
            
            {suggestedItems.length > 0 && (
              <div className="suggested-items-grid">
                {suggestedItems.map((item, index) => (
                  <div key={index} className="suggested-item-card">
                    <img 
                      src={`http://localhost:5000/${item.imageUrl}`} 
                      alt={item.name}
                    />
                    <div className="suggested-item-info">
                      <h5>{item.name}</h5>
                      <p>{item.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
// client/src/index.js

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { GoogleOAuthProvider } from '@react-oauth/google';

const root = ReactDOM.createRoot(document.getElementById('root'));

// Get your Client ID from the .env file
const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

// --- (NEW) THIS IS THE TEST! ---
// Let's see if your Client ID is being loaded.
console.log('My Client ID is:', googleClientId);
// -----------------------------

root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
);
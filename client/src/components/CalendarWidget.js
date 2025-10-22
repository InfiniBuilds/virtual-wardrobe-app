// client/src/components/CalendarWidget.js

import React, { useState, useEffect } from 'react'; // <-- Make sure useEffect is imported
import { GoogleLogin, googleLogout } from '@react-oauth/google';
import { gapi } from 'gapi-script';

function CalendarWidget({ onEventsLoaded }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- (NEW) This hook pre-loads the Google client to prevent "Script error" ---
  useEffect(() => {
    function start() {
      // This loads the basic 'client' library
      gapi.load('client', () => {
        console.log('GAPI client loaded.');
      });
    }
    // Load the script
    start();
  }, []); // The empty [] means this runs only ONCE when the component loads
  // ------------------------------------------------------------------------

  // When login is successful:
  const onLoginSuccess = (tokenResponse) => {
    setIsLoggedIn(true);
    // Now that the client is loaded, we can initialize it for the Calendar
    loadGapiClientWithToken(tokenResponse.access_token);
  };

  // Renamed this function for clarity
  const loadGapiClientWithToken = (accessToken) => {
    setLoading(true);
    // Initialize the GAPI client for the Calendar API
    gapi.client.init({
      discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
    }).then(() => {
      // Set the access token so GAPI knows we are logged in
      gapi.client.setToken({ access_token: accessToken });
      // Now, fetch the events
      fetchEvents();
    });
  };

  // Fetch today's events from the user's "primary" calendar
  const fetchEvents = () => {
    const today = new Date();
    const timeMin = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const timeMax = new Date(today.setHours(23, 59, 59, 999)).toISOString();

    gapi.client.calendar.events.list({
      'calendarId': 'primary',
      'timeMin': timeMin,
      'timeMax': timeMax,
      'showDeleted': false,
      'singleEvents': true,
      'maxResults': 10,
      'orderBy': 'startTime'
    }).then(response => {
      setEvents(response.result.items);
      onEventsLoaded(response.result.items); // Send events up to HomePage
      setLoading(false);
    });
  };

  const onLoginError = () => {
    console.error('Login Failed');
  };

  const onLogout = () => {
    googleLogout();
    setIsLoggedIn(false);
    setEvents([]);
  };

  // Render the widget
  return (
    <div className="calendar-widget">
      <h3>Today's Events</h3>
      {!isLoggedIn ? (
        <GoogleLogin onSuccess={onLoginSuccess} onError={onLoginError} scope="https://www.googleapis.com/auth/calendar.readonly" />
      ) : (
        <div>
          <button onClick={onLogout}>Logout</button>
          {loading && <p>Loading events...</p>}
          
          {!loading && events.length === 0 && (
            <p>No events found for today.</p>
          )}

          {!loading && events.length > 0 && (
            <ul>
              {events.map(event => (
                <li key={event.id}>
                  {event.summary} (at {new Date(event.start.dateTime || event.start.date).toLocaleTimeString()})
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default CalendarWidget;
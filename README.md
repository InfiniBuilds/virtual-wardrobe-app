# Virtual Wardrobe App

 A polished MERN app to manage your wardrobe, track wears/laundry, and get AI-powered outfit suggestions based on your weather, events, and optional occasion prompt.

 ## Features
 - **Auth**: Google OAuth 2.0 + Email/Password (with show/hide password). Sessions via express-session.
 - **Wardrobe**: Add items with images, view gallery, mark worn/clean, dashed “+ Add Item” card on gallery.
 - **AI Suggestions**: Gemini-based outfit suggestions with graceful fallback (random outfit using your items). Thumbnails shown below the suggestion.
 - **Weather**: Real-time using browser geolocation. Falls back to IP-based location, then to a safe default.
 - **UI/UX**: Modern dark theme, gradients, animations, responsive layout.

 ## Tech Stack
 - Frontend: React, React Router, axios
 - Backend: Node, Express, Multer (uploads), Passport (Google), bcrypt
 - DB: MongoDB (Mongoose). Has in-memory fallbacks if DB is offline
 - AI: @google/generative-ai (Gemini)

 ## Quick Start
 1) Install
 
 ```bash
 # from project root
 npm --prefix server i
 npm --prefix client i
 ```
 
 2) Configure env (server/.env)
 
 ```env
 # Database
 MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
 # or local: mongodb://localhost:27017/virtualwardrobe

 # OAuth (Google)
 GOOGLE_CLIENT_ID=your_client_id
 GOOGLE_CLIENT_SECRET=your_client_secret

 # AI (Gemini)
 GEMINI_API_KEY=AIzaSy...

 # Sessions / JWT (dev values ok)
 SESSION_SECRET=your-super-secret-session-key
 JWT_SECRET=your-jwt-secret-key
 ```
 
 3) Ensure Google OAuth redirect URIs
 - Authorized origins: `http://localhost:3000`, `http://localhost:5000`
 - Authorized redirect URI: `http://localhost:5000/auth/google/callback`

 4) Run
 
 ```bash
 # Terminal 1
 npm --prefix server start  # runs server at http://localhost:5000

 # Terminal 2
 npm --prefix client start  # runs client at http://localhost:3000
 ```

 ## Authentication
 - Login/Signup with Email + Password (signup has Name, login does not). Eye icon toggles password visibility.
 - Continue with Google button remains available.
 - If MongoDB is unavailable, the app uses an in-memory user store for development so you can still sign up and log in (data resets on server restart).

 ## Outfit Suggestions (AI)
 - Backend route: `POST /api/suggest-outfit` expects `{ weather, events, clothes }`.
 - Uses Gemini (model auto-resolves). If AI fails, server returns a friendly, randomized outfit using your wardrobe.
 - Server test endpoint: `GET /test-gemini` validates API key and connectivity.

 ## Weather
 - Primary: Browser Geolocation (asks for permission, uses exact coordinates).
 - Fallback 1: IP-based location (ipapi.co) → Open-Meteo.
 - Fallback 2: Safe default city.
 - UI shows loading → current temp or “Weather unavailable”.

 ## In-Memory Fallbacks (Dev Convenience)
 - Clothes: When MongoDB is offline, create/read/update work against in-memory arrays so the app stays usable.
 - Users: Email/password auth also falls back to an in-memory store. Restarting the server clears this data.

 ## API Overview (selected)
 - `POST /api/clothes` (multipart form-data: name, category, image)
 - `GET /api/clothes`
 - `PUT /api/clothes/:id/wear`
 - `PUT /api/clothes/:id/clean`
 - `POST /api/auth/signup` | `POST /api/auth/login` | `POST /api/auth/logout`
 - `GET /api/auth/user`
 - `GET /auth/google` → OAuth → `/auth/google/callback`
 - `POST /api/suggest-outfit`

 ## Notes
 - Keep `.env` out of version control.
 - For production, enable HTTPS, secure cookies, set strong secrets, and connect a real DB.

 ---
 
 ## Legacy Project Summary (for reference)
 
 Virtual Wardrobe App - Project Summary
 This project is a full-stack Mongoose-Express-React-Node (MERN) application designed as a virtual wardrobe manager. It allows users to upload images of their clothes, categorize them, track how often they've been worn, manage laundry, and get AI-powered outfit suggestions based on weather and calendar events.

1. Backend Setup (Server)
Initialization: Set up a Node.js project using npm init -y.

Dependencies: Installed express (for the server framework), mongoose (for MongoDB interaction), cors (to allow frontend requests), dotenv (for environment variables), multer (for handling image uploads), axios (for testing API calls), and @google/generative-ai (for the AI).

Database: Created a free MongoDB Atlas cluster, set up a database user, and configured network access.

Connection: Connected the Express server to MongoDB Atlas using mongoose.connect() and stored the connection string securely in a .env file.

Schema: Defined a Mongoose schema (models/clothing.js) for clothing items, including fields like name, category, imageUrl, and wearCount (defaulting to 0).

API Routes (RESTful):

POST /api/clothes: Handles image uploads using multer. Saves the image to an /uploads folder and saves item details (including the file path) to MongoDB.

GET /api/clothes: Fetches all clothing items from MongoDB.

PUT /api/clothes/:id/wear: Increments the wearCount for a specific item.

PUT /api/clothes/:id/clean: Resets the wearCount for a specific item to 0.

POST /api/suggest-outfit: (Backend AI logic) Takes weather, calendar events, and available clothes, constructs a prompt, calls the Google Gemini API, and returns the text suggestion. (Currently using a 'fake' response due to Google Cloud activation issues).

Middleware:

Used express.json() to parse JSON request bodies.

Used cors() to enable requests from the React frontend.

Used express.static('uploads') to serve the uploaded images so the frontend can display them.

Environment Variables: Stored MongoDB connection string and Gemini API key in server/.env.

2. Frontend Setup (Client)
Initialization: Created a React application using npx create-react-app client.

Dependencies: Installed axios (for API calls), react-router-dom (for page navigation), and react-icons (for UI icons).

Component Structure: Created functional components for different parts of the UI:

HomePage: The main dashboard.

WardrobeGallery: Displays all clothing items.

AddItemForm: Form for uploading new items.

LaundryPage: Displays items needing laundry.

(Attempted) CalendarWidget: For Google Calendar integration.

Routing: Implemented client-side routing using react-router-dom in App.js to create a Single Page Application (SPA) feel.

State Management: Used useState hook extensively to manage form inputs, fetched data (clothes, weather), loading states, and UI states (like sidenav open/close).

Data Fetching: Used useEffect hook with axios to fetch data (/api/clothes, weather API) when components load.

Form Handling: Implemented the "Add Item" form using controlled components, FormData (to handle file uploads), and axios.post to send data to the backend.

Dynamic UI: Implemented features like:

Incrementing wearCount via button click (axios.put).

Marking items as clean (axios.put).

Conditionally rendering UI elements (e.g., "laundry empty" message).

Applying dynamic CSS classes based on state (e.g., highlighting dirty clothes).

3. Smart Features & Integrations
Weather: Used the browser's navigator.geolocation API to get coordinates and axios to call the Open-Meteo API, displaying current temperature and wind speed on the HomePage.

Google Calendar (Attempted & Faked):

Set up a Google Cloud Project, enabled the Calendar API, configured OAuth Consent Screen, and created an OAuth Client ID.

Installed @react-oauth/google and gapi-script.

Built a CalendarWidget component with Google Login.

Issue: Ran into persistent "Script error" and "Origin not allowed" issues likely related to Google Cloud configuration/activation delays.

Workaround: Replaced the live calendar with hardcoded "dummy" events in HomePage.js for testing the AI.

AI Outfit Suggester:

Obtained a Gemini API key from AI Studio (later switched to a project-level key).

Added the /api/suggest-outfit route to the backend server.

Updated HomePage.js to fetch available clothes (wearCount < 2), pass weather, events, and clothes to the backend via axios.post, and display the AI's response.

Issue: Ran into 404 Not Found errors for the Gemini model, likely due to Google Cloud billing/API activation issues.

Workaround: Replaced the live AI call in server.js with a hardcoded "fake" suggestion string to demonstrate end-to-end functionality.

4. Styling & Theme
Theme: Implemented a dark, minimalist, fashion-oriented theme using CSS variables (:root) in App.css.

Layout: Changed the main layout to use a hamburger menu (using react-icons) toggling a slide-in sidenav for navigation.

Component Styles: Created separate CSS files (HomePage.css, WardrobeGallery.css, etc.) for each component.

CSS Techniques: Used Flexbox and Grid for layout (gallery-container, dashboard-container), Box Model properties (padding, margin, border, box-shadow), transitions, and basic animations (@keyframes fadeIn).

Responsiveness: Added @media queries to HomePage.css and WardrobeGallery.css to adjust layouts for smaller screens (e.g., stacking dashboard cards, single-column gallery).

5. Version Control
Initialized a Git repository in the main project folder.

Created a .gitignore file to exclude node_modules folders and .env files (containing secrets).

Added, committed, and pushed the entire project (client and server) to a GitHub repository for collaboration.

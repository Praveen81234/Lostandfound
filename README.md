# Parul University Lost & Found System

A web-based lost and found management system with HTML/CSS frontend and Java backend, specifically designed for Parul University campus.

## Project Structure
```
lost-found-project/
├── index.html          # Main HTML page
├── styles.css          # CSS styling with Parul University theme
├── script.js           # Frontend-only JavaScript
├── script-api.js       # API-connected JavaScript
├── LostFoundWeb.java   # Java web server backend
├── images/             # Directory for uploaded images and logo
│   └── parul-logo.svg  # University logo
└── README.md           # This file
```

## Features
- Report lost/found items with image upload
- Campus location selection (Library, Cafeteria, Hostels, etc.)
- Contact information for reporters
- Search items by keyword
- View all records with images
- Close cases
- Parul University branding and colors
- Responsive design
- REST API backend
- Date tracking for all reports

## Running the Project

### Option 1: Frontend Only (No Backend)
1. Open `index.html` in your browser
2. Uses local storage for data

### Option 2: Full Stack (Frontend + Backend)
1. **Compile Java backend:**
   ```bash
   # Download Gson library first
   # Download from: https://repo1.maven.org/maven2/com/google/code/gson/gson/2.8.9/gson-2.8.9.jar
   
   javac -cp "gson-2.8.9.jar" LostFoundWeb.java
   ```

2. **Run Java server:**
   ```bash
   java -cp ".;gson-2.8.9.jar" LostFoundWeb
   ```

3. **Update HTML to use API:**
   - Replace `<script src="script.js"></script>` with `<script src="script-api.js"></script>` in index.html

4. **Open browser:**
   - Navigate to `http://localhost:8080`

## API Endpoints
- `GET /api/items` - Get all items
- `POST /api/items` - Add new item
- `GET /api/search?q=keyword` - Search items
- `POST /api/close` - Close case

## Dependencies
- **Frontend:** Pure HTML/CSS/JavaScript
- **Backend:** Java 8+, Gson library

## New Features Added
- **Image Upload**: Users can upload photos of lost/found items
- **Location Selection**: Predefined campus locations for better organization
- **Contact Information**: Phone numbers for easy communication
- **University Branding**: Parul University colors and logo
- **Enhanced UI**: Better visual design with image previews
- **Date Tracking**: Automatic date recording for all reports

## Browser Compatibility
- Chrome, Firefox, Safari, Edge (modern versions)
- Mobile responsive design
- Image upload supported on all modern browsers

## Notes
- The Java backend includes CORS headers for development
- Sample data is pre-loaded with Parul University context
- Frontend gracefully handles backend connection errors
- Images are stored as base64 data (for demo purposes)
- University logo placeholder included (replace with actual logo)
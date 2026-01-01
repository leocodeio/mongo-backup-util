# MongoDB Backup Utility - Development Plan

## Project Overview
Simple web application to backup/copy data between MongoDB databases via a web interface.

## Tech Stack
- Backend: Node.js, Express.js
- Database: MongoDB
- Frontend: HTML, CSS, JavaScript (Vanilla)
- MongoDB Driver: mongodb

## Architecture

### Backend Components
1. **Express Server** - Main application server
2. **API Endpoints**:
   - `POST /api/backup` - Trigger backup operation
   - `GET /api/status/:jobId` - Check backup status
   - `POST /api/progress` - Receive progress updates via SSE

### Frontend Components
1. **Main Page** - Two URL input fields (source, destination)
2. **Progress Dashboard** - Real-time backup progress
3. **Status Messages** - Success/error feedback

## Implementation Steps

### Phase 1: Project Setup
1. Initialize Node.js project
2. Install dependencies (express, mongodb)
3. Create project structure
   - server.js
   - public/ (html, css, js)
   - routes/

### Phase 2: Backend Development
1. Create Express server setup
2. Implement MongoDB connection handler
3. Build backup logic:
   - Connect to source database
   - Connect to destination database
   - Iterate through all collections
   - Copy documents with progress tracking
4. Implement streaming progress updates
5. Add error handling

### Phase 3: Frontend Development
1. Create index.html with two URL input forms
2. Build progress indicator UI
3. Implement AJAX/Fetch for API calls
4. Add progress bar and status display

### Phase 4: Testing
1. Test with local MongoDB instances
2. Test with cloud MongoDB (Atlas)
3. Handle edge cases (large datasets, connection errors)

### Phase 5: Deployment
1. Prepare for deployment
2. Add environment variable configuration
3. Security considerations (URL validation)

## Key Features
- Progress tracking per collection
- Real-time status updates
- Error handling and retry logic
- Collection filtering option
- Document count display
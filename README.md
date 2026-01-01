# MongoDB Backup Utility

A simple web application to backup/copy data between MongoDB databases via a web interface.

## Features

- Copy all data from one MongoDB database to another
- Real-time progress tracking
- Per-collection document count
- Error handling and status updates
- Clean, responsive web interface

## Installation

1. Install dependencies:
```bash
npm install
```

## Usage

1. Start the server:
```bash
npm start
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Enter your MongoDB connection URLs:
   - **Source URL**: The MongoDB database you want to backup from
   - **Destination URL**: The MongoDB database you want to backup to

4. Click "Start Backup" to begin the backup process

## MongoDB URL Format

```
mongodb://[username:password@]host[:port][/[database][?options]]
```

Examples:
- Local MongoDB: `mongodb://localhost:27017/source_db`
- MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/destination_db`

## API Endpoints

- `POST /api/backup` - Start a new backup job
- `GET /api/status/:jobId` - Get job status
- `GET /api/progress/:jobId` - Stream progress updates (SSE)

## Technology Stack

- Backend: Node.js, Express.js
- Database: MongoDB
- Frontend: HTML, CSS, JavaScript (Vanilla)
- MongoDB Driver: mongodb

## Project Structure

```
mongo-backup-util/
├── server.js           # Express server with backup logic
├── public/
│   ├── index.html      # Main UI
│   ├── style.css       # Styles
│   └── script.js       # Frontend logic
├── package.json
└── README.md
```

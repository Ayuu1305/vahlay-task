# Large File Upload Application

A modern web application for uploading large files (minimum 5MB) using chunked transfer with real-time progress tracking and upload cancellation.

## Features

- ✨ **Chunked Upload** - Files are split into 5MB chunks for reliable transfer
- 📊 **Real-time Progress** - Visual progress bar with percentage
- 🎨 **Modern UI** - Beautiful dark theme with smooth hover transitions
- 🚫 **Upload Cancellation** - Cancel uploads in progress at any time
- 📁 **Drag & Drop** - Drag files directly or browse to select
- ⚡ **Fast & Responsive** - Built with React and Vite

## Tech Stack

### Frontend

- React 18
- Vite
- Axios
- CSS3 with modern animations

### Backend

- Node.js
- Express
- CORS
- fs-extra

## Installation

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Backend Setup

```bash
cd backend
npm install
npm start
```

Backend runs on: `http://localhost:3000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173` (or next available port)

## Usage

1. Open the frontend URL in your browser
2. Select a file ≥ 5MB using drag-and-drop or browse button
3. Click "Upload File" to start the upload
4. Monitor progress with the animated progress bar
5. Click "Cancel Upload" to stop the upload at any time
6. Uploaded files are stored in `backend/uploads/`

## API Endpoints

- `POST /upload-init` - Initialize upload session
- `POST /upload-chunk` - Upload file chunks
- `POST /upload-finalize` - Finalize and save uploaded file

## Project Structure

```
vahlay/
├── backend/
│   ├── server.js          # Express server
│   ├── package.json
│   └── uploads/           # Uploaded files directory
│       └── temp/          # Temporary chunks
└── frontend/
    ├── src/
    │   ├── App.jsx        # Main component
    │   ├── main.jsx       # Entry point
    │   ├── index.css      # Styles
    │   └── assets/        # Images
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Features in Detail

### Chunked Upload

- Files are split into 5MB chunks
- Each chunk is uploaded sequentially
- Progress updates after each chunk
- Reliable for large files

### Upload Cancellation

- Uses AbortController API
- Immediate termination of upload
- Clean state reset
- File remains selected for retry

### UI/UX

- Smooth hover transitions on all interactive elements
- Animated progress bar with shimmer effect
- Drag-and-drop with visual feedback
- Responsive design for mobile devices

## License

ISC

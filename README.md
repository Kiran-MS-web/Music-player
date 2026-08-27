# 🎵 Melodia - Full-Stack MERN Music Streaming Platform

A Spotify-inspired full-stack music streaming platform built with **React (Vite)**, **Node.js/Express**, and **MongoDB**. Supports role-based experiences for both **Listeners** (stream music, browse albums, search, manage playlists) and **Artists** (upload original songs, attach cover artwork, release albums, manage their catalog).

---

## 📁 Clean Repository Structure

```
Music/
├── backend/                  # Node.js & Express REST API
│   ├── src/
│   │   ├── controllers/      # auth.controller.js, music.controller.js
│   │   ├── db/               # db.js (connection), seed.js (initial tracks seeder)
│   │   ├── middlewares/      # auth.middleware.js (JWT & role checks)
│   │   ├── models/           # user.model.js, music.model.js, album.model.js
│   │   ├── routes/           # auth.routes.js, music.routes.js
│   │   ├── services/         # storage.service.js (ImageKit & local disk storage)
│   │   └── app.js            # Express app, dynamic CORS, static upload routes
│   ├── uploads/              # Local audio & image files storage
│   ├── .env                  # Environment configuration
│   ├── package.json          # Backend dependencies & scripts
│   └── server.js             # Server entry point
│
├── frontend/                 # React + Vite Single Page Application
│   ├── public/
│   │   └── image/            # Logos, icons, default album artwork
│   ├── src/
│   │   ├── components/       # Header, Sidebar, Playbar, SongCard, AlbumCard, Modals
│   │   ├── context/          # AuthContext (auth state), PlayerContext (audio engine)
│   │   ├── pages/            # Home, Search, Library, AlbumDetail, ArtistStudio
│   │   ├── api.js            # Centralized Axios client
│   │   ├── App.css           # Modern Spotify dark aesthetic styles
│   │   ├── App.jsx           # App layout & routing
│   │   ├── index.css         # Typography & reset
│   │   └── main.jsx          # React DOM entry point
│   ├── index.html            # HTML template
│   ├── package.json          # Frontend dependencies & scripts
│   └── vite.config.js        # Vite configuration
│
├── sample-data/              # Demo MP3 tracks used for initial catalog seeding
│   └── songs/
│       ├── one/
│       └── two/
│
├── .gitignore                # Top-level Git ignore configuration
├── package.json              # Root project scripts (dev, build, install)
└── README.md                 # Project documentation & guide
```

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
# In the root directory:
npm run install:all
```

### 2. Configure Backend Environment
Ensure `backend/.env` contains your database and JWT keys:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.soosnxh.mongodb.net/music
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### 3. Run the Development Servers

**Option A: Run from separate terminals (Recommended):**
```bash
# Terminal 1 - Backend API (Port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend App (Port 5173 / 5174)
cd frontend
npm run dev
```

**Option B: Run using root scripts:**
```bash
npm run dev:backend
npm run dev:frontend
```

---

## 🎧 Features

- **Rich Audio Playback Engine**:
  - Play, pause, skip forward, skip back
  - Interactive scrubbable seekbar with live timestamps
  - Volume control and mute toggle
  - Shuffle and Repeat modes
- **Role-Based Access Control**:
  - **Listeners**: Explore songs, search by keyword, view albums, play tracklists.
  - **Artists**: Access the **Artist Studio**, upload audio tracks with cover art, create albums, and delete owned tracks.
- **Dynamic CORS**: Automatically accepts requests across any local development port (`5173`, `5174`, `3000`, etc.).
- **Reliable Storage**: Multi-tier storage with cloud upload (ImageKit) and automatic local disk fallback.

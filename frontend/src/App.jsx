import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Playbar from './components/Playbar';
import AuthModal from './components/AuthModal';
import ArtistStudioModal from './components/ArtistStudioModal';
import CreateAlbumModal from './components/CreateAlbumModal';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import AlbumDetail from './pages/AlbumDetail';
import ArtistStudio from './pages/ArtistStudio';
import api from './api';
import './App.css';

function MainApp() {
  const { user, isArtist } = useAuth();

  const [currentView, setCurrentView] = useState('home'); // 'home' | 'search' | 'library' | 'album' | 'studio'
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // Data states
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [mySongs, setMySongs] = useState([]);
  const [myAlbums, setMyAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [createAlbumModalOpen, setCreateAlbumModalOpen] = useState(false);

  // Load public catalog (songs + albums)
  const fetchPublicData = async () => {
    try {
      setLoading(true);
      const [songsRes, albumsRes] = await Promise.all([
        api.get('/music'),
        api.get('/music/albums'),
      ]);
      setSongs(songsRes.data?.musics || []);
      setAlbums(albumsRes.data?.albums || []);
    } catch (err) {
      console.error('Error loading public songs/albums:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load artist personal data
  const fetchArtistData = async () => {
    if (!isArtist) return;
    try {
      const [mySongsRes, myAlbumsRes] = await Promise.all([
        api.get('/music/artist/mine'),
        api.get('/music/artist/albums'),
      ]);
      setMySongs(mySongsRes.data?.musics || []);
      setMyAlbums(myAlbumsRes.data?.albums || []);
    } catch (err) {
      console.error('Error loading artist personal tracks:', err);
    }
  };

  useEffect(() => {
    fetchPublicData();
  }, []);

  useEffect(() => {
    if (isArtist) {
      fetchArtistData();
    }
  }, [isArtist, user]);

  // Live search handler
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(songs);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/music?search=${encodeURIComponent(searchQuery)}`);
        setSearchResults(res.data?.musics || []);
      } catch (err) {
        console.error('Search query error:', err);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, songs]);

  const handleSelectAlbum = async (album) => {
    try {
      const res = await api.get(`/music/albums/${album._id}`);
      setSelectedAlbum(res.data?.album || album);
      setCurrentView('album');
    } catch (err) {
      setSelectedAlbum(album);
      setCurrentView('album');
    }
  };

  const handleSongUploaded = () => {
    fetchPublicData();
    fetchArtistData();
  };

  const handleAlbumCreated = () => {
    fetchPublicData();
    fetchArtistData();
  };

  return (
    <div className="app-container">
      {/* Left Sidebar */}
      <Sidebar
        currentView={currentView}
        setCurrentView={(view) => {
          setCurrentView(view);
          if (view === 'search') setSearchQuery('');
        }}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onSelectAlbum={handleSelectAlbum}
        albums={albums}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          currentView={currentView}
          setCurrentView={setCurrentView}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          onOpenUpload={() => setUploadModalOpen(true)}
        />

        {currentView === 'home' && (
          <Home
            songs={songs}
            albums={albums}
            onSelectAlbum={handleSelectAlbum}
            loading={loading}
          />
        )}

        {currentView === 'search' && (
          <Search
            searchQuery={searchQuery}
            searchResults={searchResults}
            allSongs={songs}
          />
        )}

        {currentView === 'library' && <Library songs={songs} />}

        {currentView === 'album' && (
          <AlbumDetail
            album={selectedAlbum}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'studio' && isArtist && (
          <ArtistStudio
            onOpenUpload={() => setUploadModalOpen(true)}
            onOpenCreateAlbum={() => setCreateAlbumModalOpen(true)}
            mySongs={mySongs}
            myAlbums={myAlbums}
            onRefresh={() => {
              fetchPublicData();
              fetchArtistData();
            }}
          />
        )}
      </div>

      {/* Persistent Bottom Audio Player Bar */}
      <Playbar />

      {/* Modals */}
      <AuthModal />

      <ArtistStudioModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSongUploaded={handleSongUploaded}
        albums={myAlbums}
      />

      <CreateAlbumModal
        isOpen={createAlbumModalOpen}
        onClose={() => setCreateAlbumModalOpen(false)}
        onAlbumCreated={handleAlbumCreated}
        songs={mySongs}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <MainApp />
      </PlayerProvider>
    </AuthProvider>
  );
}

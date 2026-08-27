import React from 'react';
import { Home, Search, Library, PlusCircle, Mic, Music, Disc, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ currentView, setCurrentView, sidebarOpen, setSidebarOpen, onOpenStudio, onSelectAlbum, albums = [] }) {
  const { user, isArtist } = useAuth();

  return (
    <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
      {/* Top Nav Box */}
      <div className="sidebar-box">
        <div className="flex justify-between items-center">
          <div className="logo-container" onClick={() => setCurrentView('home')} style={{ cursor: 'pointer' }}>
            <img src="/image/logo.png" alt="Melodia Logo" className="logo-img" onError={(e) => { e.target.style.display = 'none'; }} />
            <span className="logo-text">Melodia</span>
          </div>
          {sidebarOpen && (
            <button className="modal-close" style={{ position: 'static' }} onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          )}
        </div>

        <ul className="nav-list">
          <li
            className={`nav-item ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => { setCurrentView('home'); setSidebarOpen(false); }}
          >
            <Home size={22} />
            <span>Home</span>
          </li>
          <li
            className={`nav-item ${currentView === 'search' ? 'active' : ''}`}
            onClick={() => { setCurrentView('search'); setSidebarOpen(false); }}
          >
            <Search size={22} />
            <span>Search</span>
          </li>
        </ul>
      </div>

      {/* Library Box */}
      <div className="sidebar-box sidebar-library">
        <div className="library-header">
          <div className="library-title">
            <Library size={22} />
            <span>Your Library</span>
          </div>
        </div>

        {/* Artist Studio quick trigger if role is artist */}
        {isArtist && (
          <div
            className={`nav-item ${currentView === 'studio' ? 'active' : ''}`}
            style={{
              backgroundColor: 'rgba(30, 215, 96, 0.1)',
              border: '1px solid rgba(30, 215, 96, 0.3)',
              marginBottom: '12px'
            }}
            onClick={() => {
              setCurrentView('studio');
              setSidebarOpen(false);
            }}
          >
            <Mic size={20} color="#1ed760" />
            <span style={{ color: '#1ed760', fontWeight: '800' }}>Artist Studio</span>
          </div>
        )}

        <div className="sidebar-scroll">
          <div
            className={`library-item ${currentView === 'library' ? 'active' : ''}`}
            onClick={() => { setCurrentView('library'); setSidebarOpen(false); }}
          >
            <div className="library-item-img flex items-center justify-center">
              <Music size={20} color="#b3b3b3" />
            </div>
            <div className="library-item-info">
              <span className="library-item-title">All Tracks</span>
              <span className="library-item-subtitle">Playlist • Melodia</span>
            </div>
          </div>

          {albums && albums.map((album) => (
            <div
              key={album._id}
              className="library-item"
              onClick={() => {
                onSelectAlbum(album);
                setSidebarOpen(false);
              }}
            >
              <img
                src={album.coverImage || '/image/playlist1.jpeg'}
                alt={album.title}
                className="library-item-img"
                onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
              />
              <div className="library-item-info truncate">
                <span className="library-item-title truncate">{album.title}</span>
                <span className="library-item-subtitle truncate">Album • {album.artist?.username || 'Artist'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

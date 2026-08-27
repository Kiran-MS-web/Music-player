import React from 'react';
import { Menu, Search, UploadCloud, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({
  searchQuery,
  setSearchQuery,
  currentView,
  setCurrentView,
  sidebarOpen,
  setSidebarOpen,
  onOpenUpload
}) {
  const { user, isAuthenticated, isArtist, openAuth, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-left">
        <button className="hamburger-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <Menu size={24} />
        </button>

        {currentView === 'search' && (
          <div className="search-bar">
            <Search size={18} color="#b3b3b3" />
            <input
              type="text"
              placeholder="What do you want to play?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              autoFocus
            />
          </div>
        )}
      </div>

      <div className="header-right">
        {isAuthenticated ? (
          <>
            {isArtist && (
              <button className="btn-accent" onClick={onOpenUpload}>
                <UploadCloud size={18} />
                <span>Upload Song</span>
              </button>
            )}

            <div className="user-profile" title={`Role: ${user?.role}`}>
              <div className="user-avatar">
                {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
              </div>
              <span style={{ fontSize: '14px', fontWeight: '700' }}>{user?.username}</span>
              <span className="artist-badge">
                {user?.role === 'artist' ? 'Artist' : 'Listener'}
              </span>
            </div>

            <button
              className="btn-secondary flex items-center gap-1"
              onClick={logout}
              title="Log out"
            >
              <LogOut size={18} />
              <span>Log out</span>
            </button>
          </>
        ) : (
          <>
            <button className="btn-secondary" onClick={() => openAuth('register')}>
              Sign up
            </button>
            <button className="btn-primary" onClick={() => openAuth('login')}>
              Log in
            </button>
          </>
        )}
      </div>
    </header>
  );
}

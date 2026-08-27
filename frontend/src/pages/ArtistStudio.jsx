import React, { useState, useEffect } from 'react';
import { UploadCloud, Disc, Trash2, Plus, Music, AlertCircle } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function ArtistStudio({ onOpenUpload, onOpenCreateAlbum, mySongs = [], myAlbums = [], onRefresh }) {
  const { user } = useAuth();
  const [deletingId, setDeletingId] = useState(null);

  const handleDeleteSong = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    setDeletingId(id);
    try {
      await api.delete(`/music/${id}`);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete track');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="content-scroll">
      {/* Artist Studio Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #064e3b, #047857, #111827)',
          padding: '36px 28px',
          borderRadius: '12px',
          marginBottom: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div>
          <span style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#10b981', letterSpacing: '1px' }}>
            Artist Dashboard
          </span>
          <h1 style={{ fontSize: '36px', fontWeight: '900', letterSpacing: '-1px', margin: '4px 0 8px' }}>
            Welcome back, {user?.username}
          </h1>
          <p style={{ color: '#d1fae5', fontSize: '14px', maxWidth: '500px' }}>
            Manage your audio tracks, release new singles or albums, and grow your audience on Melodia.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn-accent" onClick={onOpenUpload}>
            <UploadCloud size={18} />
            <span>Upload Track</span>
          </button>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={onOpenCreateAlbum}
            style={{ backgroundColor: '#ffffff', color: '#000000' }}
          >
            <Disc size={18} />
            <span>New Album</span>
          </button>
        </div>
      </div>

      {/* Published Tracks Section */}
      <section style={{ marginBottom: '40px' }}>
        <div className="section-title">
          <div className="flex items-center gap-2">
            <Music size={22} color="#1ed760" />
            <span>Your Uploaded Tracks ({mySongs.length})</span>
          </div>
          <button className="btn-secondary flex items-center gap-1" onClick={onOpenUpload}>
            <Plus size={16} />
            <span>Add Track</span>
          </button>
        </div>

        {mySongs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#181818',
              padding: '32px',
              borderRadius: '8px',
              textAlign: 'center',
              color: '#b3b3b3',
            }}
          >
            <p style={{ marginBottom: '8px', fontSize: '16px', fontWeight: '600' }}>
              You haven't uploaded any tracks yet.
            </p>
            <button className="btn-accent" style={{ margin: '12px auto 0' }} onClick={onOpenUpload}>
              Upload Your First Song
            </button>
          </div>
        ) : (
          <table className="track-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th>Track Title</th>
                <th>Album</th>
                <th>Published Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mySongs.map((song, idx) => (
                <tr key={song._id} className="track-row">
                  <td style={{ color: '#b3b3b3' }}>{idx + 1}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={song.coverImage || '/image/playlist1.jpeg'}
                        alt={song.title}
                        style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
                      />
                      <span style={{ fontWeight: '700', color: '#ffffff' }}>{song.title}</span>
                    </div>
                  </td>
                  <td style={{ color: '#b3b3b3' }}>{song.album?.title || 'Single'}</td>
                  <td style={{ color: '#b3b3b3', fontSize: '13px' }}>
                    {song.createdAt ? new Date(song.createdAt).toLocaleDateString() : 'Recent'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSong(song._id, song.title);
                      }}
                      disabled={deletingId === song._id}
                      style={{
                        color: '#ef4444',
                        padding: '6px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      }}
                      title="Delete track"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Published Albums Section */}
      <section>
        <div className="section-title">
          <div className="flex items-center gap-2">
            <Disc size={22} color="#38bdf8" />
            <span>Your Albums ({myAlbums.length})</span>
          </div>
          <button className="btn-secondary flex items-center gap-1" onClick={onOpenCreateAlbum}>
            <Plus size={16} />
            <span>Add Album</span>
          </button>
        </div>

        {myAlbums.length === 0 ? (
          <div
            style={{
              backgroundColor: '#181818',
              padding: '32px',
              borderRadius: '8px',
              textAlign: 'center',
              color: '#b3b3b3',
            }}
          >
            <p style={{ marginBottom: '8px', fontSize: '16px', fontWeight: '600' }}>
              No albums created yet.
            </p>
            <button className="btn-primary" style={{ margin: '12px auto 0' }} onClick={onOpenCreateAlbum}>
              Create Album
            </button>
          </div>
        ) : (
          <div className="cards-grid">
            {myAlbums.map((album) => (
              <div key={album._id} className="music-card">
                <div className="music-card-cover">
                  <img
                    src={album.coverImage || '/image/playlist1.jpeg'}
                    alt={album.title}
                    onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
                  />
                </div>
                <h4 className="card-title truncate">{album.title}</h4>
                <p className="card-subtitle truncate">
                  {album.musics?.length || 0} {(album.musics?.length || 0) === 1 ? 'track' : 'tracks'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

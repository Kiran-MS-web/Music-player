import React from 'react';
import SongCard from '../components/SongCard';
import AlbumCard from '../components/AlbumCard';
import { Sparkles, Disc, Music } from 'lucide-react';

export default function Home({ songs = [], albums = [], onSelectAlbum, loading }) {
  if (loading) {
    return (
      <div className="content-scroll flex items-center justify-center" style={{ height: '100%' }}>
        <p style={{ color: '#b3b3b3', fontSize: '16px' }}>Loading Melodia tracks & albums...</p>
      </div>
    );
  }

  return (
    <div className="content-scroll">
      {/* Featured Songs Header / Hero */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e3a8a, #065f46, #121212)',
          padding: '36px 24px',
          borderRadius: '12px',
          marginBottom: '32px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div className="flex items-center gap-2" style={{ marginBottom: '8px' }}>
          <Sparkles size={20} color="#1ed760" />
          <span style={{ fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: '#1ed760' }}>
            Melodia Spotlight
          </span>
        </div>
        <h1 style={{ fontSize: '36px', fontWeight: '900', letterSpacing: '-1px', marginBottom: '8px' }}>
          Listen to What Moves You
        </h1>
        <p style={{ color: '#e5e7eb', fontSize: '15px', maxWidth: '600px' }}>
          Stream the latest releases, discover rising independent artists, and create timeless audio moments anywhere, anytime.
        </p>
      </div>

      {/* Popular Albums */}
      {albums.length > 0 && (
        <section style={{ marginBottom: '32px' }}>
          <div className="section-title">
            <div className="flex items-center gap-2">
              <Disc size={22} color="#38bdf8" />
              <span>Trending Albums</span>
            </div>
          </div>
          <div className="cards-grid">
            {albums.map((album) => (
              <AlbumCard key={album._id} album={album} onSelectAlbum={onSelectAlbum} />
            ))}
          </div>
        </section>
      )}

      {/* Fresh Tracks */}
      <section>
        <div className="section-title">
          <div className="flex items-center gap-2">
            <Music size={22} color="#1ed760" />
            <span>Featured Tracks</span>
          </div>
        </div>

        {songs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#181818',
              padding: '32px',
              borderRadius: '8px',
              textAlign: 'center',
              color: '#b3b3b3',
            }}
          >
            <p style={{ marginBottom: '8px', fontSize: '16px', fontWeight: '600' }}>No songs uploaded yet.</p>
            <p style={{ fontSize: '13px' }}>Artists can log in and publish original music to fill the catalog.</p>
          </div>
        ) : (
          <div className="cards-grid">
            {songs.map((song) => (
              <SongCard key={song._id} track={song} allTracks={songs} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

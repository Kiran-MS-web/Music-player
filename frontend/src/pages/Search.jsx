import React from 'react';
import SongCard from '../components/SongCard';
import { Search as SearchIcon, Music } from 'lucide-react';

export default function Search({ searchQuery, searchResults = [], allSongs = [] }) {
  const displaySongs = searchQuery.trim() ? searchResults : allSongs;

  return (
    <div className="content-scroll">
      <div className="section-title">
        <div className="flex items-center gap-2">
          <SearchIcon size={22} color="#1ed760" />
          <span>
            {searchQuery.trim() ? `Search Results for "${searchQuery}"` : 'Browse All Tracks'}
          </span>
        </div>
        <span style={{ fontSize: '13px', color: '#b3b3b3', fontWeight: '500' }}>
          {displaySongs.length} {displaySongs.length === 1 ? 'track' : 'tracks'} found
        </span>
      </div>

      {displaySongs.length === 0 ? (
        <div
          style={{
            backgroundColor: '#181818',
            padding: '48px 24px',
            borderRadius: '8px',
            textAlign: 'center',
            color: '#b3b3b3',
          }}
        >
          <Music size={40} color="#727272" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '6px' }}>
            No tracks found matching "{searchQuery}"
          </h3>
          <p style={{ fontSize: '14px' }}>Try searching with a different song title or keyword.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {displaySongs.map((song) => (
            <SongCard key={song._id} track={song} allTracks={displaySongs} />
          ))}
        </div>
      )}
    </div>
  );
}

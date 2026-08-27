import React from 'react';
import { Play, Music, Clock } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function Library({ songs = [] }) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();

  const handleRowClick = (song) => {
    if (currentTrack?._id === song._id) {
      togglePlay();
    } else {
      playTrack(song, songs);
    }
  };

  return (
    <div className="content-scroll">
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '24px',
          padding: '24px 0',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            width: '180px',
            height: '180px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #450af5, #c4efd9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          <Music size={72} color="#ffffff" />
        </div>
        <div>
          <span style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#b3b3b3' }}>
            Playlist
          </span>
          <h1 style={{ fontSize: '48px', fontWeight: '900', letterSpacing: '-1px', margin: '8px 0' }}>
            Your Library
          </h1>
          <p style={{ color: '#b3b3b3', fontSize: '14px' }}>
            All available tracks • {songs.length} {songs.length === 1 ? 'song' : 'songs'}
          </p>
        </div>
      </div>

      {songs.length === 0 ? (
        <p style={{ color: '#b3b3b3' }}>No songs in your library.</p>
      ) : (
        <table className="track-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>Title</th>
              <th>Artist</th>
              <th>Album</th>
              <th style={{ textAlign: 'right' }}>
                <Clock size={16} style={{ display: 'inline-block' }} />
              </th>
            </tr>
          </thead>
          <tbody>
            {songs.map((song, idx) => {
              const isCurrent = currentTrack?._id === song._id;
              const artistName = typeof song.artist === 'object' ? song.artist?.username : song.artist;
              const coverSrc = song.coverImage || '/image/playlist1.jpeg';

              return (
                <tr
                  key={song._id}
                  className="track-row"
                  onClick={() => handleRowClick(song)}
                  style={{
                    backgroundColor: isCurrent ? 'rgba(30, 215, 96, 0.1)' : 'transparent',
                  }}
                >
                  <td style={{ color: isCurrent ? '#1ed760' : '#b3b3b3', fontWeight: '700' }}>
                    {isCurrent && isPlaying ? '▶' : idx + 1}
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={coverSrc}
                        alt={song.title}
                        style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
                      />
                      <span style={{ fontWeight: '600', color: isCurrent ? '#1ed760' : '#fff' }}>
                        {song.title}
                      </span>
                    </div>
                  </td>
                  <td style={{ color: '#b3b3b3' }}>{artistName || 'Melodia Artist'}</td>
                  <td style={{ color: '#b3b3b3' }}>{song.album?.title || 'Single'}</td>
                  <td style={{ textAlign: 'right', color: '#b3b3b3' }}>Stream</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

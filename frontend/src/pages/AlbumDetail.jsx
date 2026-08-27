import React from 'react';
import { Play, Pause, Disc, Clock, ArrowLeft } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function AlbumDetail({ album, onBack }) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();

  if (!album) return null;

  const tracks = album.musics || [];
  const isAlbumPlaying = tracks.some((t) => t._id === currentTrack?._id) && isPlaying;

  const handlePlayAlbum = () => {
    if (tracks.length === 0) return;
    if (isAlbumPlaying) {
      togglePlay();
    } else {
      playTrack(tracks[0], tracks);
    }
  };

  const handleRowClick = (song) => {
    if (currentTrack?._id === song._id) {
      togglePlay();
    } else {
      playTrack(song, tracks);
    }
  };

  const coverSrc = album.coverImage || '/image/playlist1.jpeg';

  return (
    <div className="content-scroll">
      <button
        className="flex items-center gap-2"
        onClick={onBack}
        style={{
          color: '#b3b3b3',
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '16px',
        }}
      >
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>

      {/* Album Hero */}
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
        <img
          src={coverSrc}
          alt={album.title}
          style={{
            width: '200px',
            height: '200px',
            borderRadius: '8px',
            objectFit: 'cover',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
          }}
          onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
        />
        <div>
          <span style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#b3b3b3' }}>
            Album
          </span>
          <h1 style={{ fontSize: '48px', fontWeight: '900', letterSpacing: '-1px', margin: '8px 0' }}>
            {album.title}
          </h1>
          <p style={{ color: '#e5e7eb', fontSize: '14px', marginBottom: '6px' }}>
            {album.description || 'Exclusive Melodia Release'}
          </p>
          <p style={{ color: '#b3b3b3', fontSize: '13px' }}>
            By <span style={{ color: '#fff', fontWeight: '700' }}>{album.artist?.username || 'Artist'}</span> • {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
          </p>
        </div>
      </div>

      {/* Action Bar */}
      {tracks.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <button
            className="play-hover-btn"
            style={{ position: 'static', opacity: 1, transform: 'none', width: '56px', height: '56px' }}
            onClick={handlePlayAlbum}
            title={isAlbumPlaying ? 'Pause' : 'Play Album'}
          >
            {isAlbumPlaying ? (
              <Pause size={28} fill="#000" />
            ) : (
              <Play size={28} fill="#000" style={{ marginLeft: '4px' }} />
            )}
          </button>
        </div>
      )}

      {/* Tracklist Table */}
      {tracks.length === 0 ? (
        <p style={{ color: '#b3b3b3' }}>No tracks in this album yet.</p>
      ) : (
        <table className="track-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>Title</th>
              <th>Artist</th>
              <th style={{ textAlign: 'right' }}>
                <Clock size={16} style={{ display: 'inline-block' }} />
              </th>
            </tr>
          </thead>
          <tbody>
            {tracks.map((song, idx) => {
              const isCurrent = currentTrack?._id === song._id;
              const artistName = typeof song.artist === 'object' ? song.artist?.username : album.artist?.username;
              const trackCover = song.coverImage || coverSrc;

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
                        src={trackCover}
                        alt={song.title}
                        style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
                      />
                      <span style={{ fontWeight: '600', color: isCurrent ? '#1ed760' : '#fff' }}>
                        {song.title}
                      </span>
                    </div>
                  </td>
                  <td style={{ color: '#b3b3b3' }}>{artistName || 'Artist'}</td>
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

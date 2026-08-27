import React from 'react';
import { Play, Pause } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function SongCard({ track, allTracks = [] }) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();

  const isCurrent = currentTrack?._id === track._id || currentTrack?.id === track.id;
  const isCurrentlyPlaying = isCurrent && isPlaying;

  const handlePlay = (e) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, allTracks);
    }
  };

  const coverSrc = track.coverImage || track.album?.coverImage || '/image/playlist1.jpeg';
  const artistName = typeof track.artist === 'object' ? track.artist?.username : track.artist;

  return (
    <div className="music-card" onClick={handlePlay}>
      <div className="music-card-cover">
        <img
          src={coverSrc}
          alt={track.title}
          onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
        />
        <button className="play-hover-btn" onClick={handlePlay} title={isCurrentlyPlaying ? 'Pause' : 'Play'}>
          {isCurrentlyPlaying ? (
            <Pause size={24} fill="#000" />
          ) : (
            <Play size={24} fill="#000" style={{ marginLeft: '2px' }} />
          )}
        </button>
      </div>

      <h4 className="card-title truncate" style={{ color: isCurrent ? '#1ed760' : '#fff' }}>
        {track.title}
      </h4>
      <p className="card-subtitle truncate">{artistName || 'Melodia Artist'}</p>
    </div>
  );
}

import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, VolumeX, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

function formatTime(seconds) {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Playbar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    isRepeat,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
  } = usePlayer();

  if (!currentTrack) {
    return (
      <div className="playbar" style={{ justifyContent: 'center' }}>
        <span style={{ color: '#727272', fontSize: '14px', fontWeight: '500' }}>
          Select a song or album to start listening on Melodia
        </span>
      </div>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newPercent = Math.max(0, Math.min(1, clickX / rect.width));
    seek(newPercent * duration);
  };

  const handleVolumeClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newVol = Math.max(0, Math.min(1, clickX / rect.width));
    setVolume(newVol);
  };

  const coverSrc = currentTrack.coverImage || currentTrack.album?.coverImage || '/image/playlist1.jpeg';

  return (
    <div className="playbar">
      {/* Left info */}
      <div className="playbar-left">
        <img
          src={coverSrc}
          alt={currentTrack.title}
          className="playbar-cover"
          onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
        />
        <div className="playbar-info truncate">
          <span className="playbar-title truncate">{currentTrack.title}</span>
          <span className="playbar-artist truncate">
            {typeof currentTrack.artist === 'object'
              ? currentTrack.artist?.username || 'Artist'
              : currentTrack.artist || 'Artist'}
          </span>
        </div>
      </div>

      {/* Center player controls */}
      <div className="playbar-center">
        <div className="player-controls">
          <button
            className={`control-btn ${isShuffle ? 'active' : ''}`}
            onClick={toggleShuffle}
            title="Shuffle"
          >
            <Shuffle size={18} />
          </button>
          <button className="control-btn" onClick={prevTrack} title="Previous track">
            <SkipBack size={22} />
          </button>
          <button className="play-pause-btn" onClick={togglePlay} title={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <Pause size={22} fill="#000" /> : <Play size={22} fill="#000" style={{ marginLeft: '2px' }} />}
          </button>
          <button className="control-btn" onClick={nextTrack} title="Next track">
            <SkipForward size={22} />
          </button>
          <button
            className={`control-btn ${isRepeat ? 'active' : ''}`}
            onClick={toggleRepeat}
            title="Repeat track"
          >
            <Repeat size={18} />
          </button>
        </div>

        {/* Seekbar */}
        <div className="playback-bar">
          <span className="time-text">{formatTime(currentTime)}</span>
          <div className="progress-bar-container" onClick={handleSeekClick}>
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}>
                <div className="progress-bar-thumb" />
              </div>
            </div>
          </div>
          <span className="time-text">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right controls (volume) */}
      <div className="playbar-right">
        <button className="control-btn" onClick={toggleMute} title={isMuted ? 'Unmute' : 'Mute'}>
          {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>

        <div className="volume-bar-container" onClick={handleVolumeClick}>
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill"
              style={{ width: `${isMuted ? 0 : volume * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

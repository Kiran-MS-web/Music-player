import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // Sync audio events
  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play().catch(console.error);
      } else {
        handleNextTrack();
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [isRepeat, queue, currentIndex, isShuffle]);

function resolveAudioUri(uri) {
  if (!uri) return '';
  if (uri.startsWith('https://')) return uri;

  const backendHost = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(uri)) {
    return uri.replace(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, backendHost);
  }

  if (uri.startsWith('/')) {
    return `${backendHost}${uri}`;
  }

  return uri;
}

  const playTrack = async (track, trackList = []) => {
    if (!track || !track.uri) return;
    const audio = audioRef.current;

    if (trackList.length > 0) {
      setQueue(trackList);
      const idx = trackList.findIndex((t) => (t._id && track._id && t._id === track._id) || (t.id && track.id && t.id === track.id));
      setCurrentIndex(idx !== -1 ? idx : 0);
    } else if (queue.length === 0) {
      setQueue([track]);
      setCurrentIndex(0);
    }

    const resolvedUri = resolveAudioUri(track.uri);
    setCurrentTrack({ ...track, uri: resolvedUri });

    try {
      // Pause any existing playback safely before switching sources
      audio.pause();

      if (audio.src !== resolvedUri) {
        audio.src = resolvedUri;
        audio.load();
      }

      await audio.play();
    } catch (err) {
      // AbortError occurs when a newer play request interrupts an in-flight one - safe to ignore
      if (err.name !== 'AbortError') {
        console.warn('Audio playback notice:', err.message || err);
      }
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    if (isPlaying) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('Audio playback notice:', err.message || err);
        }
      }
    }
  };

  const handleNextTrack = () => {
    if (queue.length === 0) return;

    let nextIdx;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (currentIndex + 1) % queue.length;
    }

    const nextSong = queue[nextIdx];
    if (nextSong) {
      setCurrentIndex(nextIdx);
      playTrack(nextSong, queue);
    }
  };

  const handlePrevTrack = () => {
    const audio = audioRef.current;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    if (queue.length === 0) return;

    let prevIdx = currentIndex - 1;
    if (prevIdx < 0) {
      prevIdx = queue.length - 1;
    }

    const prevSong = queue[prevIdx];
    if (prevSong) {
      setCurrentIndex(prevIdx);
      playTrack(prevSong, queue);
    }
  };

  const seek = (timeInSeconds) => {
    const audio = audioRef.current;
    audio.currentTime = timeInSeconds;
    setCurrentTime(timeInSeconds);
  };

  const setVolume = (val) => {
    const safeVal = Math.max(0, Math.min(1, val));
    setVolumeState(safeVal);
    audioRef.current.volume = safeVal;
    if (safeVal > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (isMuted) {
      audio.volume = volume > 0 ? volume : 0.5;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleShuffle = () => {
    setIsShuffle(!isShuffle);
  };

  const toggleRepeat = () => {
    setIsRepeat(!isRepeat);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        queue,
        currentIndex,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        isRepeat,
        playTrack,
        togglePlay,
        nextTrack: handleNextTrack,
        prevTrack: handlePrevTrack,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}

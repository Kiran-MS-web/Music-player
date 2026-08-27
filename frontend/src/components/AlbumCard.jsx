import React from 'react';
import { Play, Disc } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function AlbumCard({ album, onSelectAlbum }) {
  const { playTrack } = usePlayer();

  const handlePlayAlbum = (e) => {
    e.stopPropagation();
    if (album.musics && album.musics.length > 0) {
      playTrack(album.musics[0], album.musics);
    } else if (onSelectAlbum) {
      onSelectAlbum(album);
    }
  };

  const coverSrc = album.coverImage || '/image/playlist1.jpeg';

  return (
    <div className="music-card" onClick={() => onSelectAlbum && onSelectAlbum(album)}>
      <div className="music-card-cover">
        <img
          src={coverSrc}
          alt={album.title}
          onError={(e) => { e.target.src = '/image/playlist1.jpeg'; }}
        />
        <button className="play-hover-btn" onClick={handlePlayAlbum} title="Play Album">
          <Play size={24} fill="#000" style={{ marginLeft: '2px' }} />
        </button>
      </div>

      <h4 className="card-title truncate">{album.title}</h4>
      <p className="card-subtitle truncate">
        {album.artist?.username ? `By ${album.artist.username}` : album.description || 'Album'}
      </p>
    </div>
  );
}

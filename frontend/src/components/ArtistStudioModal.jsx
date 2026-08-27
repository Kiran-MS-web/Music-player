import React, { useState } from 'react';
import { X, UploadCloud, Music, Image, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api';

export default function ArtistStudioModal({ isOpen, onClose, onSongUploaded, albums = [] }) {
  const [title, setTitle] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState('');
  const [musicFile, setMusicFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!musicFile) {
      setError('Please select an audio file (.mp3, .wav, etc.)');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('music', musicFile);
      if (coverFile) {
        formData.append('coverImage', coverFile);
      }
      if (selectedAlbum) {
        formData.append('albumId', selectedAlbum);
      }

      const res = await api.post('/music/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('Song uploaded successfully!');
      setTitle('');
      setMusicFile(null);
      setCoverFile(null);
      setSelectedAlbum('');

      if (onSongUploaded) {
        onSongUploaded(res.data.music);
      }

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload song. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="flex items-center gap-3" style={{ marginBottom: '8px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(30, 215, 96, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UploadCloud size={22} color="#1ed760" />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Upload New Track</h2>
            <p style={{ color: '#b3b3b3', fontSize: '13px' }}>Share your music with listeners on Melodia</p>
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '10px 14px',
              borderRadius: '8px',
              margin: '16px 0',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            style={{
              backgroundColor: 'rgba(30, 215, 96, 0.15)',
              border: '1px solid #1ed760',
              color: '#86efac',
              padding: '10px 14px',
              borderRadius: '8px',
              margin: '16px 0',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle size={16} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ marginTop: '16px' }}>
          <div className="form-group">
            <label className="form-label">Track Title *</label>
            <input
              type="text"
              placeholder="e.g. Midnight Reverie"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Audio File (.mp3, .wav) *</label>
            <div
              style={{
                border: '2px dashed rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                padding: '16px',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: '#1e1e1e',
              }}
              onClick={() => document.getElementById('audio-upload-input').click()}
            >
              <Music size={24} color="#1ed760" style={{ margin: '0 auto 8px' }} />
              <p style={{ fontSize: '13px', color: musicFile ? '#1ed760' : '#b3b3b3', fontWeight: '600' }}>
                {musicFile ? musicFile.name : 'Click to select audio file'}
              </p>
              <input
                id="audio-upload-input"
                type="file"
                accept="audio/*"
                style={{ display: 'none' }}
                onChange={(e) => setMusicFile(e.target.files[0])}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cover Artwork (Optional)</label>
            <div
              style={{
                border: '2px dashed rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                padding: '16px',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: '#1e1e1e',
              }}
              onClick={() => document.getElementById('cover-upload-input').click()}
            >
              <Image size={24} color="#38bdf8" style={{ margin: '0 auto 8px' }} />
              <p style={{ fontSize: '13px', color: coverFile ? '#38bdf8' : '#b3b3b3', fontWeight: '600' }}>
                {coverFile ? coverFile.name : 'Click to select cover artwork (JPG/PNG)'}
              </p>
              <input
                id="cover-upload-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => setCoverFile(e.target.files[0])}
              />
            </div>
          </div>

          {albums.length > 0 && (
            <div className="form-group">
              <label className="form-label">Assign to Album (Optional)</label>
              <select
                className="form-input"
                value={selectedAlbum}
                onChange={(e) => setSelectedAlbum(e.target.value)}
                style={{ cursor: 'pointer' }}
              >
                <option value="">No Album (Single)</option>
                {albums.map((alb) => (
                  <option key={alb._id} value={alb._id}>
                    {alb.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="submit"
            className="btn-accent"
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px', padding: '14px' }}
            disabled={uploading}
          >
            {uploading ? 'Uploading to Melodia...' : 'Publish Track'}
          </button>
        </form>
      </div>
    </div>
  );
}

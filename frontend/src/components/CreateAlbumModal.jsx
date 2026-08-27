import React, { useState } from 'react';
import { X, Disc, Image, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api';

export default function CreateAlbumModal({ isOpen, onClose, onAlbumCreated, songs = [] }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [selectedSongs, setSelectedSongs] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const toggleSongSelection = (songId) => {
    if (selectedSongs.includes(songId)) {
      setSelectedSongs(selectedSongs.filter((id) => id !== songId));
    } else {
      setSelectedSongs([...selectedSongs, songId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      if (coverFile) {
        formData.append('coverImage', coverFile);
      }
      formData.append('musics', JSON.stringify(selectedSongs));

      const res = await api.post('/music/album', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('Album created successfully!');
      setTitle('');
      setDescription('');
      setCoverFile(null);
      setSelectedSongs([]);

      if (onAlbumCreated) {
        onAlbumCreated(res.data.album);
      }

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create album. Please try again.');
    } finally {
      setSubmitting(false);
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
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Disc size={22} color="#38bdf8" />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Create New Album</h2>
            <p style={{ color: '#b3b3b3', fontSize: '13px' }}>Group your songs into a release</p>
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
            <label className="form-label">Album Title *</label>
            <input
              type="text"
              placeholder="e.g. Dawn Chorus"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              placeholder="Short description about this album..."
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Album Cover Image</label>
            <div
              style={{
                border: '2px dashed rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                padding: '14px',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: '#1e1e1e',
              }}
              onClick={() => document.getElementById('album-cover-input').click()}
            >
              <Image size={24} color="#38bdf8" style={{ margin: '0 auto 6px' }} />
              <p style={{ fontSize: '13px', color: coverFile ? '#38bdf8' : '#b3b3b3', fontWeight: '600' }}>
                {coverFile ? coverFile.name : 'Select Album Cover (JPG/PNG)'}
              </p>
              <input
                id="album-cover-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => setCoverFile(e.target.files[0])}
              />
            </div>
          </div>

          {songs.length > 0 && (
            <div className="form-group">
              <label className="form-label">Select Your Tracks</label>
              <div
                style={{
                  maxHeight: '130px',
                  overflowY: 'auto',
                  backgroundColor: '#1e1e1e',
                  borderRadius: '8px',
                  padding: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {songs.map((song) => (
                  <label
                    key={song._id}
                    className="flex items-center gap-2"
                    style={{
                      cursor: 'pointer',
                      fontSize: '13px',
                      padding: '4px 6px',
                      borderRadius: '4px',
                      backgroundColor: selectedSongs.includes(song._id) ? 'rgba(30, 215, 96, 0.15)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedSongs.includes(song._id)}
                      onChange={() => toggleSongSelection(song._id)}
                      style={{ accentColor: '#1ed760' }}
                    />
                    <span className="truncate">{song.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn-accent"
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px', padding: '14px' }}
            disabled={submitting}
          >
            {submitting ? 'Creating Album...' : 'Create Album'}
          </button>
        </form>
      </div>
    </div>
  );
}

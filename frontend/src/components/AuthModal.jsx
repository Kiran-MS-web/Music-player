import React, { useState } from 'react';
import { X, Headphones, Mic, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, authMode, closeAuth, setAuthMode, login, register } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // 'user' | 'artist'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (authMode === 'login') {
        await login(username || email, password);
      } else {
        await register(username, email, password, role);
      }
      // Reset fields
      setUsername('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={closeAuth}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={closeAuth}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
          {authMode === 'login' ? 'Welcome back' : 'Sign up to start listening'}
        </h2>
        <p style={{ color: '#b3b3b3', fontSize: '14px', marginBottom: '24px' }}>
          {authMode === 'login'
            ? 'Log in to your Melodia account'
            : 'Choose your account type and join millions of music lovers.'}
        </p>

        {error && (
          <div
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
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

        <form onSubmit={handleSubmit}>
          {authMode === 'register' && (
            <>
              <div className="form-label" style={{ marginBottom: '8px' }}>Account Type</div>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-btn ${role === 'user' ? 'active' : ''}`}
                  onClick={() => setRole('user')}
                >
                  <Headphones size={18} />
                  <span>Listener</span>
                </button>
                <button
                  type="button"
                  className={`role-btn ${role === 'artist' ? 'active' : ''}`}
                  onClick={() => setRole('artist')}
                >
                  <Mic size={18} />
                  <span>Artist / Creator</span>
                </button>
              </div>

              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  type="text"
                  placeholder="e.g. musiclover99"
                  className="form-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email address</label>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {authMode === 'login' && (
            <div className="form-group">
              <label className="form-label">Email or Username</label>
              <input
                type="text"
                placeholder="Email or username"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="btn-accent"
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px', padding: '14px' }}
            disabled={submitting}
          >
            {submitting ? 'Please wait...' : authMode === 'login' ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#b3b3b3' }}>
          {authMode === 'login' ? (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                style={{ color: '#fff', fontWeight: '700', textDecoration: 'underline' }}
                onClick={() => {
                  setError('');
                  setAuthMode('register');
                }}
              >
                Sign up for Melodia
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                style={{ color: '#fff', fontWeight: '700', textDecoration: 'underline' }}
                onClick={() => {
                  setError('');
                  setAuthMode('login');
                }}
              >
                Log in here
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

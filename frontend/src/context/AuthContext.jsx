import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('melodia_token') || null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'

  // Fetch current user details on boot
  useEffect(() => {
    async function loadUser() {
      const savedToken = localStorage.getItem('melodia_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data && res.data.user) {
            setUser(res.data.user);
          }
        } catch (err) {
          console.warn('Session expired or invalid token');
          localStorage.removeItem('melodia_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  const login = async (identifier, password) => {
    const res = await api.post('/auth/login', { identifier, password });
    if (res.data && res.data.token) {
      localStorage.setItem('melodia_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setAuthModalOpen(false);
    }
    return res.data;
  };

  const register = async (username, email, password, role = 'user') => {
    const res = await api.post('/auth/register', { username, email, password, role });
    if (res.data && res.data.token) {
      localStorage.setItem('melodia_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setAuthModalOpen(false);
    }
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.warn('Logout server notification failed');
    }
    localStorage.removeItem('melodia_token');
    setToken(null);
    setUser(null);
  };

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuth = () => {
    setAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isArtist: user?.role === 'artist',
        authModalOpen,
        authMode,
        openAuth,
        closeAuth,
        setAuthMode,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

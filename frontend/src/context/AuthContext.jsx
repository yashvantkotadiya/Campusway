import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('campusway_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('campusway_token'));
  const [loading, setLoading] = useState(true);

  // Load user data on startup if token exists
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('campusway_token');
      if (storedToken) {
        try {
          const res = await api.getMe();
          if (res.success) {
            setUser(res.data.user);
            setProfile(res.data.profile);
            localStorage.setItem('campusway_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('Session expired or invalid:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    const res = await api.login(credentials);
    if (res.success) {
      const { user: userData, profile: profileData, token: authToken } = res.data;
      setUser(userData);
      setProfile(profileData);
      setToken(authToken);
      localStorage.setItem('campusway_token', authToken);
      localStorage.setItem('campusway_user', JSON.stringify(userData));
    }
    return res;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    if (res.success) {
      const { user: userData, profile: profileData, token: authToken } = res.data;
      setUser(userData);
      setProfile(profileData);
      setToken(authToken);
      localStorage.setItem('campusway_token', authToken);
      localStorage.setItem('campusway_user', JSON.stringify(userData));
    }
    return res;
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    setToken(null);
    localStorage.removeItem('campusway_token');
    localStorage.removeItem('campusway_user');
  };

  const refreshUser = async () => {
    try {
      const res = await api.getMe();
      if (res.success) {
        setUser(res.data.user);
        setProfile(res.data.profile);
        localStorage.setItem('campusway_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const updateProfileState = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        updateProfileState,
        isAuthenticated: !!user,
        isStudent: user?.role === 'student',
        isRecruiter: user?.role === 'recruiter',
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

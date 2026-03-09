import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/apiService';

interface AuthContextType {
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Load persisted session from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('micaco_auth_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        // Basic validation: must have id and email
        if (parsed && parsed.id && parsed.email) {
          setUser(parsed);
        } else {
          localStorage.removeItem('micaco_auth_user');
        }
      }
    } catch (e) {
      console.warn('Failed to parse persisted auth user', e);
      localStorage.removeItem('micaco_auth_user');
    }
  }, []);

  const login = (u: User) => {
    setUser(u);
    try { localStorage.setItem('micaco_auth_user', JSON.stringify(u)); } catch {}
  };

  const logout = () => {
    // Fire-and-forget log out on server with identity for logging
    if (user) {
      try { void api.logout({ id: user.id, email: user.email, name: user.name }); } catch {}
    } else {
      try { void api.logout(); } catch {}
    }
    setUser(null);
    try { localStorage.removeItem('micaco_auth_user'); } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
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

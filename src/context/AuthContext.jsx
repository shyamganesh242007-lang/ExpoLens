import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentSession, setCurrentSession, signOut as apiSignOut } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load initial user session
    const sessionUser = getCurrentSession();
    if (sessionUser) {
      setUser(sessionUser);
    }
    setLoading(false);
  }, []);

  const loginUser = (userData) => {
    setUser(userData);
    setCurrentSession(userData);
  };

  const logout = async () => {
    await apiSignOut();
    setUser(null);
  };

  const isOrganizer = user?.role === 'organizer';
  const isParticipant = user?.role === 'participant';
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isOrganizer,
        isParticipant,
        isSuperAdmin,
        loginUser,
        logout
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

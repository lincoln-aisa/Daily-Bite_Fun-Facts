import React, { createContext, useContext, useState, useEffect } from 'react';
import { protectedApi } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        // Try to fetch user profile to verify token
        const response = await protectedApi.getUserProfile();
        if (response.success) {
          setUser(response.data);
          setIsAuthenticated(true);
        } else {
          // Invalid token
          localStorage.removeItem('authToken');
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (method, userData = {}) => {
    try {
      setLoading(true);
      
      // For development, use development token
      const token = 'development_token';
      localStorage.setItem('authToken', token);
      
      // Create or get user
      const response = await protectedApi.createUser({
        name: userData.name || `${method.charAt(0).toUpperCase() + method.slice(1)} User`,
        email: userData.email || '',
        authType: method
      });
      
      if (response.success) {
        setUser(response.data);
        setIsAuthenticated(true);
        return { success: true, user: response.data };
      } else {
        throw new Error('Failed to create user');
      }
    } catch (error) {
      console.error('Sign in failed:', error);
      localStorage.removeItem('authToken');
      setIsAuthenticated(false);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      localStorage.removeItem('authToken');
      setUser(null);
      setIsAuthenticated(false);
      return { success: true };
    } catch (error) {
      console.error('Sign out failed:', error);
      return { success: false, error: error.message };
    }
  };

  const updateUser = (userData) => {
    setUser(prevUser => ({ ...prevUser, ...userData }));
  };

  const updateSettings = async (settings) => {
    try {
      const response = await protectedApi.updateSettings(settings);
      if (response.success) {
        // Update user settings in local state
        updateUser({ settings: { ...user.settings, ...settings } });
        return { success: true };
      }
      return { success: false };
    } catch (error) {
      console.error('Failed to update settings:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    signIn,
    signOut,
    updateUser,
    updateSettings,
    checkAuthStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
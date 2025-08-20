import React, { createContext, useContext, useState, useEffect } from 'react';
import { publicApi, protectedApi } from '../services/api';
import { useAuth } from './AuthContext';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  
  // Content state
  const [todayHistory, setTodayHistory] = useState([]);
  const [funFact, setFunFact] = useState(null);
  const [dailyPuzzle, setDailyPuzzle] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userScores, setUserScores] = useState([]);
  
  // Loading states
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingFunFact, setLoadingFunFact] = useState(false);
  const [loadingPuzzle, setLoadingPuzzle] = useState(false);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [loadingUserScores, setLoadingUserScores] = useState(false);
  
  // Error states
  const [errors, setErrors] = useState({});

  // Cache to prevent multiple API calls
  const [lastFetched, setLastFetched] = useState({});
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  useEffect(() => {
    // Fetch public content when app loads
    fetchTodayContent();
  }, []);

  useEffect(() => {
    // Fetch user-specific data when authenticated
    if (isAuthenticated && user) {
      fetchUserScores();
    }
  }, [isAuthenticated, user]);

  const shouldFetch = (key) => {
    const lastTime = lastFetched[key];
    return !lastTime || (Date.now() - lastTime) > CACHE_DURATION;
  };

  const updateLastFetched = (key) => {
    setLastFetched(prev => ({ ...prev, [key]: Date.now() }));
  };

  const handleError = (key, error) => {
    console.error(`Error fetching ${key}:`, error);
    setErrors(prev => ({ ...prev, [key]: error.message }));
  };

  const clearError = (key) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[key];
      return newErrors;
    });
  };

  const fetchTodayHistory = async (force = false) => {
    if (!shouldFetch('history') && !force) return;
    
    setLoadingHistory(true);
    clearError('history');
    
    try {
      const response = await publicApi.getHistory();
      if (response.success) {
        setTodayHistory(response.data);
        updateLastFetched('history');
      }
    } catch (error) {
      handleError('history', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchFunFact = async (force = false) => {
    if (!shouldFetch('funFact') && !force) return;
    
    setLoadingFunFact(true);
    clearError('funFact');
    
    try {
      const response = await publicApi.getFunFact();
      if (response.success) {
        setFunFact(response.data);
        updateLastFetched('funFact');
      }
    } catch (error) {
      handleError('funFact', error);
    } finally {
      setLoadingFunFact(false);
    }
  };

  const fetchDailyPuzzle = async (force = false) => {
    if (!shouldFetch('dailyPuzzle') && !force) return;
    
    setLoadingPuzzle(true);
    clearError('dailyPuzzle');
    
    try {
      const response = await publicApi.getDailyPuzzle();
      if (response.success) {
        setDailyPuzzle(response.data);
        updateLastFetched('dailyPuzzle');
      }
    } catch (error) {
      handleError('dailyPuzzle', error);
    } finally {
      setLoadingPuzzle(false);
    }
  };

  const fetchLeaderboard = async (force = false) => {
    if (!shouldFetch('leaderboard') && !force) return;
    
    setLoadingLeaderboard(true);
    clearError('leaderboard');
    
    try {
      const response = await publicApi.getLeaderboard();
      if (response.success) {
        // Add current user highlighting if authenticated
        const leaderboardData = response.data.map((entry, index) => ({
          ...entry,
          rank: index + 1,
          avatar: entry.name.substring(0, 2).toUpperCase(),
          isCurrentUser: isAuthenticated && user && entry.uid === user.uid
        }));
        setLeaderboard(leaderboardData);
        updateLastFetched('leaderboard');
      }
    } catch (error) {
      handleError('leaderboard', error);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  const fetchUserScores = async (force = false) => {
    if (!isAuthenticated || !user) return;
    if (!shouldFetch('userScores') && !force) return;
    
    setLoadingUserScores(true);
    clearError('userScores');
    
    try {
      const response = await protectedApi.getUserScores(user.uid);
      if (response.success) {
        setUserScores(response.data);
        updateLastFetched('userScores');
      }
    } catch (error) {
      handleError('userScores', error);
    } finally {
      setLoadingUserScores(false);
    }
  };

  const fetchTodayContent = async (force = false) => {
    // Fetch all today's content in parallel
    await Promise.all([
      fetchTodayHistory(force),
      fetchFunFact(force),
      fetchDailyPuzzle(force),
      fetchLeaderboard(force)
    ]);
  };

  const submitPuzzleScore = async (scoreData) => {
    try {
      const response = await protectedApi.submitScore(scoreData);
      if (response.success) {
        // Refresh leaderboard after submitting score
        await fetchLeaderboard(true);
        return { success: true, data: response.data };
      }
      return { success: false, error: 'Failed to submit score' };
    } catch (error) {
      console.error('Error submitting score:', error);
      return { success: false, error: error.message };
    }
  };

  const refreshAllData = async () => {
    await fetchTodayContent(true);
    if (isAuthenticated) {
      await fetchUserScores(true);
    }
  };

  const value = {
    // Data
    todayHistory,
    funFact,
    dailyPuzzle,
    leaderboard,
    userScores,
    
    // Loading states
    loadingHistory,
    loadingFunFact,
    loadingPuzzle,
    loadingLeaderboard,
    loadingUserScores,
    
    // Errors
    errors,
    clearError,
    
    // Actions
    fetchTodayHistory,
    fetchFunFact,
    fetchDailyPuzzle,
    fetchLeaderboard,
    fetchUserScores,
    fetchTodayContent,
    submitPuzzleScore,
    refreshAllData
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
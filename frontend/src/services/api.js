import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE_URL = `${BACKEND_URL}/api`;

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      window.location.href = '/onboarding';
    }
    return Promise.reject(error);
  }
);

// Public API calls (no auth required)
export const publicApi = {
  // Get today's historical events
  async getHistory() {
    try {
      const response = await api.get('/content/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching history:', error);
      throw error;
    }
  },

  // Get today's fun fact
  async getFunFact() {
    try {
      const response = await api.get('/content/fun-fact');
      return response.data;
    } catch (error) {
      console.error('Error fetching fun fact:', error);
      throw error;
    }
  },

  // Get daily puzzle
  async getDailyPuzzle() {
    try {
      const response = await api.get('/content/puzzle');
      return response.data;
    } catch (error) {
      console.error('Error fetching puzzle:', error);
      throw error;
    }
  },

  // Get today's leaderboard
  async getLeaderboard() {
    try {
      const response = await api.get('/leaderboard/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      throw error;
    }
  }
};

// Protected API calls (require authentication)
export const protectedApi = {
  // Create or get user
  async createUser(userData) {
    try {
      const response = await api.post('/auth/user', userData);
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },

  // Get user profile
  async getUserProfile() {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user settings
  async updateSettings(settings) {
    try {
      const response = await api.put('/users/settings', settings);
      return response.data;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  },

  // Submit puzzle score
  async submitScore(scoreData) {
    try {
      const response = await api.post('/puzzle/submit', scoreData);
      return response.data;
    } catch (error) {
      console.error('Error submitting score:', error);
      throw error;
    }
  },

  // Get user scores
  async getUserScores(userId) {
    try {
      const response = await api.get(`/leaderboard/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user scores:', error);
      throw error;
    }
  },

  // Get user streak
  async getUserStreak() {
    try {
      const response = await api.get('/users/streak');
      return response.data;
    } catch (error) {
      console.error('Error fetching user streak:', error);
      throw error;
    }
  }
};

export default api;
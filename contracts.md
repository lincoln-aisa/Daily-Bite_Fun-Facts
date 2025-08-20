# Daily Dose App - Backend Integration Contracts

## Overview
Daily Dose is a mobile-first web application that provides users with daily historical facts, fun facts, and puzzles. This document outlines the backend implementation requirements and frontend integration points.

## Current Frontend Mock Data (to be replaced)
Located in `/app/frontend/src/data/mockData.js`:
- `todayHistory` - Array of historical events
- `funFact` - Single daily fun fact object  
- `dailyPuzzle` - Daily puzzle with questions and answers
- `leaderboardData` - User rankings and scores
- `userProfile` - User data, settings, and badges
- `adPlacements` - Ad configuration (will remain as frontend config)

## Backend API Contracts

### 1. Authentication Endpoints
```
POST /api/auth/google - Google OAuth login
POST /api/auth/email - Email/password login  
POST /api/auth/guest - Guest account creation
POST /api/auth/logout - User logout
GET /api/auth/me - Get current user info
```

### 2. Daily Content Endpoints
```
GET /api/content/history - Get today's historical events
GET /api/content/fun-fact - Get today's fun fact
GET /api/content/puzzle - Get today's puzzle
POST /api/content/puzzle/answer - Submit puzzle answer
```

### 3. User Management Endpoints
```
GET /api/users/profile - Get user profile
PUT /api/users/profile - Update user profile
GET /api/users/badges - Get user badges
POST /api/users/settings - Update user settings
GET /api/users/streak - Get user streak info
```

### 4. Leaderboard Endpoints
```
GET /api/leaderboard/today - Get today's top scores
GET /api/leaderboard/user/{userId} - Get user's score history
POST /api/leaderboard/score - Submit user score
```

## Database Schema Requirements

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String,
  name: String,
  avatar: String,
  authProvider: String, // "google", "email", "guest"
  createdAt: Date,
  lastLoginAt: Date,
  settings: {
    dailyReminder: Boolean,
    language: String,
    darkMode: Boolean
  }
}
```

### DailyContent Collection
```javascript
{
  _id: ObjectId,
  date: Date, // YYYY-MM-DD format
  history: [{
    year: String,
    event: String,
    image: String
  }],
  funFact: {
    fact: String,
    category: String,
    illustration: String
  },
  puzzle: {
    question: String,
    options: [String],
    correctAnswer: Number,
    hint: String,
    timeLimit: Number,
    points: Number
  }
}
```

### UserProgress Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  date: Date,
  puzzleCompleted: Boolean,
  puzzleScore: Number,
  timeSpent: Number,
  hintsUsed: Number,
  streak: Number,
  totalPoints: Number
}
```

### Badges Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  badges: [{
    badgeId: Number,
    name: String,
    description: String,
    earned: Boolean,
    earnedAt: Date
  }]
}
```

### Leaderboard Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  date: Date,
  score: Number,
  rank: Number,
  timeToComplete: Number
}
```

## Frontend Integration Points

### 1. Replace Mock Data Calls
Files to modify:
- `/app/frontend/src/pages/HomeScreen.jsx` - Replace `todayHistory`, `funFact` imports
- `/app/frontend/src/pages/PuzzleScreen.jsx` - Replace `dailyPuzzle` import
- `/app/frontend/src/pages/LeaderboardScreen.jsx` - Replace `leaderboardData` import  
- `/app/frontend/src/pages/ProfileScreen.jsx` - Replace `userProfile` import

### 2. Add API Service Layer
Create `/app/frontend/src/services/api.js` with:
- HTTP client setup using axios
- All API endpoint functions
- Error handling and loading states
- Authentication header management

### 3. Add State Management
Create `/app/frontend/src/context/AppContext.js` with:
- User authentication state
- Loading states for API calls
- Error handling
- Daily content cache

### 4. Authentication Flow
- Redirect to `/onboarding` if not authenticated
- Store JWT token in localStorage
- Add token to API requests
- Handle token expiration

## Implementation Priority
1. **Phase 1**: Authentication system and user management
2. **Phase 2**: Daily content API and database seeding
3. **Phase 3**: Puzzle submission and scoring system  
4. **Phase 4**: Leaderboard and badge system
5. **Phase 5**: Settings and preferences

## Ad Integration Notes
- Ad placements (`AdPlaceholder` component) are designed for easy integration
- Three ad types: banner (bottom), interstitial (after puzzle), rewarded (for hints)
- Mock placeholders can be replaced with actual ad network SDKs without code changes

## Testing Requirements
- All API endpoints should be tested
- Database operations should be validated
- Authentication flow should be thoroughly tested
- Mobile responsive design should be verified on multiple devices
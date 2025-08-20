import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";
import MobileLayout from "./components/Layout/MobileLayout";
import OnboardingScreen from "./pages/OnboardingScreen";
import HomeScreen from "./pages/HomeScreen";
import PuzzleScreen from "./pages/PuzzleScreen";
import LeaderboardScreen from "./pages/LeaderboardScreen";
import ProfileScreen from "./pages/ProfileScreen";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <Routes>
              {/* Onboarding Route */}
              <Route path="/onboarding" element={<OnboardingScreen />} />
              
              {/* Main App Routes with Mobile Layout */}
              <Route path="/" element={<MobileLayout />}>
                <Route index element={<Navigate to="/home" replace />} />
                <Route 
                  path="home" 
                  element={
                    <ProtectedRoute>
                      <HomeScreen />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="puzzle" 
                  element={
                    <ProtectedRoute>
                      <PuzzleScreen />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="leaderboard" 
                  element={
                    <ProtectedRoute>
                      <LeaderboardScreen />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="profile" 
                  element={
                    <ProtectedRoute>
                      <ProfileScreen />
                    </ProtectedRoute>
                  } 
                />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MobileLayout from "./components/Layout/MobileLayout";
import OnboardingScreen from "./pages/OnboardingScreen";
import HomeScreen from "./pages/HomeScreen";
import PuzzleScreen from "./pages/PuzzleScreen";
import LeaderboardScreen from "./pages/LeaderboardScreen";
import ProfileScreen from "./pages/ProfileScreen";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          {/* Onboarding Route */}
          <Route path="/onboarding" element={<OnboardingScreen />} />
          
          {/* Main App Routes with Mobile Layout */}
          <Route path="/" element={<MobileLayout />}>
            <Route index element={<Navigate to="/onboarding" replace />} />
            <Route path="home" element={<HomeScreen />} />
            <Route path="puzzle" element={<PuzzleScreen />} />
            <Route path="leaderboard" element={<LeaderboardScreen />} />
            <Route path="profile" element={<ProfileScreen />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
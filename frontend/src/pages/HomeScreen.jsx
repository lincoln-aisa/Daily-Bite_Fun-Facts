import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import AdPlaceholder from '../components/AdPlaceholder';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Lightbulb, PuzzleIcon, ChevronLeft, ChevronRight, Flame, Play, RefreshCw } from 'lucide-react';

const HomeScreen = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    todayHistory, 
    funFact, 
    loadingHistory, 
    loadingFunFact, 
    fetchTodayHistory, 
    fetchFunFact,
    errors 
  } = useApp();
  
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(0);
  
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  useEffect(() => {
    // Fetch data if not already loaded
    if (!todayHistory.length && !loadingHistory) {
      fetchTodayHistory();
    }
    if (!funFact && !loadingFunFact) {
      fetchFunFact();
    }
  }, [todayHistory, funFact, loadingHistory, loadingFunFact, fetchTodayHistory, fetchFunFact]);

  const nextHistory = () => {
    if (todayHistory.length > 0) {
      setCurrentHistoryIndex((prev) => (prev + 1) % todayHistory.length);
    }
  };

  const prevHistory = () => {
    if (todayHistory.length > 0) {
      setCurrentHistoryIndex((prev) => (prev - 1 + todayHistory.length) % todayHistory.length);
    }
  };

  const handleRefresh = async () => {
    await fetchTodayHistory(true);
    await fetchFunFact(true);
  };

  const currentHistory = todayHistory[currentHistoryIndex];
  const userStreak = user?.streakCount || 0;

  return (
    <div className="p-6 pt-16">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center mb-2">
          <BookOpen className="w-8 h-8 text-orange-600 mr-3" />
          <h1 className="text-2xl font-bold text-gray-800">Daily Dose</h1>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleRefresh}
            className="ml-3 rounded-full hover:bg-orange-50"
          >
            <RefreshCw className="w-5 h-5 text-orange-600" />
          </Button>
        </div>
        <p className="text-sm text-gray-600">{today}</p>
      </div>

      {/* Streak Counter */}
      <Card className="p-4 mb-6 bg-gradient-to-r from-orange-100 to-red-100 border-0 shadow-lg">
        <div className="flex items-center justify-center">
          <Flame className="w-6 h-6 text-orange-600 mr-2" />
          <span className="text-lg font-bold text-orange-800">
            Streak: {userStreak} days
          </span>
        </div>
      </Card>

      {/* This Day in History */}
      <Card className="p-6 mb-6 bg-white shadow-lg border-0">
        <div className="flex items-center mb-4">
          <BookOpen className="w-6 h-6 text-blue-600 mr-3" />
          <h2 className="text-lg font-bold text-gray-800">This Day in History</h2>
        </div>
        
        {loadingHistory ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading historical events...</p>
          </div>
        ) : errors.history ? (
          <div className="text-center py-8">
            <p className="text-red-600 mb-2">Failed to load historical events</p>
            <Button size="sm" onClick={() => fetchTodayHistory(true)} variant="outline">
              Try Again
            </Button>
          </div>
        ) : todayHistory.length > 0 ? (
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <Button
                size="icon"
                variant="ghost"
                onClick={prevHistory}
                className="rounded-full hover:bg-blue-50"
              >
                <ChevronLeft className="w-5 h-5 text-blue-600" />
              </Button>
              
              <div className="flex space-x-2">
                {todayHistory.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentHistoryIndex ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
              
              <Button
                size="icon"
                variant="ghost"
                onClick={nextHistory}
                className="rounded-full hover:bg-blue-50"
              >
                <ChevronRight className="w-5 h-5 text-blue-600" />
              </Button>
            </div>
            
            <div className="text-center">
              {currentHistory.image && (
                <img
                  src={currentHistory.image}
                  alt="Historical event"
                  className="w-full h-32 object-cover rounded-lg mb-3"
                />
              )}
              <div className="text-sm font-bold text-blue-600 mb-1">
                {currentHistory.year}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {currentHistory.event}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">No historical events available</p>
          </div>
        )}
      </Card>

      {/* Fun Fact of the Day */}
      <Card className="p-6 mb-6 bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-lg">
        <div className="flex items-center mb-4">
          <Lightbulb className="w-6 h-6 text-purple-600 mr-3" />
          <h2 className="text-lg font-bold text-gray-800">Fun Fact of the Day</h2>
        </div>
        
        {loadingFunFact ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading fun fact...</p>
          </div>
        ) : errors.funFact ? (
          <div className="text-center py-8">
            <p className="text-red-600 mb-2">Failed to load fun fact</p>
            <Button size="sm" onClick={() => fetchFunFact(true)} variant="outline">
              Try Again
            </Button>
          </div>
        ) : funFact ? (
          <>
            {funFact.illustration && (
              <img
                src={funFact.illustration}
                alt="Fun fact illustration"
                className="w-full h-32 object-cover rounded-lg mb-4"
              />
            )}
            
            <p className="text-sm text-gray-700 leading-relaxed mb-3">
              {funFact.fact}
            </p>
            
            <div className="text-xs font-medium text-purple-600 bg-purple-100 px-3 py-1 rounded-full inline-block">
              {funFact.category}
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">No fun fact available</p>
          </div>
        )}
      </Card>

      {/* Daily Puzzle */}
      <Card className="p-6 mb-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg">
        <div className="flex items-center mb-4">
          <PuzzleIcon className="w-6 h-6 text-emerald-600 mr-3" />
          <h2 className="text-lg font-bold text-gray-800">Daily Puzzle</h2>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">
          Challenge your mind with today's puzzle and earn points!
        </p>
        
        <Button
          onClick={() => navigate('/puzzle')}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white h-12"
        >
          <Play className="w-5 h-5 mr-2" />
          Play Today's Puzzle
        </Button>
      </Card>

      {/* Banner Ad */}
      <AdPlaceholder type="banner" className="mb-4">
        📱 Your Banner Ad Here - Perfect for App Promotion
      </AdPlaceholder>
    </div>
  );
};

export default HomeScreen;
import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Trophy, Medal, Award, RefreshCw, Calendar, TrendingUp } from 'lucide-react';

const LeaderboardScreen = () => {
  const { user } = useAuth();
  const { 
    leaderboard, 
    userScores, 
    loadingLeaderboard, 
    loadingUserScores, 
    fetchLeaderboard, 
    fetchUserScores,
    errors 
  } = useApp();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Fetch leaderboard and user scores if not loaded
    if (!leaderboard.length && !loadingLeaderboard) {
      fetchLeaderboard();
    }
    if (!userScores.length && !loadingUserScores && user) {
      fetchUserScores();
    }
  }, [leaderboard, userScores, loadingLeaderboard, loadingUserScores, fetchLeaderboard, fetchUserScores, user]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchLeaderboard(true);
      if (user) {
        await fetchUserScores(true);
      }
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">#{rank}</span>;
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-300';
    if (rank === 2) return 'bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300';
    if (rank === 3) return 'bg-gradient-to-r from-amber-100 to-amber-200 border-amber-300';
    return 'bg-white border-gray-200';
  };

  return (
    <div className="p-6 pt-16">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center mb-2">
          <Trophy className="w-8 h-8 text-orange-600 mr-3" />
          <h1 className="text-2xl font-bold text-gray-800">Leaderboard</h1>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={isRefreshing}
          variant="ghost"
          size="sm"
          className="text-gray-600"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="today" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-gray-100">
          <TabsTrigger 
            value="today" 
            className="flex items-center data-[state=active]:bg-white data-[state=active]:text-orange-600"
          >
            <Trophy className="w-4 h-4 mr-2" />
            Today's Top
          </TabsTrigger>
          <TabsTrigger 
            value="my-scores"
            className="flex items-center data-[state=active]:bg-white data-[state=active]:text-orange-600"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            My Scores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-3">
          {loadingLeaderboard ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading leaderboard...</p>
            </div>
          ) : errors.leaderboard ? (
            <div className="text-center py-8">
              <p className="text-red-600 mb-2">Failed to load leaderboard</p>
              <Button size="sm" onClick={() => fetchLeaderboard(true)} variant="outline">
                Try Again
              </Button>
            </div>
          ) : leaderboard.length > 0 ? (
            leaderboard.map((player, index) => (
              <Card 
                key={player.uid || index} 
                className={`p-4 ${getRankColor(player.rank)} ${
                  player.isCurrentUser 
                    ? 'ring-2 ring-orange-500 bg-gradient-to-r from-orange-50 to-red-50 border-orange-200' 
                    : ''
                } shadow-md border-2`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8">
                      {getRankIcon(player.rank)}
                    </div>
                    
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className={`font-bold ${
                        player.isCurrentUser 
                          ? 'bg-orange-200 text-orange-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {player.avatar}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <h3 className={`font-bold ${
                        player.isCurrentUser ? 'text-orange-800' : 'text-gray-800'
                      }`}>
                        {player.name}
                        {player.isCurrentUser && (
                          <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full ml-2">
                            YOU
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-600">Rank #{player.rank}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`text-xl font-bold ${
                      player.isCurrentUser ? 'text-orange-600' : 'text-gray-800'
                    }`}>
                      {player.score}
                    </div>
                    <p className="text-xs text-gray-500">points</p>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">No scores available yet</p>
              <p className="text-sm text-gray-500 mt-2">Be the first to complete today's puzzle!</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="my-scores" className="space-y-3">
          <Card className="p-4 mb-4 bg-gradient-to-r from-blue-50 to-purple-50 border-0 shadow-lg">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-blue-600" />
              Your Recent Performance
            </h3>
            <p className="text-sm text-gray-600">Track your daily progress and improvement</p>
          </Card>

          {loadingUserScores ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your scores...</p>
            </div>
          ) : errors.userScores ? (
            <div className="text-center py-8">
              <p className="text-red-600 mb-2">Failed to load your scores</p>
              <Button size="sm" onClick={() => fetchUserScores(true)} variant="outline">
                Try Again
              </Button>
            </div>
          ) : userScores.length > 0 ? (
            userScores.map((score, index) => (
              <Card key={index} className="p-4 bg-white shadow-md border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    
                    <div>
                      <h3 className="font-bold text-gray-800">
                        {new Date(score.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </h3>
                      <p className="text-sm text-gray-600">Rank #{score.rank}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-xl font-bold text-blue-600">{score.score}</div>
                    <p className="text-xs text-gray-500">points</p>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">No score history yet</p>
              <p className="text-sm text-gray-500 mt-2">Complete puzzles to see your progress here</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LeaderboardScreen;
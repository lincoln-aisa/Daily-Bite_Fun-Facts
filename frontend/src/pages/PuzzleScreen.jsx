import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import AdPlaceholder from '../components/AdPlaceholder';
import { useApp } from '../context/AppContext';
import { Clock, HelpCircle, Share2, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';

const PuzzleScreen = () => {
  const navigate = useNavigate();
  const { dailyPuzzle, loadingPuzzle, fetchDailyPuzzle, submitPuzzleScore, errors } = useApp();
  
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [submittingScore, setSubmittingScore] = useState(false);

  useEffect(() => {
    // Fetch puzzle if not loaded
    if (!dailyPuzzle && !loadingPuzzle) {
      fetchDailyPuzzle();
    }
  }, [dailyPuzzle, loadingPuzzle, fetchDailyPuzzle]);

  useEffect(() => {
    // Set timer when puzzle loads
    if (dailyPuzzle && !showResult) {
      setTimeLeft(dailyPuzzle.timeLimit || 60);
    }
  }, [dailyPuzzle, showResult]);

  useEffect(() => {
    if (!showResult && timeLeft > 0 && dailyPuzzle) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleSubmit();
    }
  }, [timeLeft, showResult, dailyPuzzle]);

  const handleGetHint = () => {
    // In real app, this would show a rewarded ad
    setShowHint(true);
  };

  const handleSubmit = async () => {
    if (!dailyPuzzle) return;
    
    const isCorrect = selectedAnswer === dailyPuzzle.correctAnswer;
    const basePoints = dailyPuzzle.points || 10;
    const timeBonus = Math.floor(timeLeft / 6);
    const earnedPoints = isCorrect ? basePoints + timeBonus : 0;
    
    setScore(earnedPoints);
    setShowResult(true);
    
    // Submit score to backend
    if (isCorrect) {
      setSubmittingScore(true);
      try {
        await submitPuzzleScore({
          score: earnedPoints,
          timeToComplete: (dailyPuzzle.timeLimit || 60) - timeLeft,
          hintsUsed: showHint ? 1 : 0
        });
      } catch (error) {
        console.error('Failed to submit score:', error);
      } finally {
        setSubmittingScore(false);
      }
    }
  };

  const handleShare = () => {
    // In real app, this would share the score
    console.log('Sharing score:', score);
  };

  const progressPercentage = dailyPuzzle ? (timeLeft / dailyPuzzle.timeLimit) * 100 : 0;
  const isCorrect = dailyPuzzle ? selectedAnswer === dailyPuzzle.correctAnswer : false;

  // Loading state
  if (loadingPuzzle) {
    return (
      <div className="p-6 pt-16">
        <div className="text-center py-16">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading today's puzzle...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.dailyPuzzle) {
    return (
      <div className="p-6 pt-16">
        <Button onClick={() => navigate('/home')} variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>
        <div className="text-center py-16">
          <p className="text-red-600 mb-4">Failed to load today's puzzle</p>
          <Button onClick={() => fetchDailyPuzzle(true)} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // No puzzle available
  if (!dailyPuzzle) {
    return (
      <div className="p-6 pt-16">
        <Button onClick={() => navigate('/home')} variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>
        <div className="text-center py-16">
          <p className="text-gray-600">No puzzle available today</p>
        </div>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="p-6 pt-16">
        <Button
          onClick={() => navigate('/home')}
          variant="ghost"
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="p-6 mb-6 text-center bg-white shadow-lg border-0">
          {isCorrect ? (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-800 mb-2">Correct! 🎉</h2>
              <p className="text-lg text-gray-700 mb-4">You earned {score} points!</p>
            </div>
          ) : (
            <div className="text-center">
              <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-800 mb-2">Not quite!</h2>
              <p className="text-lg text-gray-700 mb-4">
                The correct answer was: {dailyPuzzle.options[dailyPuzzle.correctAnswer]}
              </p>
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600">
              <strong>Explanation:</strong> {dailyPuzzle.hint || "Great job solving today's puzzle!"}
            </p>
          </div>

          <Button
            onClick={handleShare}
            disabled={submittingScore}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white mb-4"
          >
            {submittingScore ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
            ) : (
              <Share2 className="w-5 h-5 mr-2" />
            )}
            Share My Score
          </Button>
        </Card>

        {/* Interstitial Ad Placeholder */}
        <AdPlaceholder type="interstitial" className="mb-4">
          🎮 Full Screen Ad After Puzzle - Perfect for Game Promotion
        </AdPlaceholder>

        <Button
          onClick={() => navigate('/leaderboard')}
          variant="outline"
          className="w-full"
        >
          View Leaderboard
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 pt-16">
      <Button
        onClick={() => navigate('/home')}
        variant="ghost"
        className="mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Home
      </Button>

      {/* Timer */}
      <Card className="p-4 mb-6 bg-white shadow-lg border-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <Clock className="w-5 h-5 text-orange-600 mr-2" />
            <span className="font-medium text-gray-700">Time Left</span>
          </div>
          <span className="font-bold text-orange-600">{timeLeft}s</span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </Card>

      {/* Question */}
      <Card className="p-6 mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
        <h2 className="text-lg font-bold text-gray-800 mb-4">
          {dailyPuzzle.question}
        </h2>

        <div className="space-y-3">
          {dailyPuzzle.options.map((option, index) => (
            <Button
              key={index}
              onClick={() => setSelectedAnswer(index)}
              variant={selectedAnswer === index ? "default" : "outline"}
              className={`w-full h-12 justify-start text-left ${
                selectedAnswer === index
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-white hover:bg-blue-50 text-gray-700'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-current bg-opacity-20 flex items-center justify-center mr-3 text-xs font-bold">
                {String.fromCharCode(65 + index)}
              </span>
              {option}
            </Button>
          ))}
        </div>
      </Card>

      {/* Hint Section */}
      {showHint && dailyPuzzle.hint && (
        <Card className="p-4 mb-6 bg-yellow-50 border-yellow-200 border-2">
          <div className="flex items-start">
            <HelpCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
            <p className="text-sm text-yellow-800">{dailyPuzzle.hint}</p>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="space-y-3">
        {!showHint && (
          <AdPlaceholder type="rewarded" className="mb-3">
            <Button
              onClick={handleGetHint}
              variant="ghost"
              className="text-green-700 hover:text-green-800"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Watch Ad for Hint
            </Button>
          </AdPlaceholder>
        )}

        <Button
          onClick={handleSubmit}
          disabled={selectedAnswer === null}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white h-12"
        >
          Submit Answer
        </Button>
      </div>
    </div>
  );
};

export default PuzzleScreen;
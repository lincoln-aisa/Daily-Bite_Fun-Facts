import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { BookOpen, Lightbulb, PuzzleIcon, Mail, Chrome, UserCheck } from 'lucide-react';

const OnboardingScreen = () => {
  const navigate = useNavigate();
  const { signIn, loading } = useAuth();
  const [signingIn, setSigningIn] = useState('');

  const handleSignIn = async (method) => {
    setSigningIn(method);
    
    try {
      const userData = {};
      
      if (method === 'email') {
        userData.email = 'user@example.com';
        userData.name = 'Email User';
      } else if (method === 'google') {
        userData.email = 'google.user@example.com';
        userData.name = 'Google User';
      } else {
        userData.name = 'Guest User';
      }

      const result = await signIn(method, userData);
      
      if (result.success) {
        navigate('/home');
      } else {
        console.error('Sign in failed:', result.error);
        alert('Sign in failed. Please try again.');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      alert('Sign in failed. Please try again.');
    } finally {
      setSigningIn('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-purple-50 to-blue-100 flex flex-col justify-center p-6 max-w-md mx-auto">
      {/* Logo and Title */}
      <div className="text-center mb-8">
        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-orange-400 to-purple-600 rounded-3xl flex items-center justify-center shadow-xl">
          <BookOpen className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Daily Dose</h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          Your daily history, facts & puzzles!
        </p>
      </div>

      {/* Features Preview */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="p-4 text-center bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <BookOpen className="w-8 h-8 text-orange-600 mx-auto mb-2" />
          <p className="text-xs font-medium text-gray-700">History</p>
        </Card>
        <Card className="p-4 text-center bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <Lightbulb className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <p className="text-xs font-medium text-gray-700">Fun Facts</p>
        </Card>
        <Card className="p-4 text-center bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <PuzzleIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <p className="text-xs font-medium text-gray-700">Puzzles</p>
        </Card>
      </div>

      {/* Sign In Options */}
      <div className="space-y-4">
        <Button
          onClick={() => handleSignIn('google')}
          disabled={loading || signingIn !== ''}
          className="w-full h-14 bg-white text-gray-700 border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-lg"
          variant="outline"
        >
          {signingIn === 'google' ? (
            <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin mr-3" />
          ) : (
            <Chrome className="w-5 h-5 mr-3" />
          )}
          Continue with Google
        </Button>
        
        <Button
          onClick={() => handleSignIn('email')}
          disabled={loading || signingIn !== ''}
          className="w-full h-14 bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 text-white shadow-lg"
        >
          {signingIn === 'email' ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
          ) : (
            <Mail className="w-5 h-5 mr-3" />
          )}
          Continue with Email
        </Button>
        
        <Button
          onClick={() => handleSignIn('guest')}
          disabled={loading || signingIn !== ''}
          className="w-full h-14 bg-gray-600 hover:bg-gray-700 text-white shadow-lg"
          variant="secondary"
        >
          {signingIn === 'guest' ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
          ) : (
            <UserCheck className="w-5 h-5 mr-3" />
          )}
          Continue as Guest
        </Button>
      </div>

      {/* Terms */}
      <p className="text-xs text-gray-500 text-center mt-6">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  );
};

export default OnboardingScreen;
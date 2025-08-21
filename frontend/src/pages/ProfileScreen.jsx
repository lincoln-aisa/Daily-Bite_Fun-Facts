import React, { useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Flame, 
  Star, 
  Award, 
  Bell, 
  Globe, 
  Moon, 
  Settings,
  Trophy,
  Target,
  CheckCircle,
  Lock
} from 'lucide-react';

const ProfileScreen = () => {
  const { user, updateSettings } = useAuth();
  const [settings, setSettings] = useState(user?.settings || {
    dailyReminder: true,
    language: 'English',
    darkMode: false
  });
  const [updatingSettings, setUpdatingSettings] = useState(false);

  const handleSettingChange = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    // Update settings in backend
    setUpdatingSettings(true);
    try {
      await updateSettings({ [key]: value });
    } catch (error) {
      console.error('Failed to update settings:', error);
      // Revert the change if it failed
      setSettings(settings);
    } finally {
      setUpdatingSettings(false);
    }
  };

  if (!user) {
    return (
      <div className="p-6 pt-16">
        <div className="text-center py-16">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Please sign in to view your profile</p>
        </div>
      </div>
    );
  }

  const badges = user.badges || [
    { id: 1, name: 'Welcome', description: 'Joined Daily Dose', earned: true },
    { id: 2, name: 'Week Warrior', description: 'Complete 7 days in a row', earned: false },
    { id: 3, name: 'Fact Master', description: 'Read 100 fun facts', earned: false },
    { id: 4, name: 'Puzzle Pro', description: 'Solve 30 puzzles without hints', earned: false }
  ];

  const getBadgeIcon = (badgeId) => {
    const icons = {
      1: Trophy,
      2: Target,
      3: Star,
      4: Award
    };
    return icons[badgeId] || Award;
  };

  const earnedBadges = badges.filter(badge => badge.earned);
  const unearnedBadges = badges.filter(badge => !badge.earned);

  return (
    <div className="p-6 pt-16">
      {/* Profile Header */}
      <Card className="p-6 mb-6 bg-gradient-to-br from-orange-100 to-purple-100 border-0 shadow-lg">
        <div className="text-center">
          <Avatar className="h-20 w-20 mx-auto mb-4">
            <AvatarFallback className="bg-orange-200 text-orange-800 text-2xl font-bold">
              {user.avatar || user.displayName?.substring(0, 2).toUpperCase() || 'US'}
            </AvatarFallback>
          </Avatar>
          
          <h1 className="text-xl font-bold text-gray-800 mb-1">{user.displayName || 'User'}</h1>
          <p className="text-sm text-gray-600 mb-4">{user.email || 'No email provided'}</p>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Flame className="w-5 h-5 text-orange-600 mr-1" />
                <span className="text-lg font-bold text-orange-600">{user.streakCount || 0}</span>
              </div>
              <p className="text-xs text-gray-600">Day Streak</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Star className="w-5 h-5 text-purple-600 mr-1" />
                <span className="text-lg font-bold text-purple-600">{user.totalPoints || 0}</span>
              </div>
              <p className="text-xs text-gray-600">Total Points</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Award className="w-5 h-5 text-blue-600 mr-1" />
                <span className="text-lg font-bold text-blue-600">{earnedBadges.length}</span>
              </div>
              <p className="text-xs text-gray-600">Badges Earned</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Badges */}
      <Card className="p-6 mb-6 bg-white shadow-lg border-0">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <Award className="w-6 h-6 text-gold-500 mr-3" />
          Achievements
        </h2>
        
        {/* Earned Badges */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Earned Badges</h3>
          <div className="grid grid-cols-2 gap-3">
            {earnedBadges.map((badge) => {
              const IconComponent = getBadgeIcon(badge.id);
              return (
                <div key={badge.id} className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-3">
                  <div className="flex items-center mb-2">
                    <IconComponent className="w-5 h-5 text-green-600 mr-2" />
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <h4 className="font-medium text-green-800 text-sm">{badge.name}</h4>
                  <p className="text-xs text-green-600">{badge.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unearned Badges */}
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">Available Badges</h3>
          <div className="grid grid-cols-2 gap-3">
            {unearnedBadges.map((badge) => {
              const IconComponent = getBadgeIcon(badge.id);
              return (
                <div key={badge.id} className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-3">
                  <div className="flex items-center mb-2">
                    <IconComponent className="w-5 h-5 text-gray-400 mr-2" />
                    <Lock className="w-4 h-4 text-gray-400" />
                  </div>
                  <h4 className="font-medium text-gray-600 text-sm">{badge.name}</h4>
                  <p className="text-xs text-gray-500">{badge.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Settings */}
      <Card className="p-6 bg-white shadow-lg border-0">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
          <Settings className="w-6 h-6 text-gray-600 mr-3" />
          Settings
        </h2>
        
        <div className="space-y-4">
          {/* Daily Reminder */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Bell className="w-5 h-5 text-orange-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-800">Daily Reminder</h3>
                <p className="text-sm text-gray-600">Get notified for your daily dose</p>
              </div>
            </div>
            <Switch
              checked={settings.dailyReminder}
              onCheckedChange={(checked) => handleSettingChange('dailyReminder', checked)}
              disabled={updatingSettings}
            />
          </div>

          {/* Language */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Globe className="w-5 h-5 text-blue-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-800">Language</h3>
                <p className="text-sm text-gray-600">Choose your preferred language</p>
              </div>
            </div>
            <Select
              value={settings.language}
              onValueChange={(value) => handleSettingChange('language', value)}
              disabled={updatingSettings}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Spanish">Spanish</SelectItem>
                <SelectItem value="French">French</SelectItem>
                <SelectItem value="German">German</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Dark Mode */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Moon className="w-5 h-5 text-purple-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-800">Dark Mode</h3>
                <p className="text-sm text-gray-600">Switch to dark theme</p>
              </div>
            </div>
            <Switch
              checked={settings.darkMode}
              onCheckedChange={(checked) => handleSettingChange('darkMode', checked)}
              disabled={updatingSettings}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProfileScreen;
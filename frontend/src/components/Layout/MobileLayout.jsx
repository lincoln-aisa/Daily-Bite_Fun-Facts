import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNavigation from './BottomNavigation';
import { Bell } from 'lucide-react';
import { Button } from '../ui/button';

const MobileLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-blue-50 flex flex-col max-w-md mx-auto relative">
      {/* Notification Bell */}
      <div className="absolute top-4 right-4 z-10">
        <Button size="icon" variant="ghost" className="rounded-full bg-white/80 backdrop-blur-sm shadow-lg hover:bg-white">
          <Bell className="h-5 w-5 text-orange-600" />
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 pb-20">
        <Outlet />
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
};

export default MobileLayout;
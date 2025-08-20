import React from 'react';
import { Card } from './ui/card';

const AdPlaceholder = ({ type, className = "", children }) => {
  const getAdStyle = () => {
    switch (type) {
      case 'banner':
        return 'h-16 bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-dashed border-purple-300';
      case 'interstitial':
        return 'h-96 bg-gradient-to-br from-blue-100 to-indigo-100 border-2 border-dashed border-blue-300';
      case 'rewarded':
        return 'h-20 bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-dashed border-green-300';
      default:
        return 'h-16 bg-gradient-to-r from-gray-100 to-gray-200 border-2 border-dashed border-gray-300';
    }
  };

  return (
    <Card className={`${getAdStyle()} ${className} flex items-center justify-center`}>
      <div className="text-center p-4">
        <div className="text-sm font-medium text-gray-600">
          {children || `${type?.toUpperCase() || 'AD'} Placement`}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Ready for integration
        </div>
      </div>
    </Card>
  );
};

export default AdPlaceholder;
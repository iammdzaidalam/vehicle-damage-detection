import React from 'react';
import { Search, Menu, Heart, ChevronLeft } from 'lucide-react';

interface TopNavigationProps {
  onReset?: () => void;
}

const TopNavigation: React.FC<TopNavigationProps> = ({ onReset }) => {
  return (
    <header className="flex items-center justify-between px-8 py-6 w-full max-w-[1600px] mx-auto">
      {/* Left: Back Button */}
      <div className="flex items-center gap-4">
        {onReset && (
             <button 
                onClick={onReset}
                className="mr-2 p-2 hover:bg-white rounded-full transition-colors text-gray-500 hover:text-black flex items-center gap-2"
             >
                <ChevronLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back to Upload</span>
             </button>
        )}
      </div>
    </header>
  );
};

export default TopNavigation;
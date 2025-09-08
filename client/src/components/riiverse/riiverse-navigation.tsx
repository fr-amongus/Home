import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type NavigationTab = 'all' | 'following' | 'popular' | 'game-specific' | 'official' | 'features';

interface RiiverseNavigationProps {
  onTabChange: (tab: NavigationTab) => void;
  currentTab: NavigationTab;
}

export function RiiverseNavigation({ onTabChange, currentTab }: RiiverseNavigationProps) {
  return (
    <div className="flex overflow-x-auto mb-6 nintendo-card p-1">
      <Button 
        className={`nintendo-button ${currentTab === 'all' ? 'bg-red-600 text-white' : 'bg-white text-[#333333] hover:bg-gray-100'} px-4 py-2 mx-1`}
        onClick={() => onTabChange('all')}
      >
        All Communities
      </Button>
      <Button 
        className={`nintendo-button ${currentTab === 'following' ? 'bg-red-600 text-white' : 'bg-white text-[#333333] hover:bg-gray-100'} px-4 py-2 mx-1`}
        onClick={() => onTabChange('following')}
      >
        Following
      </Button>
      <Button 
        className={`nintendo-button ${currentTab === 'popular' ? 'bg-red-600 text-white' : 'bg-white text-[#333333] hover:bg-gray-100'} px-4 py-2 mx-1`}
        onClick={() => onTabChange('popular')}
      >
        Popular
      </Button>
      <Button 
        className={`nintendo-button ${currentTab === 'game-specific' ? 'bg-red-600 text-white' : 'bg-white text-[#333333] hover:bg-gray-100'} px-4 py-2 mx-1`}
        onClick={() => onTabChange('game-specific')}
      >
        Game-specific
      </Button>
      <Button 
        className={`nintendo-button ${currentTab === 'official' ? 'bg-red-600 text-white' : 'bg-white text-[#333333] hover:bg-gray-100'} px-4 py-2 mx-1`}
        onClick={() => onTabChange('official')}
      >
        Official News
      </Button>
      <Button 
        className={`nintendo-button ${currentTab === 'features' ? 'bg-red-600 text-white' : 'bg-white text-[#333333] hover:bg-gray-100'} px-4 py-2 mx-1`}
        onClick={() => onTabChange('features')}
      >
        Fonctionnalités
      </Button>
    </div>
  );
}

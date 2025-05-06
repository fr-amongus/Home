import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { TviiHeader } from "@/components/tvii/tvii-header";
import { FeaturedContent } from "@/components/tvii/featured-content";
import { ContentCategories } from "@/components/tvii/content-categories";
import { RecommendedShows } from "@/components/tvii/recommended-shows";
import { ContinueWatching } from "@/components/tvii/continue-watching";

export default function TviiPage() {
  const [currentView, setCurrentView] = useState<'browse' | 'watchlist'>('browse');
  
  const handleViewWatchlist = () => {
    setCurrentView('watchlist');
  };
  
  const handleBrowse = () => {
    setCurrentView('browse');
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        <TviiHeader 
          onViewWatchlist={handleViewWatchlist} 
          onBrowse={handleBrowse} 
        />
        
        {currentView === 'browse' ? (
          <>
            <FeaturedContent />
            <ContentCategories />
            <RecommendedShows />
          </>
        ) : (
          <>
            <ContinueWatching />
            <RecommendedShows />
          </>
        )}
      </main>
      
      <Footer />
    </div>
  );
}

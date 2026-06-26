import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { TviiHeader } from "@/components/tvii/tvii-header";
import { FeaturedContent } from "@/components/tvii/featured-content";
import { ContentCategories } from "@/components/tvii/content-categories";
import { RecommendedShows } from "@/components/tvii/recommended-shows";
import { ContinueWatching } from "@/components/tvii/continue-watching";
import { ConnectedServices } from "@/components/tvii/connected-services";
import { GamingTrailers } from "@/components/tvii/gaming-trailers";

export default function TviiPage() {
  const [currentView, setCurrentView] = useState<'browse' | 'watchlist' | 'services'>('browse');
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const handleCategorySelect = (id: string) => {
    setSelectedCategory(id);
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4">
        <TviiHeader
          onViewWatchlist={() => { setCurrentView('watchlist'); setSelectedCategory(""); }}
          onBrowse={() => { setCurrentView('browse'); setSelectedCategory(""); }}
          onViewServices={() => { setCurrentView('services'); setSelectedCategory(""); }}
        />

        {currentView === 'browse' && (
          <>
            {!selectedCategory && <FeaturedContent />}
            <ContentCategories
              selectedCategory={selectedCategory}
              onCategorySelect={handleCategorySelect}
            />
            {selectedCategory === "gaming" && <GamingTrailers />}
            {selectedCategory === "movies" && (
              <div className="mb-8 p-8 bg-white rounded-xl text-center text-gray-500 border-2 border-dashed border-gray-300">
                <p className="text-4xl mb-3">🎬</p>
                <p className="text-lg font-semibold">Films — Bientôt disponible</p>
                <p className="text-sm mt-1">Cette section arrive prochainement dans TVii+.</p>
              </div>
            )}
            {selectedCategory === "tvshows" && (
              <div className="mb-8 p-8 bg-white rounded-xl text-center text-gray-500 border-2 border-dashed border-gray-300">
                <p className="text-4xl mb-3">📺</p>
                <p className="text-lg font-semibold">Séries TV — Bientôt disponible</p>
                <p className="text-sm mt-1">Cette section arrive prochainement dans TVii+.</p>
              </div>
            )}
            {selectedCategory === "kids" && (
              <div className="mb-8 p-8 bg-white rounded-xl text-center text-gray-500 border-2 border-dashed border-gray-300">
                <p className="text-4xl mb-3">🧒</p>
                <p className="text-lg font-semibold">Kids — Bientôt disponible</p>
                <p className="text-sm mt-1">Cette section arrive prochainement dans TVii+.</p>
              </div>
            )}
            {!selectedCategory && <RecommendedShows />}
          </>
        )}

        {currentView === 'watchlist' && (
          <>
            <ContinueWatching />
            <RecommendedShows />
          </>
        )}

        {currentView === 'services' && <ConnectedServices />}
      </main>

      <Footer />
    </div>
  );
}

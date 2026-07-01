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

type View = "browse" | "watchlist" | "services";

const COMING_SOON: Record<string, { emoji: string; label: string }> = {
  movies:  { emoji: "🎬", label: "Films" },
  tvshows: { emoji: "📺", label: "Séries TV" },
  kids:    { emoji: "🧒", label: "Kids" },
};

export default function TviiPage() {
  const [view, setView]     = useState<View>("browse");
  const [category, setCat]  = useState("");

  const switchView = (v: View) => { setView(v); setCat(""); };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4">
        <TviiHeader
          onViewWatchlist={() => switchView("watchlist")}
          onBrowse={() => switchView("browse")}
          onViewServices={() => switchView("services")}
        />

        {/* ── Browse ── */}
        <div style={{ display: view === "browse" ? undefined : "none" }}>
          <div style={{ display: !category ? undefined : "none" }}>
            <FeaturedContent />
          </div>

          <ContentCategories
            selectedCategory={category}
            onCategorySelect={setCat}
          />

          {/* Gaming */}
          <div style={{ display: category === "gaming" ? undefined : "none" }}>
            <GamingTrailers />
          </div>

          {/* Coming-soon categories */}
          {Object.entries(COMING_SOON).map(([id, { emoji, label }]) => (
            <div key={id} style={{ display: category === id ? undefined : "none" }}>
              <div className="mb-8 p-8 bg-white rounded-xl text-center text-gray-500 border-2 border-dashed border-gray-300">
                <p className="text-4xl mb-3">{emoji}</p>
                <p className="text-lg font-semibold">{label} — Bientôt disponible</p>
                <p className="text-sm mt-1">Cette section arrive prochainement dans TVii+.</p>
              </div>
            </div>
          ))}

          <div style={{ display: !category ? undefined : "none" }}>
            <RecommendedShows />
          </div>
        </div>

        {/* ── Watchlist ── */}
        <div style={{ display: view === "watchlist" ? undefined : "none" }}>
          <ContinueWatching />
          <RecommendedShows />
        </div>

        {/* ── Services ── */}
        <div style={{ display: view === "services" ? undefined : "none" }}>
          <ConnectedServices />
        </div>
      </main>

      <Footer />
    </div>
  );
}

import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { RiiverseHeader } from "@/components/riiverse/riiverse-header";
import { RiiverseNavigation } from "@/components/riiverse/riiverse-navigation";
import { PostCreation } from "@/components/riiverse/post-creation";
import { PostsFeed } from "@/components/riiverse/posts-feed";
import { RiiverseFeatures } from "@/components/riiverse/riiverse-features";
import { CommunityCreateDialog } from "@/components/riiverse/community-create-dialog";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";

type NavigationTab = 'all' | 'following' | 'popular' | 'game-specific' | 'official' | 'features';

interface Community {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
}

export default function RiiversePage() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('all');
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);
  const [activeCommunity, setActiveCommunity] = useState<string | null>(null);
  const postCreationRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: communities = [] } = useQuery<Community[]>({
    queryKey: ["/api/communities"],
  });

  const isAdmin = user?.role === "admin";

  const handleTabChange = (tab: NavigationTab) => {
    setCurrentTab(tab);
  };

  const handleNewPost = () => {
    if (!user) { setLocation("/auth"); return; }
    setIsCreatingPost(true);
    setTimeout(() => postCreationRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handlePostCreated = () => {
    setIsCreatingPost(false);
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4">
        <RiiverseHeader onNewPost={handleNewPost} />
        <RiiverseNavigation onTabChange={handleTabChange} currentTab={currentTab} />

        <div className="flex gap-6">
          {/* Main feed */}
          <div className="flex-1 min-w-0">
            <div ref={postCreationRef}>
              {isCreatingPost && user && (
                <PostCreation onPostCreated={handlePostCreated} communities={communities} />
              )}
            </div>

            {currentTab === 'features' ? (
              <RiiverseFeatures />
            ) : (
               <>
               {activeCommunity && (
                 <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                   <div><p className="text-xs font-semibold uppercase tracking-wide text-red-600">Salon communautaire</p><p className="font-bold text-gray-800">r/{activeCommunity}</p></div>
                   <Button size="sm" variant="outline" onClick={() => setActiveCommunity(null)}>Voir Riiverse</Button>
                 </div>
               )}
               <PostsFeed currentTab={currentTab} community={activeCommunity} />
               </>
            )}
          </div>

          {/* Communities sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="nintendo-card p-4 sticky top-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-[#333333] flex items-center gap-2">
                  <Users className="w-4 h-4 text-red-600" />
                  Communautés
                </h3>
                {isAdmin && (
                  <Button
                    size="sm"
                    onClick={() => setShowCreateCommunity(true)}
                    className="bg-red-600 hover:bg-red-700 text-white h-7 px-2"
                    title="Créer une communauté (admin)"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>

              {communities.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">
                  {isAdmin ? "Créez la première communauté !" : "Aucune communauté pour l'instant."}
                </p>
              ) : (
                <div className="space-y-2">
                  {communities.map((c) => (
                    <button key={c.id} type="button" onClick={() => setActiveCommunity(c.name)} className={`flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-gray-50 ${activeCommunity === c.name ? "bg-red-50 ring-1 ring-red-200" : ""}`}>
                      {c.imageUrl ? (
                        <img src={c.imageUrl} alt={c.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                          <span className="text-red-600 text-xs font-bold">{c.name[0]?.toUpperCase()}</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">{c.name}</p>
                        {c.description && (
                          <p className="text-xs text-gray-400 truncate">{c.description}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      <CommunityCreateDialog
        open={showCreateCommunity}
        onClose={() => setShowCreateCommunity(false)}
      />

      <Footer />
    </div>
  );
}

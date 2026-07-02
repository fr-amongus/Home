import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { RiiverseHeader } from "@/components/riiverse/riiverse-header";
import { RiiverseNavigation } from "@/components/riiverse/riiverse-navigation";
import { PostCreation } from "@/components/riiverse/post-creation";
import { PostsFeed } from "@/components/riiverse/posts-feed";
import { RiiverseFeatures } from "@/components/riiverse/riiverse-features";
import { useAuth } from "@/hooks/use-auth";

type NavigationTab = 'all' | 'following' | 'popular' | 'game-specific' | 'official' | 'features';

export default function RiiversePage() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('all');
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const postCreationRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const handleTabChange = (tab: NavigationTab) => {
    setCurrentTab(tab);
  };

  const handleNewPost = () => {
    if (!user) {
      setLocation("/auth");
      return;
    }
    setIsCreatingPost(true);
    setTimeout(() => {
      postCreationRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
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

        <div ref={postCreationRef}>
          {isCreatingPost && user && <PostCreation onPostCreated={handlePostCreated} />}
        </div>

        {currentTab === 'features' ? (
          <RiiverseFeatures />
        ) : (
          <PostsFeed currentTab={currentTab} />
        )}
      </main>

      <Footer />
    </div>
  );
}

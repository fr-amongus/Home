import { useQuery } from "@tanstack/react-query";
import { PostItem } from "./post-item";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Post } from "@shared/schema";

type NavigationTab = 'all' | 'following' | 'popular' | 'game-specific' | 'official' | 'features';

interface PostsFeedProps {
  currentTab: NavigationTab;
  community?: string | null;
}

export function PostsFeed({ currentTab, community }: PostsFeedProps) {
  const { data: posts, isLoading, error } = useQuery<Post[]>({
    queryKey: ["/api/posts", currentTab, community || "all"],
    queryFn: async () => {
      const params = new URLSearchParams({ tab: currentTab });
      if (community) params.set("community", community);
      const res = await fetch(`/api/posts?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2].map((i) => (
          <Card key={i} className="nintendo-card p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center">
                <Skeleton className="w-10 h-10 rounded-full mr-3" />
                <div>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
            </div>
            <div className="mb-4">
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-48 w-full rounded-lg mb-2" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-4 rounded-lg text-red-500">
        Error loading posts: {error.message}
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center p-12 bg-gray-50 rounded-lg">
        <div className="text-5xl mb-4">📝</div>
        <p className="text-gray-700 font-medium mb-1">Aucune publication pour l'instant</p>
         <p className="text-gray-400 text-sm">{community ? `Soyez le premier à publier dans r/${community} !` : "Soyez le premier à publier dans cette communauté !"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
}

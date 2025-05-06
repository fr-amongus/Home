import { useQuery } from "@tanstack/react-query";
import { PostItem } from "./post-item";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Post } from "@shared/schema";

type NavigationTab = 'all' | 'following' | 'popular' | 'game-specific' | 'official';

interface PostsFeedProps {
  currentTab: NavigationTab;
}

export function PostsFeed({ currentTab }: PostsFeedProps) {
  const { data: posts, isLoading, error } = useQuery<Post[]>({
    queryKey: ["/api/posts", { tab: currentTab }],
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
      <div className="text-center p-8 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No posts found. Be the first to post!</p>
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

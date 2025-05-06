import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Play } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface FeaturedShow {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
}

export function FeaturedContent() {
  const { data: featuredShow, isLoading, error } = useQuery<FeaturedShow>({
    queryKey: ["/api/tvii/featured"],
  });

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">Featured</h2>
        <Card className="nintendo-card overflow-hidden">
          <Skeleton className="w-full h-64" />
        </Card>
      </div>
    );
  }

  if (error || !featuredShow) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">Featured</h2>
        <Card className="nintendo-card overflow-hidden p-8 text-center">
          <p className="text-gray-500">Failed to load featured content.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-[#333333] mb-4">Featured</h2>
      <Card className="nintendo-card overflow-hidden">
        <div className="relative">
          <img 
            src={featuredShow.imageUrl} 
            alt={featuredShow.title} 
            className="w-full h-auto object-cover" 
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
            <h3 className="text-white text-2xl font-bold">{featuredShow.title}</h3>
            <p className="text-gray-200">{featuredShow.description}</p>
            <Button className="nintendo-button bg-secondary text-white px-6 py-2 mt-3 hover:bg-blue-600 transition-colors">
              <Play className="mr-2 h-4 w-4" /> Watch Now
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Play, Info } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface WatchingItem {
  id: number;
  title: string;
  episode: string;
  progress: number;
  remainingTime: string;
  imageUrl: string;
}

export function ContinueWatching() {
  const { data: watchingItems, isLoading, error } = useQuery<WatchingItem[]>({
    queryKey: ["/api/tvii/continue-watching"],
  });

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">Continue Watching</h2>
        <Card className="nintendo-card p-4">
          <div className="flex flex-col md:flex-row">
            <Skeleton className="w-full md:w-48 h-32 rounded-lg" />
            <div className="flex-1 md:ml-4 mt-3 md:mt-0">
              <Skeleton className="h-5 w-40 mb-2" />
              <Skeleton className="h-4 w-64 mb-4" />
              <Skeleton className="h-2 w-full mb-4" />
              <div className="flex space-x-3">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (error || !watchingItems || watchingItems.length === 0) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">Continue Watching</h2>
        <Card className="nintendo-card p-6 text-center">
          <p className="text-gray-500">No shows in progress</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-[#333333] mb-4">Continue Watching</h2>
      
      <div className="grid grid-cols-1 gap-4">
        {watchingItems.map((item) => (
          <Card key={item.id} className="nintendo-card p-4 flex flex-col md:flex-row">
            <img 
              src={item.imageUrl} 
              alt={item.title} 
              className="w-full md:w-48 h-32 object-cover rounded-lg" 
            />
            
            <div className="flex-1 md:ml-4 mt-3 md:mt-0">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-[#333333]">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.episode}</p>
                </div>
                <div className="text-sm text-gray-500">{item.remainingTime} remaining</div>
              </div>
              
              <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-secondary h-full" 
                  style={{ width: `${item.progress}%` }}
                ></div>
              </div>
              
              <div className="mt-4 flex space-x-3">
                <Button className="nintendo-button bg-secondary text-white px-4 py-1 hover:bg-blue-600 transition-colors">
                  <Play className="mr-1 h-4 w-4" /> Resume
                </Button>
                <Button className="nintendo-button bg-white border border-gray-300 text-gray-700 px-4 py-1 hover:bg-gray-100 transition-colors">
                  <Info className="mr-1 h-4 w-4" /> Details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

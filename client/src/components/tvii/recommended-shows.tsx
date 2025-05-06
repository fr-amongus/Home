import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface Show {
  id: number;
  title: string;
  type: string;
  duration: string;
  imageUrl: string;
}

export function RecommendedShows() {
  const { data: shows, isLoading, error } = useQuery<Show[]>({
    queryKey: ["/api/tvii/recommended"],
  });

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-[#333333]">Recommended for You</h2>
        <a href="#" className="text-secondary hover:underline">See All</a>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <Card key={i} className="nintendo-card overflow-hidden">
              <Skeleton className="w-full h-40" />
              <div className="p-3">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </Card>
          ))
        ) : error ? (
          <div className="col-span-4 text-center p-4 text-red-500">
            Error loading recommended shows
          </div>
        ) : shows && shows.length > 0 ? (
          shows.map((show) => (
            <Card key={show.id} className="nintendo-card overflow-hidden cursor-pointer">
              <img 
                src={show.imageUrl} 
                alt={show.title} 
                className="w-full h-40 object-cover" 
              />
              <div className="p-3">
                <h3 className="font-bold text-[#333333]">{show.title}</h3>
                <p className="text-gray-600 text-sm">{show.type} • {show.duration}</p>
              </div>
            </Card>
          ))
        ) : (
          <div className="col-span-4 text-center p-4 text-gray-500">
            No recommended shows available
          </div>
        )}
      </div>
    </div>
  );
}

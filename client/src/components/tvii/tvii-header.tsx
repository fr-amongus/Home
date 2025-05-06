import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tv, Search } from "lucide-react";

interface TviiHeaderProps {
  onViewWatchlist: () => void;
  onBrowse: () => void;
}

export function TviiHeader({ onViewWatchlist, onBrowse }: TviiHeaderProps) {
  return (
    <Card className="nintendo-card p-6 mb-8">
      <CardContent className="p-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mr-4">
              <Tv className="text-white text-xl" />
            </div>
            <h1 className="text-3xl font-bold text-[#333333]">TVii+</h1>
          </div>
          <div className="flex space-x-4">
            <Button 
              className="nintendo-button bg-white border border-secondary text-secondary hover:bg-blue-50 transition-colors"
              onClick={onBrowse}
            >
              <Search className="mr-1 h-4 w-4" /> Browse
            </Button>
            <Button 
              className="nintendo-button bg-secondary text-white hover:bg-blue-600 transition-colors"
              onClick={onViewWatchlist}
            >
              My Watchlist
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tv, Search, Wifi } from "lucide-react";

interface TviiHeaderProps {
  onViewWatchlist: () => void;
  onBrowse: () => void;
  onViewServices: () => void;
}

export function TviiHeader({ onViewWatchlist, onBrowse, onViewServices }: TviiHeaderProps) {
  return (
    <Card className="nintendo-card p-6 mb-8">
      <CardContent className="p-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mr-4">
              <Tv className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#333333]">TVii+</h1>
              <p className="text-sm text-gray-600">Service de télévision connecté</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Button 
              className="nintendo-button bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 transition-colors"
              onClick={onBrowse}
            >
              <Search className="mr-1 h-4 w-4" /> Parcourir
            </Button>
            <Button 
              className="nintendo-button bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 transition-colors"
              onClick={onViewServices}
            >
              <Wifi className="mr-1 h-4 w-4" /> Services
            </Button>
            <Button 
              className="nintendo-button bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              onClick={onViewWatchlist}
            >
              Ma Liste
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

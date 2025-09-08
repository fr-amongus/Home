import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Plus } from "lucide-react";

interface RiiverseHeaderProps {
  onNewPost: () => void;
}

export function RiiverseHeader({ onNewPost }: RiiverseHeaderProps) {
  return (
    <Card className="nintendo-card p-6 mb-8">
      <CardContent className="p-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center mr-4">
              <Users className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#333333]">Riiverse</h1>
              <p className="text-sm text-gray-600">Réseau social Nintendo avec Mii</p>
            </div>
          </div>
          <Button 
            className="nintendo-button bg-red-600 text-white hover:bg-red-700 transition-colors"
            onClick={onNewPost}
          >
            <Plus className="mr-2 h-4 w-4" /> Nouvelle Publication
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

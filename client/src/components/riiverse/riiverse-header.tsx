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
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mr-4">
              <Users className="text-white text-xl" />
            </div>
            <h1 className="text-3xl font-bold text-[#333333]">Riiverse</h1>
          </div>
          <Button 
            className="nintendo-button bg-primary text-white hover:bg-red-600 transition-colors"
            onClick={onNewPost}
          >
            <Plus className="mr-2 h-4 w-4" /> New Post
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

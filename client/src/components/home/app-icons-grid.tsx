import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Tv, MessageSquare } from "lucide-react";

export function AppIconsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Riiverse Card */}
      <Card className="nintendo-card p-6 app-icon cursor-pointer hover:shadow-lg">
        <CardContent className="p-0">
          <div className="flex items-center mb-4">
            <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center">
              <Users className="text-white text-3xl" />
            </div>
            <div className="ml-4">
              <h2 className="text-2xl font-bold text-[#333333]">Riiverse</h2>
              <p className="text-gray-600">Communauté de jeux</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">Partagez vos expériences de jeu, publiez des captures d'écran et connectez-vous avec d'autres joueurs du monde entier.</p>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              <Users className="inline-block mr-1 h-4 w-4" /> 3.2M utilisateurs en ligne
            </span>
            <Link href="/riiverse">
              <Button className="nintendo-button bg-primary text-white hover:bg-red-600 transition-colors">
                Ouvrir Riiverse
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* TVii+ Card */}
      <Card className="nintendo-card p-6 app-icon cursor-pointer hover:shadow-lg">
        <CardContent className="p-0">
          <div className="flex items-center mb-4">
            <div className="w-16 h-16 rounded-xl bg-secondary flex items-center justify-center">
              <Tv className="text-white text-3xl" />
            </div>
            <div className="ml-4">
              <h2 className="text-2xl font-bold text-[#333333]">TVii+</h2>
              <p className="text-gray-600">Centre de divertissement</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">Regardez des émissions de télévision, des films et du contenu en streaming au même endroit avec des recommandations personnalisées.</p>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="inline-block mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h18M3 16h18" />
              </svg> 
              250+ émissions disponibles
            </span>
            <Link href="/tvii">
              <Button className="nintendo-button bg-secondary text-white hover:bg-blue-500 transition-colors">
                Ouvrir TVii+
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Discord Card */}
      <Card className="nintendo-card p-6 app-icon cursor-pointer hover:shadow-lg">
        <CardContent className="p-0">
          <div className="flex items-center mb-4">
            <div className="w-16 h-16 rounded-xl bg-discord-purple flex items-center justify-center">
              <MessageSquare className="text-white text-3xl" />
            </div>
            <div className="ml-4">
              <h2 className="text-2xl font-bold text-[#333333]">Discord</h2>
              <p className="text-gray-600">Communiquez sur toutes plateformes</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">Discutez avec vos amis sur PC, mobile ou Wii U. Compatible avec le GamePad et les manettes Wii U.</p>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              <MessageSquare className="inline-block mr-1 h-4 w-4" /> 140M utilisateurs connectés
            </span>
            <Link href="/discord">
              <Button className="nintendo-button bg-discord-purple text-white hover:bg-purple-700 transition-colors">
                Ouvrir Discord
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

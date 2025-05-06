import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Tv, MessageSquare, Download, Info } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function AppIconsGrid() {
  const { t, language, setLanguage } = useLanguage();
  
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
              <p className="text-gray-600">{t("home.riiverse.subtitle")}</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{t("home.riiverse.description")}</p>
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <span className="text-sm text-gray-500">
              <Users className="inline-block mr-1 h-4 w-4" /> 3.2M {t("home.usersOnline")}
            </span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open("https://riiverse.wiiu.com/download", "_blank")}
                className="flex items-center"
              >
                <Download className="mr-1 h-4 w-4" />
                {t("home.download")}
              </Button>
              <Link href="/riiverse">
                <Button className="nintendo-button bg-primary text-white hover:bg-red-600 transition-colors flex items-center">
                  <Info className="mr-1 h-4 w-4" />
                  {t("home.info")}
                </Button>
              </Link>
            </div>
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
              <p className="text-gray-600">{t("home.tvii.subtitle")}</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{t("home.tvii.description")}</p>
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <span className="text-sm text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="inline-block mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h18M3 16h18" />
              </svg> 
              250+ {t("home.showsAvailable")}
            </span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open("https://tvii.wiiu.com/download", "_blank")}
                className="flex items-center"
              >
                <Download className="mr-1 h-4 w-4" />
                {t("home.download")}
              </Button>
              <Link href="/tvii">
                <Button className="nintendo-button bg-secondary text-white hover:bg-blue-500 transition-colors flex items-center">
                  <Info className="mr-1 h-4 w-4" />
                  {t("home.info")}
                </Button>
              </Link>
            </div>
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
              <p className="text-gray-600">{t("home.discord.subtitle", { subtitle: "Communiquez sur toutes plateformes" })}</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{t("home.discord.description")}</p>
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <span className="text-sm text-gray-500">
              <MessageSquare className="inline-block mr-1 h-4 w-4" /> 140M {t("home.usersConnected")}
            </span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open("https://discord.wiiu.com", "_blank")}
                className="flex items-center"
              >
                <Download className="mr-1 h-4 w-4" />
                {t("home.download")}
              </Button>
              <Link href="/discord">
                <Button className="nintendo-button bg-discord-purple text-white hover:bg-purple-700 transition-colors flex items-center">
                  <Info className="mr-1 h-4 w-4" />
                  {t("home.info")}
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

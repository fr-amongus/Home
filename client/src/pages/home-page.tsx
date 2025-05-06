import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Tv, Download, Info } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { Link, useLocation } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function HomePage() {
  const { t, language, setLanguage } = useLanguage();
  const [location, navigate] = useLocation();
  
  // Langues disponibles
  const languages = [
    { code: "fr", name: "Français" },
    { code: "en", name: "English" },
    { code: "es", name: "Español" },
    { code: "de", name: "Deutsch" },
    { code: "ja", name: "日本語" }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F0F0]">
      <header className="bg-white py-4 shadow-sm">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <img 
            src="/logo.png" 
            alt="Wii U Logo" 
            className="h-12"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "https://via.placeholder.com/120x40?text=Wii+U";
            }}
          />
          
          <div className="flex items-center">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Langue" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto py-12 px-4 flex-grow">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">home.wiiu.com</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {t("home.portal.description", "Bienvenue sur le portail d'accès aux services Wii U. Choisissez l'application que vous souhaitez utiliser.")}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          {/* Riiverse Card */}
          <Card className="overflow-hidden border-2 border-primary shadow-lg hover:shadow-xl transition-all">
            <div className="bg-primary p-4">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <Users className="mr-2" /> Riiverse
              </h2>
            </div>
            <CardContent className="p-6">
              <p className="text-gray-700 mb-6">
                {t("home.riiverse.description")}
              </p>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{t("home.features")}:</h3>
                <ul className="list-disc pl-5 text-gray-600 mb-6">
                  <li>{t("home.riiverse.feature1", "Partage de captures d'écran et d'expériences de jeu")}</li>
                  <li>{t("home.riiverse.feature2", "Communautés spécifiques par jeu")}</li>
                  <li>{t("home.riiverse.feature3", "Modération automatique pour un environnement sûr")}</li>
                </ul>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-6">
                <Button 
                  className="flex items-center justify-center flex-1 bg-primary text-white hover:bg-red-600"
                  onClick={() => window.open("https://riiverse.wiiu.com/download", "_blank")}
                >
                  <Download className="mr-2" />
                  {t("home.download")}
                </Button>
                
                <Link href="/riiverse">
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center flex-1 border-primary text-primary hover:bg-red-50"
                  >
                    <Info className="mr-2" />
                    {t("home.info")}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
          
          {/* TVii+ Card */}
          <Card className="overflow-hidden border-2 border-secondary shadow-lg hover:shadow-xl transition-all">
            <div className="bg-secondary p-4">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <Tv className="mr-2" /> TVii+
              </h2>
            </div>
            <CardContent className="p-6">
              <p className="text-gray-700 mb-6">
                {t("home.tvii.description")}
              </p>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{t("home.features")}:</h3>
                <ul className="list-disc pl-5 text-gray-600 mb-6">
                  <li>{t("home.tvii.feature1", "Contenus en streaming légaux et gratuits")}</li>
                  <li>{t("home.tvii.feature2", "Recommandations personnalisées")}</li>
                  <li>{t("home.tvii.feature3", "Intégration complète avec la manette Wii U")}</li>
                </ul>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-6">
                <Button 
                  className="flex items-center justify-center flex-1 bg-secondary text-white hover:bg-blue-600"
                  onClick={() => window.open("https://tvii.wiiu.com/download", "_blank")}
                >
                  <Download className="mr-2" />
                  {t("home.download")}
                </Button>
                
                <Link href="/tvii">
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center flex-1 border-secondary text-secondary hover:bg-blue-50"
                  >
                    <Info className="mr-2" />
                    {t("home.info")}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-gray-500 max-w-3xl mx-auto">
            {t("home.portal.note", "Note: L'application Paramètres sur votre console Wii U permet d'activer ou désactiver Riiverse. Pour plus d'informations, rendez-vous dans les paramètres de votre console.")}
          </p>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

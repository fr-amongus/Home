import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Tv, Download, Info, Mail, Newspaper, Settings, Gamepad, Radio, Sun, Activity, FileText, Trophy, Search, Camera, Youtube, Home, MessageSquare } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { Link, useLocation } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";

export default function HomePage() {
  const { t, language, setLanguage } = useLanguage();
  const { user, logoutMutation } = useAuth();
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
      <header className="bg-white py-6 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-4">
            {/* Logo Home officiel */}
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center shadow-md">
                <Home className="w-9 h-9 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">home.general.com</h1>
                <p className="text-sm text-gray-600">Un compte unique pour tout l'écosystème home</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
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
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-700">{user.username}</span>
                  <Button
                    variant="outline"
                    onClick={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                  >
                    {logoutMutation.isPending ? "Déconnexion…" : "Déconnexion"}
                  </Button>
                </div>
              ) : (
                <Link href="/auth">
                  <Button>Se connecter / S'inscrire</Button>
                </Link>
              )}
            </div>
          </div>
          
          {/* Barre de raccourcis */}
          <div className="flex gap-4 pt-4 border-t border-gray-100">
            <Link href="/riiverse">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-600 rounded"></div>
                Riiverse
              </Button>
            </Link>
            <Link href="/tvii">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-600 rounded"></div>
                TVii+
              </Button>
            </Link>
            <Link href="/wiiu">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-600 rounded"></div>
                Wii U Apps
              </Button>
            </Link>
            <Link href="/3ds">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <div className="w-3 h-3 bg-cyan-600 rounded"></div>
                3DS Apps
              </Button>
            </Link>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto py-8 px-4 flex-grow">
        {/* Section principale */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-6">Écosystème home.general.com</h1>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8">
            Un compte unique pour accéder à tout l'écosystème home : Riiverse, TVii+, et toutes les applications pour Wii U, 3DS et Wii.
          </p>
          
          {/* Action principale adaptée à l'état de connexion */}
          <div className="flex justify-center gap-4 mb-12">
            {user ? (
              <Link href="/profile">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8">
                  Voir mon profil
                </Button>
              </Link>
            ) : (
              <Link href="/auth">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8">
                  Se connecter / S'inscrire
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Grille des applications complète */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">Écosystème complet - 17 Applications</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 max-w-6xl mx-auto">
            
            {/* Services principaux */}
            {/* Riiverse */}
            <Link href="/riiverse">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-red-600 flex items-center justify-center">
                    <Users className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Riiverse</h4>
                  <p className="text-xs text-gray-600">Miiverse social</p>
                </CardContent>
              </Card>
            </Link>

            {/* TVii+ */}
            <Link href="/tvii">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-blue-600 flex items-center justify-center">
                    <Tv className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">TVii+</h4>
                  <p className="text-xs text-gray-600">TV connectée</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home Mail */}
            <Link href="/home-mail">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-blue-600 flex items-center justify-center">
                    <Mail className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home Mail</h4>
                  <p className="text-xs text-gray-600">Email</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home News */}
            <Link href="/home-news">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-green-600 flex items-center justify-center">
                    <Newspaper className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home News</h4>
                  <p className="text-xs text-gray-600">Actualités</p>
                </CardContent>
              </Card>
            </Link>

            {/* Option+ */}
            <Link href="/option-plus">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-slate-600 flex items-center justify-center">
                    <Settings className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Option+</h4>
                  <p className="text-xs text-gray-600">Centre de contrôle</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home Weather */}
            <Link href="/home-weather">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-yellow-500 flex items-center justify-center">
                    <Sun className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home Weather</h4>
                  <p className="text-xs text-gray-600">Météo</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home ChatX */}
            <Link href="/home-chat-x">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-cyan-500 flex items-center justify-center">
                    <MessageSquare className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home Chat X</h4>
                  <p className="text-xs text-gray-600">Messagerie</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home Sensor */}
            <Link href="/home-sensor">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-teal-600 flex items-center justify-center">
                    <Activity className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home Sensor</h4>
                  <p className="text-xs text-gray-600">Capteurs</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home Backup */}
            <Link href="/home-backup">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-indigo-600 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home Backup</h4>
                  <p className="text-xs text-gray-600">Sauvegarde</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home-GPT */}
            <Link href="/home-gpt">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-emerald-600 flex items-center justify-center">
                    <Search className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home-GPT</h4>
                  <p className="text-xs text-gray-600">IA assistant</p>
                </CardContent>
              </Card>
            </Link>

            {/* Home Tester */}
            <Link href="/home-tester">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-pink-600 flex items-center justify-center">
                    <Gamepad className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Home Tester</h4>
                  <p className="text-xs text-gray-600">Tests hardware</p>
                </CardContent>
              </Card>
            </Link>

            {/* Radio U */}
            <Link href="/radio-u">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-red-700 flex items-center justify-center">
                    <Radio className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Radio U</h4>
                  <p className="text-xs text-gray-600">Radio Wii U</p>
                </CardContent>
              </Card>
            </Link>

            {/* 3D Radio S */}
            <Link href="/3d-radio-s">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-cyan-500 flex items-center justify-center">
                    <Radio className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">3D Radio S</h4>
                  <p className="text-xs text-gray-600">Radio 3DS</p>
                </CardContent>
              </Card>
            </Link>

            {/* Dégâts de zone */}
            <Link href="/degats-zone">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-rose-700 flex items-center justify-center">
                    <Camera className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Dégâts de zone</h4>
                  <p className="text-xs text-gray-600">Action & stratégie</p>
                </CardContent>
              </Card>
            </Link>

            {/* Mii Moto */}
            <Link href="/mii-moto">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-yellow-600 flex items-center justify-center">
                    <Users className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Mii Moto</h4>
                  <p className="text-xs text-gray-600">Course Mii</p>
                </CardContent>
              </Card>
            </Link>

            {/* Ur Trophy */}
            <Link href="/ur-trophy">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-amber-600 flex items-center justify-center">
                    <Trophy className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Ur Trophy</h4>
                  <p className="text-xs text-gray-600">Récompenses</p>
                </CardContent>
              </Card>
            </Link>

            {/* Give Mii The Real YouTube */}
            <Link href="/give-mii-real-youtube">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-red-500 flex items-center justify-center">
                    <Youtube className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-semibold text-sm">Give Mii YouTube</h4>
                  <p className="text-xs text-gray-600">YouTube pour Wii U</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Section consoles */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">Applications par Console</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            
            <Link href="/wiiu">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-600 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">Wii U</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Nintendo Wii U</h3>
                  <p className="text-gray-600">13 applications disponibles</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/3ds">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-cyan-600 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">3DS</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Nintendo 3DS</h3>
                  <p className="text-gray-600">4 applications disponibles</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/wii">
              <Card className="hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">Wii</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Nintendo Wii</h3>
                  <p className="text-gray-600">4 applications disponibles</p>
                </CardContent>
              </Card>
            </Link>
          </div>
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

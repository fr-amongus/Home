import { Footer } from "@/components/layout/footer";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/use-language";
import { Download, ExternalLink, Users, Tv, MessageSquare, Settings, Home, Mail, Newspaper, Cloud, TestTube, Radio, Car, Trophy, Youtube } from "lucide-react";

export default function WiiUPage() {
  const { t } = useLanguage();

  const apps = [
    {
      name: "Home",
      description: "Interface principale d'accueil pour tous vos services",
      icon: Home,
      color: "bg-gray-600",
      downloadUrl: "https://home.wiiu.com/download/home",
      status: "Disponible"
    },
    {
      name: "Riiverse", 
      description: "Miiverse remasterisé avec support des dessins et compatibilité améliorée",
      icon: Users,
      color: "bg-primary",
      downloadUrl: "https://riiverse.wiiu.com/download",
      status: "Disponible"
    },
    {
      name: "TVii+",
      description: "Centre de divertissement avec streaming légal et gratuit",
      icon: Tv,
      color: "bg-secondary", 
      downloadUrl: "https://tvii.wiiu.com/download",
      status: "Disponible"
    },
    {
      name: "Home Mail",
      description: "Client email intégré pour la Wii U",
      icon: Mail,
      color: "bg-blue-600",
      downloadUrl: "https://home.wiiu.com/download/mail",
      status: "Bientôt"
    },
    {
      name: "Home News",
      description: "Actualités et informations en temps réel",
      icon: Newspaper,
      color: "bg-green-600",
      downloadUrl: "https://home.wiiu.com/download/news",
      status: "Bientôt"
    },
    {
      name: "Home Chat X",
      description: "Client de messagerie instantanée et chat vidéo pour Wii U",
      icon: MessageSquare,
      color: "bg-gradient-to-br from-cyan-500 to-blue-600", // Couleur inspirée du logo bleu avec accent doré
      downloadUrl: "https://home.wiiu.com/download/chatx",
      status: "Bientôt"
    },
    {
      name: "Home Backup",
      description: "Sauvegarde et synchronisation de vos données",
      icon: Cloud,
      color: "bg-indigo-600",
      downloadUrl: "https://home.wiiu.com/download/backup",
      status: "Bientôt"
    },
    {
      name: "Home-GPT",
      description: "Assistant IA intégré pour la Wii U",
      icon: TestTube,
      color: "bg-orange-600",
      downloadUrl: "https://home.wiiu.com/download/gpt",
      status: "Bientôt"
    },
    {
      name: "Radio U",
      description: "Radio et musique en streaming",
      icon: Radio,
      color: "bg-gradient-to-br from-gray-500 to-blue-600", // Couleur inspirée du logo gris avec U bleu
      downloadUrl: "https://home.wiiu.com/download/radio-u",
      status: "Bientôt"
    },
    {
      name: "Mii Moto",
      description: "Jeu de course avec vos Mii",
      icon: Car,
      color: "bg-yellow-600",
      downloadUrl: "https://home.wiiu.com/download/mii-moto",
      status: "Bientôt"
    },
    {
      name: "Ur Trophy",
      description: "Système de trophées et achievements",
      icon: Trophy,
      color: "bg-amber-600",
      downloadUrl: "https://home.wiiu.com/download/ur-trophy",
      status: "Bientôt"
    },
    {
      name: "Give Mii The Real YouTube",
      description: "Client YouTube optimisé pour Wii U",
      icon: Youtube,
      color: "bg-red-600",
      downloadUrl: "https://home.wiiu.com/download/youtube",
      status: "Bientôt"
    },
    {
      name: "Option+",
      description: "Centre de contrôle universel pour gérer toutes les applications de l'écosystème home.wiiu.com",
      icon: Settings,
      color: "bg-slate-600",
      downloadUrl: "https://home.wiiu.com/download/option-plus",
      status: "Bientôt"
    }
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* Header avec logo Wii U */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mr-4">
              <span className="text-white font-bold text-2xl">Wii U</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Nintendo Wii U</h1>
              <p className="text-xl text-gray-600 mt-2">Applications pour votre console Wii U</p>
            </div>
          </div>
          
          <p className="text-gray-600 max-w-3xl mx-auto">
            Découvrez l'écosystème complet d'applications home.wiiu.com pour votre Nintendo Wii U. 
            Utilisez le GamePad pour naviguer, dessiner et interagir avec vos applications préférées.
          </p>
        </div>

        {/* Grille des applications */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {apps.map((app, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 ${app.color} rounded-xl flex items-center justify-center`}>
                    <app.icon className="h-6 w-6 text-white" />
                  </div>
                  <Badge 
                    variant={app.status === "Disponible" ? "default" : "secondary"}
                    className={app.status === "Disponible" ? "bg-green-100 text-green-800" : ""}
                  >
                    {app.status}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{app.name}</CardTitle>
                <CardDescription className="text-sm">
                  {app.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    disabled={app.status !== "Disponible"}
                    onClick={() => window.open(app.downloadUrl, "_blank")}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    disabled={app.status !== "Disponible"}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Section informations Wii U */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">À propos de la compatibilité Wii U</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Fonctionnalités GamePad</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600">
                  <li>• Dessins et annotations avec le stylet</li>
                  <li>• Navigation tactile intuitive</li>
                  <li>• Écran double pour une expérience enrichie</li>
                  <li>• Support complet du clavier virtuel</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Installation</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600">
                  <li>• Homebrew Launcher requis</li>
                  <li>• Compatible avec Aroma et Tiramisu</li>
                  <li>• Installation via HBL ou Wii U Menu</li>
                  <li>• Aucune modification système permanente</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Instructions d'installation</CardTitle>
            <CardDescription>Comment installer les applications sur votre Wii U</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="font-bold">1</span>
                </div>
                <h4 className="font-semibold mb-2">Téléchargez</h4>
                <p className="text-sm text-gray-600">Téléchargez le fichier .wuhb de l'application souhaitée</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="font-bold">2</span>
                </div>
                <h4 className="font-semibold mb-2">Transférez</h4>
                <p className="text-sm text-gray-600">Copiez le fichier dans /wiiu/apps/ sur votre carte SD</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="font-bold">3</span>
                </div>
                <h4 className="font-semibold mb-2">Lancez</h4>
                <p className="text-sm text-gray-600">Ouvrez l'application depuis l'Homebrew Launcher</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
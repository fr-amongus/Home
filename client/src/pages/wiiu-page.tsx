import { Link } from "wouter";
import { Footer } from "@/components/layout/footer";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Users, Tv, MessageSquare, Settings, Home, Mail, Newspaper, Cloud, TestTube, Radio, Car, Trophy, Youtube, Sun, Shield } from "lucide-react";

export default function WiiUPage() {
  const apps = [
    {
      name: "Home",
      description: "Interface principale d'accueil pour tous vos services",
      icon: Home,
      color: "bg-gray-600",
      route: "/",
      status: "Disponible"
    },
    {
      name: "Riiverse",
      description: "Miiverse remasterisé avec support des dessins et compatibilité améliorée",
      icon: Users,
      color: "bg-red-600",
      route: "/riiverse",
      status: "Disponible"
    },
    {
      name: "TVii+",
      description: "Centre de divertissement avec streaming légal et gratuit",
      icon: Tv,
      color: "bg-purple-600",
      route: "/tvii",
      status: "Disponible"
    },
    {
      name: "Home Mail",
      description: "Client email intégré pour la Wii U",
      icon: Mail,
      color: "bg-blue-600",
      route: "/home-mail",
      status: "Disponible"
    },
    {
      name: "Home News",
      description: "Actualités et informations en temps réel",
      icon: Newspaper,
      color: "bg-green-600",
      route: "/home-news",
      status: "Disponible"
    },
    {
      name: "Home Chat X",
      description: "Client de messagerie instantanée et chat vidéo pour Wii U",
      icon: MessageSquare,
      color: "bg-gradient-to-br from-cyan-500 to-blue-600",
      route: "/home-chat-x",
      status: "Disponible"
    },
    {
      name: "Home Backup",
      description: "Sauvegarde et synchronisation de vos données",
      icon: Cloud,
      color: "bg-indigo-600",
      route: "/home-backup",
      status: "Disponible"
    },
    {
      name: "Home-GPT",
      description: "Assistant IA intégré pour la Wii U",
      icon: TestTube,
      color: "bg-orange-600",
      route: "/home-gpt",
      status: "Disponible"
    },
    {
      name: "Home Weather",
      description: "Météo en temps réel avec données Open-Meteo",
      icon: Sun,
      color: "bg-yellow-500",
      route: "/home-weather",
      status: "Disponible"
    },
    {
      name: "Home Sensor",
      description: "Capteurs et données environnementales",
      icon: Shield,
      color: "bg-teal-600",
      route: "/home-sensor",
      status: "Disponible"
    },
    {
      name: "Home Tester",
      description: "Testeur d'applications et diagnostics système",
      icon: TestTube,
      color: "bg-pink-600",
      route: "/home-tester",
      status: "Disponible"
    },
    {
      name: "Radio U",
      description: "Radio et musique en streaming",
      icon: Radio,
      color: "bg-red-700",
      route: "/radio-u",
      status: "Disponible"
    },
    {
      name: "Mii Moto",
      description: "Jeu de course avec vos Mii",
      icon: Car,
      color: "bg-yellow-600",
      route: "/mii-moto",
      status: "Disponible"
    },
    {
      name: "Dégâts de zone",
      description: "Jeu d'action et de stratégie avec zones de dégâts",
      icon: Shield,
      color: "bg-rose-700",
      route: "/degats-zone",
      status: "Disponible"
    },
    {
      name: "Ur Trophy",
      description: "Système de trophées et achievements",
      icon: Trophy,
      color: "bg-amber-600",
      route: "/ur-trophy",
      status: "Disponible"
    },
    {
      name: "Give Mii The Real YouTube",
      description: "Client YouTube optimisé pour Wii U",
      icon: Youtube,
      color: "bg-red-600",
      route: "/give-mii-real-youtube",
      status: "Disponible"
    },
    {
      name: "Option+",
      description: "Centre de contrôle universel pour gérer toutes les applications",
      icon: Settings,
      color: "bg-slate-600",
      route: "/option-plus",
      status: "Disponible"
    }
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4">
        {/* Header */}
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
            Toutes les applications sont disponibles directement sur le web.
          </p>
        </div>

        {/* App grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {apps.map((app, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 ${app.color} rounded-xl flex items-center justify-center`}>
                    <app.icon className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-green-100 text-green-800">
                    {app.status}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{app.name}</CardTitle>
                <CardDescription className="text-sm">
                  {app.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={app.route}>
                  <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ouvrir l'application
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Wii U info */}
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
      </main>

      <Footer />
    </div>
  );
}

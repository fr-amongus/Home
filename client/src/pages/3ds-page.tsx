import { Link } from "wouter";
import { Footer } from "@/components/layout/footer";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Users, Radio, Trophy, Settings } from "lucide-react";

export default function ThreeDSPage() {
  const apps = [
    {
      name: "Riiverse 3DS",
      description: "Version Nintendo 3DS de Riiverse avec support tactile complet",
      icon: Users,
      color: "bg-red-600",
      route: "/riiverse",
      status: "Disponible",
      category: "Social"
    },
    {
      name: "3D Radio S",
      description: "Radio stéréo avec effets 3D pour Nintendo 3DS",
      icon: Radio,
      color: "bg-gradient-to-br from-red-600 to-red-700",
      route: "/3d-radio-s",
      status: "Disponible",
      category: "Multimédia"
    },
    {
      name: "3DScore",
      description: "Système de scores et classements 3D",
      icon: Trophy,
      color: "bg-yellow-600",
      route: "/3dscore",
      status: "Disponible",
      category: "Jeux"
    },
    {
      name: "Option+",
      description: "Centre de contrôle universel pour gérer toutes les applications de l'écosystème home.wiiu.com",
      icon: Settings,
      color: "bg-slate-600",
      route: "/option-plus",
      status: "Disponible",
      category: "Système"
    }
  ];

  const features = [
    { title: "Écran tactile optimisé", description: "Interface conçue spécialement pour l'écran tactile de la 3DS", icon: "👆" },
    { title: "Mode 3D stéréoscopique", description: "Expérience visuelle immersive avec la 3D sans lunettes", icon: "👀" },
    { title: "Compatibilité totale", description: "Fonctionne sur 3DS, 3DS XL, 2DS, New 3DS et New 2DS XL", icon: "🎮" },
    { title: "Contrôles adaptés", description: "Support complet du Circle Pad et des boutons physiques", icon: "🕹️" }
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <div className="w-20 h-20 bg-cyan-600 rounded-2xl flex items-center justify-center mr-4">
              <span className="text-white font-bold text-lg">3DS</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Nintendo 3DS</h1>
              <p className="text-xl text-gray-600 mt-2">Applications pour votre console 3DS</p>
            </div>
          </div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Profitez de l'écosystème home.wiiu.com sur votre Nintendo 3DS.
            Applications optimisées pour les écrans tactiles et la 3D stéréoscopique.
          </p>
        </div>

        {/* App grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {apps.map((app, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 ${app.color} rounded-xl flex items-center justify-center`}>
                    <app.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex gap-2 flex-wrap justify-end">
                    <Badge variant="outline" className="text-xs">{app.category}</Badge>
                    <Badge className="bg-green-100 text-green-800 text-xs">{app.status}</Badge>
                  </div>
                </div>
                <CardTitle className="text-lg">{app.name}</CardTitle>
                <CardDescription className="text-sm">{app.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={app.route}>
                  <Button size="sm" className="w-full bg-cyan-600 hover:bg-cyan-700">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ouvrir l'application
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Features */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Fonctionnalités 3DS</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center">
                <CardContent className="pt-6">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Compatibility */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Compatibilité</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Consoles supportées</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600">
                  <li>• Nintendo 3DS (toutes régions)</li>
                  <li>• Nintendo 3DS XL</li>
                  <li>• Nintendo 2DS</li>
                  <li>• New Nintendo 3DS</li>
                  <li>• New Nintendo 3DS XL</li>
                  <li>• New Nintendo 2DS XL</li>
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Prérequis</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600">
                  <li>• CFW (Custom Firmware) installé</li>
                  <li>• Homebrew Launcher</li>
                  <li>• Carte SD (recommandée)</li>
                  <li>• Connexion Internet pour certaines apps</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Note */}
        <Card className="mt-6 border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-sm font-bold">!</span>
              </div>
              <div>
                <h4 className="font-semibold text-amber-800 mb-1">Note importante</h4>
                <p className="text-amber-700 text-sm">
                  L'installation d'applications homebrew nécessite un Custom Firmware (CFW) sur votre console 3DS.
                  Assurez-vous de bien comprendre les risques avant de modifier votre console.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

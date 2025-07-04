import { Footer } from "@/components/layout/footer";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/use-language";
import { Download, ExternalLink, Users, Mail, Gamepad2, Zap, Wifi, Settings } from "lucide-react";

export default function WiiPage() {
  const { t } = useLanguage();

  const apps = [
    {
      name: "Riiverse Wii",
      description: "Version Nintendo Wii de Riiverse adaptée aux contrôles Wiimote",
      icon: Users,
      color: "bg-gradient-to-br from-cyan-500 to-blue-600", // Couleur inspirée du logo bleu
      downloadUrl: "https://riiverse.wiiu.com/download/wii",
      status: "Disponible",
      category: "Social"
    },
    {
      name: "Home Mail Wii",
      description: "Client email spécialement conçu pour la Nintendo Wii",
      icon: Mail,
      color: "bg-blue-600",
      downloadUrl: "https://home.wiiu.com/download/mail-wii",
      status: "Bientôt",
      category: "Communication"
    },
    {
      name: "Dégâts de zone",
      description: "Jeu d'action et stratégie exclusif pour Wii",
      icon: Zap,
      color: "bg-orange-600",
      downloadUrl: "https://home.wiiu.com/download/degats-zone",
      status: "Bientôt",
      category: "Jeux"
    },
    {
      name: "Option+",
      description: "Centre de contrôle universel pour gérer toutes les applications de l'écosystème home.wiiu.com",
      icon: Settings,
      color: "bg-slate-600",
      downloadUrl: "https://home.wiiu.com/download/option-plus-wii",
      status: "Bientôt",
      category: "Système"
    }
  ];

  const features = [
    {
      title: "Contrôles Wiimote",
      description: "Interface optimisée pour les mouvements et pointage Wiimote",
      icon: "🎮"
    },
    {
      title: "Compatible Wii & Wii Mini",
      description: "Fonctionne sur toutes les versions de la console Wii",
      icon: "📺"
    },
    {
      title: "Connexion WiFi",
      description: "Utilise la connexion WiFi Nintendo de votre Wii",
      icon: "📶"
    },
    {
      title: "Interface simple",
      description: "Conçu pour être facilement utilisable avec la télécommande",
      icon: "👆"
    }
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f0]">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* Header avec logo Wii */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <div className="w-20 h-20 bg-gray-100 border-4 border-gray-400 rounded-2xl flex items-center justify-center mr-4">
              <span className="text-gray-600 font-bold text-xl">Wii</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Nintendo Wii</h1>
              <p className="text-xl text-gray-600 mt-2">Applications pour votre console Wii</p>
            </div>
          </div>
          
          <p className="text-gray-600 max-w-3xl mx-auto">
            Redécouvrez votre Nintendo Wii avec l'écosystème home.wiiu.com. 
            Applications conçues pour les contrôles Wiimote et l'interface simple de la Wii.
          </p>
        </div>

        {/* Grille des applications */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apps.map((app, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 ${app.color} rounded-xl flex items-center justify-center`}>
                    <app.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="text-xs">
                      {app.category}
                    </Badge>
                    <Badge 
                      variant={app.status === "Disponible" ? "default" : "secondary"}
                      className={app.status === "Disponible" ? "bg-green-100 text-green-800" : ""}
                    >
                      {app.status}
                    </Badge>
                  </div>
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

        {/* Section fonctionnalités Wii */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Spécificités Nintendo Wii</h2>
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

        {/* Section Riiverse Wii spécial */}
        <Card className="mt-12 border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
              Riiverse pour Wii
            </CardTitle>
            <CardDescription>
              Une expérience sociale adaptée aux capacités de votre Nintendo Wii
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Fonctionnalités adaptées :</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Navigation avec pointage Wiimote</li>
                  <li>• Interface simplifiée pour la télévision</li>
                  <li>• Support clavier virtuel ou USB</li>
                  <li>• Messages et commentaires textuels</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Limitations par rapport aux autres versions :</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Pas de fonction dessin (pas d'écran tactile)</li>
                  <li>• Interface adaptée aux contraintes TV</li>
                  <li>• Navigation plus lente mais intuitive</li>
                  <li>• Focus sur l'aspect social et textuel</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section compatibilité */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Compatibilité et Installation</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Prérequis</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600">
                  <li>• Nintendo Wii ou Wii Mini</li>
                  <li>• Homebrew Channel installé</li>
                  <li>• Carte SD (recommandée)</li>
                  <li>• Connexion Internet WiFi</li>
                  <li>• Wiimote avec pile</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Installation</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600">
                  <li>• Téléchargez le fichier .dol</li>
                  <li>• Copiez dans /apps/ sur votre carte SD</li>
                  <li>• Lancez depuis Homebrew Channel</li>
                  <li>• Pointez avec la Wiimote pour naviguer</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Instructions d'installation */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Instructions d'installation détaillées</CardTitle>
            <CardDescription>Comment installer les applications sur votre Nintendo Wii</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="font-bold">1</span>
                </div>
                <h4 className="font-semibold mb-2">Téléchargez</h4>
                <p className="text-sm text-gray-600">Téléchargez le fichier .dol de l'application souhaitée</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="font-bold">2</span>
                </div>
                <h4 className="font-semibold mb-2">Transférez</h4>
                <p className="text-sm text-gray-600">Créez un dossier /apps/nomapp/ et copiez le fichier</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="font-bold">3</span>
                </div>
                <h4 className="font-semibold mb-2">Lancez</h4>
                <p className="text-sm text-gray-600">Ouvrez via Homebrew Channel et pointez avec la Wiimote</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Note importante */}
        <Card className="mt-6 border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-sm font-bold">!</span>
              </div>
              <div>
                <h4 className="font-semibold text-amber-800 mb-1">Support Nintendo WiFi Connection</h4>
                <p className="text-amber-700 text-sm">
                  Les applications utilisent des serveurs alternatifs comme Wiimmfi pour maintenir la connectivité 
                  après la fermeture du Nintendo WiFi Connection officiel. Assurez-vous que votre Wii est configurée pour ces serveurs.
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
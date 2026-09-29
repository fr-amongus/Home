import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/hooks/use-auth";
import { MessageCircle, Video, Users, Download, Gamepad2, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

type DiscordIdentity = {
  id: string;
  username: string;
  globalName: string | null;
  avatar: string | null;
};

export default function DiscordPage() {
  const { user } = useAuth();
  const discordIdentityQuery = useQuery<DiscordIdentity, Error>({
    queryKey: ["/api/discord/identity"],
    queryFn: async () => {
      const response = await fetch("/api/discord/identity", { credentials: "include" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Discord identity lookup failed");
      return body;
    },
    enabled: user?.role === "admin",
    retry: false,
  });

  // Liste des fonctionnalités spécifiques à la version Wii U de Discord
  const features = [
    {
      title: "Chat Textuel",
      description: "Envoyez des messages textuels avec support complet du clavier virtuel du GamePad",
      icon: <MessageCircle className="h-8 w-8 text-blue-500" />,
    },
    {
      title: "Chat Vocal",
      description: "Communiquez en chat vocal avec vos amis en utilisant le microphone intégré du GamePad",
      icon: <Video className="h-8 w-8 text-blue-500" />,
    },
    {
      title: "Serveurs",
      description: "Rejoignez vos serveurs préférés et discutez avec votre communauté",
      icon: <Users className="h-8 w-8 text-blue-500" />,
    },
    {
      title: "Contrôles optimisés",
      description: "Navigation intuitive avec le GamePad et les manettes de la Wii U",
      icon: <Gamepad2 className="h-8 w-8 text-blue-500" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
      <NavigationBar />
      
      {/* En-tête */}
      <div className="bg-discord-purple py-10 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl font-bold text-white mb-2">Discord pour Wii U</h1>
          <p className="text-xl text-gray-200 mb-6">
            Restez connecté avec vos amis et communautés depuis votre Wii U
          </p>
          <div className="flex justify-center">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => window.open("https://discord.wiiu.com", "_blank")}
            >
              <Download className="mr-2 h-5 w-5" />
              Télécharger Discord pour Wii U
            </Button>
          </div>
        </div>
      </div>
      
      {/* Section Fonctionnalités */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-12">Fonctionnalités spéciales Wii U</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border-none shadow-md">
              <CardHeader className="flex flex-col items-center">
                {feature.icon}
                <CardTitle className="mt-4">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      {/* Section Serveurs */}
      <div className="bg-gray-200 dark:bg-gray-800 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Serveurs populaires</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Communauté Wii U</CardTitle>
                <CardDescription>Le serveur officiel des fans de Wii U</CardDescription>
              </CardHeader>
              <CardContent>
                <p>Membres: 12,453</p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Rejoindre</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Mario Kart 8</CardTitle>
                <CardDescription>Trouvez des adversaires pour des courses en ligne</CardDescription>
              </CardHeader>
              <CardContent>
                <p>Membres: 8,721</p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Rejoindre</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Splatoon</CardTitle>
                <CardDescription>Organisez des parties avec d'autres joueurs</CardDescription>
              </CardHeader>
              <CardContent>
                <p>Membres: 9,842</p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Rejoindre</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>

      {user?.role === "admin" && (
        <div className="container mx-auto px-4 py-12">
          <Card className="border-indigo-200 dark:border-indigo-900">
            <CardHeader>
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-7 w-7 text-indigo-600" />
                <div>
                  <CardTitle>Identité Discord connectée</CardTitle>
                  <CardDescription>
                    Vérification réservée aux administrateurs via la connexion sécurisée du projet.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {discordIdentityQuery.isLoading && (
                <p className="text-sm text-gray-500">Vérification en cours…</p>
              )}
              {discordIdentityQuery.isError && (
                <p className="text-sm text-red-600">
                  {discordIdentityQuery.error.message}
                </p>
              )}
              {discordIdentityQuery.data && (
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">
                    {discordIdentityQuery.data.globalName || discordIdentityQuery.data.username}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    @{discordIdentityQuery.data.username}
                  </p>
                  <p className="font-mono text-xs text-gray-500">
                    ID : {discordIdentityQuery.data.id}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Section Compatibilité */}
      <div className="container mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-4 text-center">Compatibilité avec la Wii U</h2>
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0 md:w-1/2">
              <img 
                src="/images/wiiu-gamepad.png" 
                alt="Wii U GamePad" 
                className="mx-auto"
                onError={(e) => {
                  e.currentTarget.src = "https://via.placeholder.com/400x250?text=Wii+U+GamePad";
                }}
              />
            </div>
            <div className="md:w-1/2 space-y-4">
              <div className="flex items-start">
                <div className="bg-green-500 rounded-full p-1 mr-3 mt-1">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p>Support complet du GamePad avec affichage optimisé</p>
              </div>
              <div className="flex items-start">
                <div className="bg-green-500 rounded-full p-1 mr-3 mt-1">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p>Utilisation de l'écran tactile pour la navigation</p>
              </div>
              <div className="flex items-start">
                <div className="bg-green-500 rounded-full p-1 mr-3 mt-1">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p>Compatible avec les manettes Wii U Pro et télécommandes Wii</p>
              </div>
              <div className="flex items-start">
                <div className="bg-green-500 rounded-full p-1 mr-3 mt-1">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p>Support du microphone intégré pour le chat vocal</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
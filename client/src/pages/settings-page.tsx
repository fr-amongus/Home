import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Settings, 
  Globe, 
  Users, 
  Tv, 
  MessageSquare, 
  Shield, 
  Eye, 
  Bell
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  
  // États pour les paramètres
  const [riiverseEnabled, setRiiverseEnabled] = useState(true);
  const [tviiEnabled, setTviiEnabled] = useState(true);
  const [discordEnabled, setDiscordEnabled] = useState(true);
  const [miiverseRedirect, setMiiverseRedirect] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [parentalControls, setParentalControls] = useState(false);
  
  // Langues disponibles
  const languages = [
    { code: "fr", name: "Français" },
    { code: "en", name: "English" },
    { code: "es", name: "Español" },
    { code: "de", name: "Deutsch" },
    { code: "ja", name: "日本語" }
  ];

  // Gérer le changement de langue
  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    toast({
      title: t("settings.languageChanged"),
      description: t("settings.languageChangedDesc"),
    });
  };

  // Gérer le changement des paramètres Riiverse
  const handleRiiverseToggle = () => {
    setRiiverseEnabled(!riiverseEnabled);
    toast({
      title: !riiverseEnabled ? t("settings.riiverseEnabled") : t("settings.riiverseDisabled"),
      description: !riiverseEnabled ? t("settings.riiverseEnabledDesc") : t("settings.riiverseDisabledDesc"),
    });
  };

  // Gérer le changement de la redirection Miiverse
  const handleMiiverseRedirectToggle = () => {
    setMiiverseRedirect(!miiverseRedirect);
    toast({
      title: !miiverseRedirect ? t("settings.miiverseRedirectEnabled") : t("settings.miiverseRedirectDisabled"),
      description: !miiverseRedirect ? t("settings.miiverseRedirectEnabledDesc") : t("settings.miiverseRedirectDisabledDesc"),
    });
  };

  // Gérer le changement des paramètres TVii+
  const handleTviiToggle = () => {
    setTviiEnabled(!tviiEnabled);
    toast({
      title: !tviiEnabled ? t("settings.tviiEnabled") : t("settings.tviiDisabled"),
      description: !tviiEnabled ? t("settings.tviiEnabledDesc") : t("settings.tviiDisabledDesc"),
    });
  };

  // Gérer le changement des paramètres Discord
  const handleDiscordToggle = () => {
    setDiscordEnabled(!discordEnabled);
    toast({
      title: !discordEnabled ? t("settings.discordEnabled") : t("settings.discordDisabled"),
      description: !discordEnabled ? t("settings.discordEnabledDesc") : t("settings.discordDisabledDesc"),
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F0F0]">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4 flex-grow">
        <div className="flex items-center mb-6">
          <Settings className="h-8 w-8 mr-2 text-gray-700" />
          <h1 className="text-3xl font-bold text-gray-800">Paramètres</h1>
        </div>
        
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid grid-cols-4 mb-8">
            <TabsTrigger value="general" className="flex items-center">
              <Settings className="h-4 w-4 mr-2" />
              Général
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center">
              <Globe className="h-4 w-4 mr-2" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              Sécurité
            </TabsTrigger>
            <TabsTrigger value="appearance" className="flex items-center">
              <Eye className="h-4 w-4 mr-2" />
              Apparence
            </TabsTrigger>
          </TabsList>
          
          {/* Onglet Général */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres généraux</CardTitle>
                <CardDescription>
                  Gérer les paramètres généraux de la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Langue</h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex flex-col space-y-1.5">
                      <Label htmlFor="language">Langue de l'interface</Label>
                      <Select value={language} onValueChange={handleLanguageChange}>
                        <SelectTrigger id="language">
                          <SelectValue placeholder="Sélectionnez une langue" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {languages.map((lang) => (
                            <SelectItem key={lang.code} value={lang.code}>
                              {lang.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notifications</h3>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="notifications">Activer les notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Recevoir des notifications pour les événements importants
                      </p>
                    </div>
                    <Switch
                      id="notifications"
                      checked={notifications}
                      onCheckedChange={setNotifications}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Onglet Applications */}
          <TabsContent value="applications">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Riiverse */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center mr-3">
                      <Users className="text-white h-6 w-6" />
                    </div>
                    <CardTitle>Riiverse</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pb-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="riiverse-status">Activer Riiverse</Label>
                      <p className="text-sm text-muted-foreground">
                        Active ou désactive l'application Riiverse
                      </p>
                    </div>
                    <Switch
                      id="riiverse-status"
                      checked={riiverseEnabled}
                      onCheckedChange={handleRiiverseToggle}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <div className="space-y-0.5">
                      <Label htmlFor="miiverse-redirect">Redirection Miiverse</Label>
                      <p className="text-sm text-muted-foreground">
                        Redirige les appels à Miiverse vers Riiverse
                      </p>
                    </div>
                    <Switch
                      id="miiverse-redirect"
                      checked={miiverseRedirect}
                      onCheckedChange={handleMiiverseRedirectToggle}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" className="w-full">
                    Paramètres avancés
                  </Button>
                </CardFooter>
              </Card>
              
              {/* TVii+ */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mr-3">
                      <Tv className="text-white h-6 w-6" />
                    </div>
                    <CardTitle>TVii+</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="tvii-status">Activer TVii+</Label>
                      <p className="text-sm text-muted-foreground">
                        Active ou désactive l'application TVii+
                      </p>
                    </div>
                    <Switch
                      id="tvii-status"
                      checked={tviiEnabled}
                      onCheckedChange={handleTviiToggle}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" className="w-full">
                    Paramètres avancés
                  </Button>
                </CardFooter>
              </Card>
              
              {/* Discord */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-lg bg-discord-purple flex items-center justify-center mr-3">
                      <MessageSquare className="text-white h-6 w-6" />
                    </div>
                    <CardTitle>Discord</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="discord-status">Activer Discord</Label>
                      <p className="text-sm text-muted-foreground">
                        Active ou désactive l'application Discord
                      </p>
                    </div>
                    <Switch
                      id="discord-status"
                      checked={discordEnabled}
                      onCheckedChange={handleDiscordToggle}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" className="w-full">
                    Paramètres avancés
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
          
          {/* Onglet Sécurité */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de sécurité</CardTitle>
                <CardDescription>
                  Gérer les paramètres de sécurité et de confidentialité
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Contrôle parental</h3>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="parental-controls">Activer le contrôle parental</Label>
                      <p className="text-sm text-muted-foreground">
                        Limite l'accès à certains contenus pour les enfants
                      </p>
                    </div>
                    <Switch
                      id="parental-controls"
                      checked={parentalControls}
                      onCheckedChange={setParentalControls}
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Mots de passe</h3>
                  <p className="text-sm text-muted-foreground">
                    Chaque service (Riiverse, TVii+ et Discord) utilise des systèmes d'authentification distincts. 
                    Pour votre sécurité, vous devez créer des comptes séparés avec des mots de passe différents pour chaque service.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button variant="outline" size="sm">
                      Paramètres Riiverse
                    </Button>
                    <Button variant="outline" size="sm">
                      Paramètres TVii+
                    </Button>
                    <Button variant="outline" size="sm">
                      Paramètres Discord
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Onglet Apparence */}
          <TabsContent value="appearance">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres d'apparence</CardTitle>
                <CardDescription>
                  Personnaliser l'apparence de l'interface
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Thème</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" className="justify-start h-auto p-4 border-2 border-primary">
                      <div className="space-y-1 text-left">
                        <div className="font-medium">Clair</div>
                        <div className="text-sm text-muted-foreground">
                          Thème clair pour une utilisation de jour
                        </div>
                      </div>
                    </Button>
                    <Button variant="outline" className="justify-start h-auto p-4">
                      <div className="space-y-1 text-left">
                        <div className="font-medium">Sombre</div>
                        <div className="text-sm text-muted-foreground">
                          Thème sombre pour une utilisation de nuit
                        </div>
                      </div>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      
      <Footer />
    </div>
  );
}
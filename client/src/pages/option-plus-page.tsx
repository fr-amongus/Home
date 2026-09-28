import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Settings, Wifi, Volume2, Gamepad2, Monitor, Shield, Download, RefreshCw, Activity, Users, Mail, Tv, Radio, Globe, Smartphone, Battery, Signal, AppWindow, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface AppStatus {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'updating' | 'error';
  version: string;
  lastUpdate: string;
  icon: any;
  notifications: number;
}

const homeApps: AppStatus[] = [
  {
    id: 'riiverse',
    name: 'Riiverse',
    status: 'active',
    version: '2.1.5',
    lastUpdate: '2025-01-08',
    icon: Users,
    notifications: 3
  },
  {
    id: 'tvii',
    name: 'TVii+',
    status: 'active',
    version: '1.8.2',
    lastUpdate: '2025-01-07',
    icon: Tv,
    notifications: 0
  },
  {
    id: 'mail',
    name: 'Home Mail',
    status: 'active',
    version: '1.4.1',
    lastUpdate: '2025-01-06',
    icon: Mail,
    notifications: 12
  },
  {
    id: 'news',
    name: 'Home News',
    status: 'updating',
    version: '1.2.0',
    lastUpdate: '2025-01-08',
    icon: Globe,
    notifications: 5
  },
  {
    id: 'radio',
    name: 'Radio U',
    status: 'inactive',
    version: '0.9.5',
    lastUpdate: '2025-01-05',
    icon: Radio,
    notifications: 0
  }
];

export default function OptionPlusPage() {
  const { user } = useAuth();
  const [currentSection, setCurrentSection] = useState<'dashboard' | 'apps' | 'system' | 'network' | 'gamepad'>('dashboard');
  const { data: installedApps = [] } = useQuery<Array<{ slug: string; name: string; description: string | null; iconUrl: string | null; version: number }>>({
    queryKey: ["/api/apps"],
    staleTime: 30_000,
  });
  
  // États des paramètres système
  const [systemSettings, setSystemSettings] = useState({
    autoUpdate: true,
    notifications: true,
    backgroundSync: true,
    dataCollection: false,
    volume: [75],
    brightness: [85],
    sleepTimer: 30
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'updating': return 'bg-blue-100 text-blue-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'inactive': return 'Inactif';
      case 'updating': return 'Mise à jour...';
      case 'error': return 'Erreur';
      default: return 'Inconnu';
    }
  };

  const sidebarItems = [
    { id: 'dashboard', name: 'Tableau de bord', icon: Activity },
    { id: 'apps', name: 'Applications', icon: Smartphone },
    { id: 'system', name: 'Système', icon: Settings },
    { id: 'network', name: 'Réseau', icon: Wifi },
    { id: 'gamepad', name: 'GamePad', icon: Gamepad2 }
  ];

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-slate-600 flex items-center justify-center">
              <Settings className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Option+</h1>
              <p className="text-gray-600">Centre de contrôle universel pour l'écosystème home.general.com</p>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Console connectée</span>
              </div>
              <div className="flex items-center gap-2">
                <Signal className="w-4 h-4" />
                <span>Signal excellent</span>
              </div>
              <div className="flex items-center gap-2">
                <Battery className="w-4 h-4" />
                <span>GamePad: 85%</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Button
                        key={item.id}
                        variant={currentSection === item.id ? 'default' : 'ghost'}
                        className="w-full justify-start"
                        onClick={() => setCurrentSection(item.id as any)}
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {item.name}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contenu principal */}
          <div className="lg:col-span-9 space-y-6">
            {currentSection === 'dashboard' && (
              <>
                {/* Vue d'ensemble */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Apps actives</p>
                          <p className="text-2xl font-bold">
                            {homeApps.filter(app => app.status === 'active').length}
                          </p>
                        </div>
                        <Activity className="w-8 h-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Notifications</p>
                          <p className="text-2xl font-bold">
                            {homeApps.reduce((sum, app) => sum + app.notifications, 0)}
                          </p>
                        </div>
                        <Mail className="w-8 h-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Stockage</p>
                          <p className="text-2xl font-bold">12.4GB</p>
                        </div>
                        <Monitor className="w-8 h-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Mise à jour</p>
                          <p className="text-sm font-bold text-green-600">À jour</p>
                        </div>
                        <RefreshCw className="w-8 h-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Applications récentes */}
                <Card>
                  <CardHeader>
                    <CardTitle>État des applications</CardTitle>
                    <CardDescription>Vue d'ensemble de vos applications home.general.com</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {homeApps.map((app) => {
                        const Icon = app.icon;
                        return (
                          <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <Icon className="w-8 h-8 text-gray-600" />
                              <div>
                                <h4 className="font-medium">{app.name}</h4>
                                <p className="text-sm text-gray-600">Version {app.version}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              {app.notifications > 0 && (
                                <Badge variant="destructive">{app.notifications}</Badge>
                              )}
                              <Badge className={getStatusColor(app.status)}>
                                {getStatusText(app.status)}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {currentSection === 'apps' && (
              <Card>
                <CardHeader>
                  <CardTitle>Gestion des applications</CardTitle>
                  <CardDescription>Gérez vos applications home.general.com</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {homeApps.map((app) => {
                      const Icon = app.icon;
                      return (
                        <div key={app.id} className="p-6 border rounded-lg">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <Icon className="w-10 h-10 text-gray-600" />
                              <div>
                                <h3 className="text-lg font-semibold">{app.name}</h3>
                                <p className="text-sm text-gray-600">Version {app.version} • Mis à jour le {app.lastUpdate}</p>
                              </div>
                            </div>
                            <Badge className={getStatusColor(app.status)}>
                              {getStatusText(app.status)}
                            </Badge>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <RefreshCw className="w-4 h-4 mr-2" />
                              Mettre à jour
                            </Button>
                            <Button size="sm" variant="outline">
                              <Download className="w-4 h-4 mr-2" />
                              Réinstaller
                            </Button>
                            <Button size="sm" variant="outline">
                              <Settings className="w-4 h-4 mr-2" />
                              Paramètres
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                     {installedApps.length > 0 && (
                       <div className="space-y-3 border-t pt-5">
                         <div>
                           <h3 className="text-lg font-semibold">Intégrations administrées</h3>
                           <p className="text-sm text-gray-600">Applications HTML et web compilées ajoutées depuis le tableau de bord.</p>
                         </div>
                         {installedApps.map((app) => (
                           <div key={app.slug} className="flex items-center gap-3 rounded-lg border p-4">
                             {app.iconUrl ? <img src={app.iconUrl} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <AppWindow className="h-9 w-9 text-primary" />}
                             <div className="min-w-0 flex-1">
                               <p className="font-medium">{app.name}</p>
                               <p className="truncate text-sm text-gray-600">{app.description || "Application intégrée"} · Version {app.version}</p>
                             </div>
                             <a href={`/apps/${app.slug}`}><Button size="sm" variant="outline" className="gap-2"><ExternalLink className="h-4 w-4" /> Ouvrir</Button></a>
                           </div>
                         ))}
                       </div>
                     )}
                  </div>
                </CardContent>
              </Card>
            )}

            {currentSection === 'system' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Paramètres système</CardTitle>
                    <CardDescription>Configurez votre console et les services</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Mises à jour automatiques</h4>
                        <p className="text-sm text-gray-600">Met à jour automatiquement les applications</p>
                      </div>
                      <Switch 
                        checked={systemSettings.autoUpdate}
                        onCheckedChange={(checked) => 
                          setSystemSettings(prev => ({ ...prev, autoUpdate: checked }))
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Notifications</h4>
                        <p className="text-sm text-gray-600">Recevoir les notifications des applications</p>
                      </div>
                      <Switch 
                        checked={systemSettings.notifications}
                        onCheckedChange={(checked) => 
                          setSystemSettings(prev => ({ ...prev, notifications: checked }))
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Synchronisation en arrière-plan</h4>
                        <p className="text-sm text-gray-600">Synchronise les données automatiquement</p>
                      </div>
                      <Switch 
                        checked={systemSettings.backgroundSync}
                        onCheckedChange={(checked) => 
                          setSystemSettings(prev => ({ ...prev, backgroundSync: checked }))
                        }
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium mb-2">Volume système</h4>
                        <Slider
                          value={systemSettings.volume}
                          onValueChange={(value) => 
                            setSystemSettings(prev => ({ ...prev, volume: value }))
                          }
                          max={100}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm text-gray-600">0%</span>
                          <span className="text-sm font-medium">{systemSettings.volume[0]}%</span>
                          <span className="text-sm text-gray-600">100%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium mb-2">Luminosité GamePad</h4>
                        <Slider
                          value={systemSettings.brightness}
                          onValueChange={(value) => 
                            setSystemSettings(prev => ({ ...prev, brightness: value }))
                          }
                          max={100}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm text-gray-600">0%</span>
                          <span className="text-sm font-medium">{systemSettings.brightness[0]}%</span>
                          <span className="text-sm text-gray-600">100%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Confidentialité et sécurité</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Collecte de données de diagnostic</h4>
                        <p className="text-sm text-gray-600">Aide à améliorer les services</p>
                      </div>
                      <Switch 
                        checked={systemSettings.dataCollection}
                        onCheckedChange={(checked) => 
                          setSystemSettings(prev => ({ ...prev, dataCollection: checked }))
                        }
                      />
                    </div>
                    
                    <Button variant="outline" className="w-full">
                      <Shield className="w-4 h-4 mr-2" />
                      Gérer les paramètres de confidentialité
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}

            {currentSection === 'network' && (
              <Card>
                <CardHeader>
                  <CardTitle>Paramètres réseau</CardTitle>
                  <CardDescription>Configuration de la connexion internet</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div>
                        <h4 className="font-medium text-green-800">Connexion active</h4>
                        <p className="text-sm text-green-600">Connecté via WiFi • home-network</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Vitesse de téléchargement</h4>
                      <p className="text-2xl font-bold text-blue-600">45.2 Mbps</p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Ping</h4>
                      <p className="text-2xl font-bold text-green-600">12 ms</p>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="w-full">
                    <Wifi className="w-4 h-4 mr-2" />
                    Tester la connexion
                  </Button>
                </CardContent>
              </Card>
            )}

            {currentSection === 'gamepad' && (
              <Card>
                <CardHeader>
                  <CardTitle>Paramètres GamePad</CardTitle>
                  <CardDescription>Configuration du contrôleur GamePad</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">État de la batterie</h4>
                      <div className="flex items-center gap-3">
                        <Battery className="w-6 h-6 text-green-600" />
                        <div className="flex-1">
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div className="bg-green-600 h-3 rounded-full" style={{ width: '85%' }}></div>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">85% • 4h restantes</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Signal</h4>
                      <div className="flex items-center gap-3">
                        <Signal className="w-6 h-6 text-green-600" />
                        <div>
                          <p className="font-medium text-green-600">Excellent</p>
                          <p className="text-sm text-gray-600">Aucune latence détectée</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-3">Paramètres de sensibilité</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Stick analogique gauche</label>
                        <Slider defaultValue={[75]} max={100} step={1} className="mt-2" />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Stick analogique droit</label>
                        <Slider defaultValue={[75]} max={100} step={1} className="mt-2" />
                      </div>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="w-full">
                    <Gamepad2 className="w-4 h-4 mr-2" />
                    Calibrer le GamePad
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
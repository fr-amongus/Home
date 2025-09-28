import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Shield, Swords, Target, MapPin, Users, Timer, Trophy, Settings, RefreshCw, Play, Pause } from "lucide-react";

interface Zone {
  id: string;
  name: string;
  type: 'industrial' | 'residential' | 'military' | 'natural';
  dangerLevel: 1 | 2 | 3 | 4 | 5;
  damagePercentage: number;
  population: number;
  defensePoints: number;
  status: 'safe' | 'warning' | 'critical' | 'destroyed';
  lastIncident: string;
  resources: {
    shields: number;
    repairs: number;
    energy: number;
  };
}

interface Player {
  id: string;
  name: string;
  level: number;
  score: number;
  zonesControlled: number;
  achievements: string[];
  isOnline: boolean;
}

const mockZones: Zone[] = [
  {
    id: "zone_alpha",
    name: "Zone Alpha - District industriel",
    type: "industrial",
    dangerLevel: 3,
    damagePercentage: 35,
    population: 12000,
    defensePoints: 850,
    status: "warning",
    lastIncident: "Il y a 2h",
    resources: {
      shields: 75,
      repairs: 45,
      energy: 85
    }
  },
  {
    id: "zone_beta",
    name: "Zone Beta - Quartier résidentiel",
    type: "residential",
    dangerLevel: 2,
    damagePercentage: 15,
    population: 25000,
    defensePoints: 620,
    status: "safe",
    lastIncident: "Il y a 1 jour",
    resources: {
      shields: 90,
      repairs: 80,
      energy: 70
    }
  },
  {
    id: "zone_gamma",
    name: "Zone Gamma - Base militaire",
    type: "military",
    dangerLevel: 5,
    damagePercentage: 65,
    population: 3000,
    defensePoints: 1200,
    status: "critical",
    lastIncident: "Il y a 30min",
    resources: {
      shields: 25,
      repairs: 10,
      energy: 40
    }
  },
  {
    id: "zone_delta",
    name: "Zone Delta - Réserve naturelle",
    type: "natural",
    dangerLevel: 1,
    damagePercentage: 5,
    population: 500,
    defensePoints: 300,
    status: "safe",
    lastIncident: "Il y a 3 jours",
    resources: {
      shields: 95,
      repairs: 100,
      energy: 100
    }
  }
];

const mockPlayers: Player[] = [
  {
    id: "player_1",
    name: "Commander Nova",
    level: 45,
    score: 128450,
    zonesControlled: 8,
    achievements: ["Zone Master", "Defense Expert", "Repair Specialist"],
    isOnline: true
  },
  {
    id: "player_2",
    name: "Shield Guardian",
    level: 38,
    score: 95620,
    zonesControlled: 6,
    achievements: ["Shield Master", "Population Saver"],
    isOnline: true
  },
  {
    id: "player_3",
    name: "Zone Keeper",
    level: 52,
    score: 187340,
    zonesControlled: 12,
    achievements: ["Elite Commander", "Zone Master", "Crisis Manager"],
    isOnline: false
  }
];

const getZoneIcon = (type: string) => {
  switch (type) {
    case 'industrial': return Zap;
    case 'residential': return Users;
    case 'military': return Shield;
    case 'natural': return MapPin;
    default: return MapPin;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'safe': return 'bg-green-100 text-green-800';
    case 'warning': return 'bg-yellow-100 text-yellow-800';
    case 'critical': return 'bg-red-100 text-red-800';
    case 'destroyed': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getDangerColor = (level: number) => {
  if (level <= 2) return 'text-green-600';
  if (level <= 3) return 'text-yellow-600';
  return 'text-red-600';
};

export default function DegatsZonePage() {
  const [selectedZone, setSelectedZone] = useState<Zone>(mockZones[0]);
  const [gameRunning, setGameRunning] = useState(false);
  const [currentPlayer] = useState<Player>(mockPlayers[0]);
  const [gameTime, setGameTime] = useState(0);

  const toggleGame = () => {
    setGameRunning(!gameRunning);
    if (!gameRunning) {
      // Simuler le temps de jeu
      const interval = setInterval(() => {
        setGameTime(prev => prev + 1);
      }, 1000);
      
      setTimeout(() => {
        clearInterval(interval);
        setGameRunning(false);
      }, 300000); // Stop after 5 minutes
    }
  };

  const repairZone = (zoneId: string) => {
    // Logique de réparation simulée
    alert(`Réparation de la ${selectedZone.name} initiée !`);
  };

  const activateShield = (zoneId: string) => {
    // Logique d'activation de bouclier simulée
    alert(`Bouclier activé pour la ${selectedZone.name} !`);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
              <Target className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dégâts de Zone</h1>
              <p className="text-gray-600">Jeu de gestion de crise et défense territoriale</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${gameRunning ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="text-gray-600">{gameRunning ? 'Partie en cours' : 'En attente'}</span>
            </div>
            {gameRunning && (
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-blue-600" />
                <span className="text-gray-600">Temps: {formatTime(gameTime)}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-600" />
              <span className="text-gray-600">Score: {currentPlayer.score.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Zone principale */}
          <div className="lg:col-span-8">
            {/* Contrôles de jeu */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Centre de commande</CardTitle>
                    <CardDescription>Gérez les zones et défendez les populations</CardDescription>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={toggleGame}
                      className={gameRunning ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
                    >
                      {gameRunning ? (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Démarrer
                        </>
                      )}
                    </Button>
                    <Button variant="outline">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Nouvelle partie
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Tabs defaultValue="zones" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="zones">Zones</TabsTrigger>
                <TabsTrigger value="actions">Actions</TabsTrigger>
                <TabsTrigger value="leaderboard">Classement</TabsTrigger>
              </TabsList>

              <TabsContent value="zones" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>État des zones</CardTitle>
                    <CardDescription>Surveillez et protégez vos territoires</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockZones.map((zone) => {
                        const Icon = getZoneIcon(zone.type);
                        
                        return (
                          <div 
                            key={zone.id}
                            className={`p-4 border rounded-lg cursor-pointer hover:shadow-md transition-all ${
                              selectedZone.id === zone.id ? 'border-orange-500 bg-orange-50' : 'border-gray-200'
                            }`}
                            onClick={() => setSelectedZone(zone)}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                  <Icon className="w-6 h-6 text-orange-600" />
                                </div>
                                <div>
                                  <h4 className="font-medium">{zone.name}</h4>
                                  <p className="text-sm text-gray-600">Population: {zone.population.toLocaleString()}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <Badge className={getStatusColor(zone.status)}>
                                  {zone.status === 'safe' ? 'Sécurisé' :
                                   zone.status === 'warning' ? 'Attention' :
                                   zone.status === 'critical' ? 'Critique' : 'Détruit'}
                                </Badge>
                                <div className={`text-sm font-bold ${getDangerColor(zone.dangerLevel)}`}>
                                  Niveau {zone.dangerLevel}
                                </div>
                              </div>
                            </div>
                            
                            {/* Barres de progression */}
                            <div className="space-y-2">
                              <div>
                                <div className="flex items-center justify-between text-sm mb-1">
                                  <span>Dégâts</span>
                                  <span>{zone.damagePercentage}%</span>
                                </div>
                                <Progress 
                                  value={zone.damagePercentage} 
                                  className="h-2"
                                />
                              </div>
                              
                              <div className="grid grid-cols-3 gap-3 text-xs">
                                <div>
                                  <span className="text-gray-600">Boucliers: </span>
                                  <span className="font-medium text-blue-600">{zone.resources.shields}%</span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Réparations: </span>
                                  <span className="font-medium text-green-600">{zone.resources.repairs}%</span>
                                </div>
                                <div>
                                  <span className="text-gray-600">Énergie: </span>
                                  <span className="font-medium text-yellow-600">{zone.resources.energy}%</span>
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-xs text-gray-500 mt-2">
                              Dernier incident: {zone.lastIncident} • {zone.defensePoints} pts défense
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="actions">
                <Card>
                  <CardHeader>
                    <CardTitle>Actions disponibles</CardTitle>
                    <CardDescription>Gérez la zone sélectionnée: {selectedZone.name}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button 
                        className="h-24 flex flex-col gap-2 bg-blue-600 hover:bg-blue-700"
                        onClick={() => activateShield(selectedZone.id)}
                        disabled={selectedZone.resources.shields < 50}
                      >
                        <Shield className="w-8 h-8" />
                        <div className="text-center">
                          <div className="font-medium">Activer bouclier</div>
                          <div className="text-xs opacity-90">Coût: 50 pts bouclier</div>
                        </div>
                      </Button>
                      
                      <Button 
                        variant="outline"
                        className="h-24 flex flex-col gap-2"
                        onClick={() => repairZone(selectedZone.id)}
                        disabled={selectedZone.resources.repairs < 30}
                      >
                        <Settings className="w-8 h-8" />
                        <div className="text-center">
                          <div className="font-medium">Réparer zone</div>
                          <div className="text-xs text-gray-600">Coût: 30 pts réparation</div>
                        </div>
                      </Button>
                      
                      <Button 
                        variant="outline"
                        className="h-24 flex flex-col gap-2"
                        disabled={selectedZone.resources.energy < 40}
                      >
                        <Zap className="w-8 h-8" />
                        <div className="text-center">
                          <div className="font-medium">Boost énergie</div>
                          <div className="text-xs text-gray-600">Coût: 40 pts énergie</div>
                        </div>
                      </Button>
                      
                      <Button 
                        variant="outline"
                        className="h-24 flex flex-col gap-2"
                      >
                        <Users className="w-8 h-8" />
                        <div className="text-center">
                          <div className="font-medium">Évacuation</div>
                          <div className="text-xs text-gray-600">Urgence seulement</div>
                        </div>
                      </Button>
                    </div>
                    
                    <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <h4 className="font-medium text-yellow-800 mb-2">Conseils stratégiques</h4>
                      <ul className="text-sm text-yellow-700 space-y-1">
                        <li>• Priorisez les zones avec une forte population</li>
                        <li>• Activez les boucliers avant les attaques majeures</li>
                        <li>• Gérez vos ressources selon le niveau de danger</li>
                        <li>• Les zones militaires offrent plus de points de défense</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="leaderboard">
                <Card>
                  <CardHeader>
                    <CardTitle>Classement des joueurs</CardTitle>
                    <CardDescription>Meilleurs gestionnaires de zones</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockPlayers.map((player, index) => (
                        <div 
                          key={player.id} 
                          className={`p-4 border rounded-lg ${
                            player.id === currentPlayer.id ? 'border-orange-500 bg-orange-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                                index === 0 ? 'bg-yellow-500' : 
                                index === 1 ? 'bg-gray-400' : 
                                index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                              }`}>
                                {index + 1}
                              </div>
                              <div>
                                <h4 className="font-medium">{player.name}</h4>
                                <p className="text-sm text-gray-600">Niveau {player.level}</p>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="font-bold text-lg">{player.score.toLocaleString()}</div>
                              <div className="text-sm text-gray-600">{player.zonesControlled} zones</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 flex-wrap">
                            {player.achievements.map((achievement) => (
                              <Badge key={achievement} variant="outline" className="text-xs">
                                {achievement}
                              </Badge>
                            ))}
                            {player.isOnline && (
                              <Badge className="bg-green-100 text-green-800 text-xs">En ligne</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profil joueur</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <h3 className="text-xl font-bold">{currentPlayer.name}</h3>
                    <p className="text-gray-600">Niveau {currentPlayer.level}</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Score total</span>
                      <span className="font-bold">{currentPlayer.score.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Zones contrôlées</span>
                      <span className="font-bold">{currentPlayer.zonesControlled}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Succès débloqués</span>
                      <span className="font-bold">{currentPlayer.achievements.length}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ressources globales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Boucliers totaux</span>
                      <span className="font-medium">285/400</span>
                    </div>
                    <Progress value={71} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Kits de réparation</span>
                      <span className="font-medium">235/300</span>
                    </div>
                    <Progress value={78} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Énergie</span>
                      <span className="font-medium">295/400</span>
                    </div>
                    <Progress value={74} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Zones sauvées</span>
                    <span className="font-bold text-green-600">127</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Parties jouées</span>
                    <span className="font-bold">89</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Temps de jeu</span>
                    <span className="font-bold">45h 32m</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Taux de réussite</span>
                    <span className="font-bold text-green-600">87%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Target className="w-4 h-4 mr-2" />
                  Mode entraînement
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Swords className="w-4 h-4 mr-2" />
                  Défis quotidiens
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Trophy className="w-4 h-4 mr-2" />
                  Succès
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Fonctionnalités GamePad</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-orange-100 rounded-full flex items-center justify-center">
                  <Target className="w-6 h-6 text-orange-600" />
                </div>
                <h4 className="font-medium mb-1">Carte tactile</h4>
                <p className="text-sm text-gray-600">Contrôle tactile sur GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Vue d'ensemble</h4>
                <p className="text-sm text-gray-600">Carte complète sur TV</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Mode coopératif</h4>
                <p className="text-sm text-gray-600">Jusqu'à 2 joueurs simultanés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
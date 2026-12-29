import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Car, User, MapPin, Timer, Trophy, Settings, Fuel, Wrench, Star, Users, Navigation, Play, Pause } from "lucide-react";

interface MiiCharacter {
  id: string;
  name: string;
  level: number;
  experience: number;
  maxExperience: number;
  skills: {
    speed: number;
    handling: number;
    acceleration: number;
    brake: number;
  };
  achievements: string[];
  favoriteVehicle: string;
  totalRaces: number;
  wins: number;
}

interface Vehicle {
  id: string;
  name: string;
  type: 'motorcycle' | 'car' | 'kart' | 'truck';
  stats: {
    speed: number;
    handling: number;
    acceleration: number;
    brake: number;
  };
  condition: number;
  fuel: number;
  upgrades: {
    engine: number;
    tires: number;
    suspension: number;
    body: number;
  };
  isUnlocked: boolean;
  price?: number;
}

interface Race {
  id: string;
  name: string;
  track: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  distance: string;
  bestTime?: string;
  completed: boolean;
  rewards: {
    coins: number;
    experience: number;
  };
  requirements?: {
    level: number;
    vehicle?: string;
  };
}

const mockMiiCharacter: MiiCharacter = {
  id: "mii_player",
  name: "Mon Mii",
  level: 15,
  experience: 2450,
  maxExperience: 3000,
  skills: {
    speed: 75,
    handling: 68,
    acceleration: 82,
    brake: 70
  },
  achievements: ["First Win", "Speed Demon", "Perfect Lap", "Mechanic"],
  favoriteVehicle: "sport_bike",
  totalRaces: 47,
  wins: 23
};

const mockVehicles: Vehicle[] = [
  {
    id: "sport_bike",
    name: "Moto Sportive",
    type: "motorcycle",
    stats: {
      speed: 95,
      handling: 75,
      acceleration: 90,
      brake: 70
    },
    condition: 85,
    fuel: 75,
    upgrades: {
      engine: 3,
      tires: 2,
      suspension: 1,
      body: 2
    },
    isUnlocked: true
  },
  {
    id: "racing_car",
    name: "Voiture de Course",
    type: "car",
    stats: {
      speed: 88,
      handling: 90,
      acceleration: 85,
      brake: 95
    },
    condition: 92,
    fuel: 60,
    upgrades: {
      engine: 2,
      tires: 3,
      suspension: 2,
      body: 1
    },
    isUnlocked: true
  },
  {
    id: "mii_kart",
    name: "Kart Mii",
    type: "kart",
    stats: {
      speed: 70,
      handling: 95,
      acceleration: 88,
      brake: 85
    },
    condition: 100,
    fuel: 100,
    upgrades: {
      engine: 1,
      tires: 1,
      suspension: 1,
      body: 1
    },
    isUnlocked: true
  },
  {
    id: "monster_truck",
    name: "Monster Truck",
    type: "truck",
    stats: {
      speed: 60,
      handling: 50,
      acceleration: 65,
      brake: 90
    },
    condition: 78,
    fuel: 40,
    upgrades: {
      engine: 0,
      tires: 0,
      suspension: 0,
      body: 0
    },
    isUnlocked: false,
    price: 5000
  }
];

const mockRaces: Race[] = [
  {
    id: "city_circuit",
    name: "Circuit Urbain",
    track: "Centre-ville de Mii",
    difficulty: "Easy",
    distance: "2.5 km",
    bestTime: "1:45.23",
    completed: true,
    rewards: {
      coins: 100,
      experience: 50
    }
  },
  {
    id: "mountain_pass",
    name: "Col de Montagne",
    track: "Route sinueuse",
    difficulty: "Medium",
    distance: "4.2 km",
    bestTime: "3:12.45",
    completed: true,
    rewards: {
      coins: 200,
      experience: 100
    }
  },
  {
    id: "highway_speed",
    name: "Autoroute de la Vitesse",
    track: "Circuit haute vitesse",
    difficulty: "Hard",
    distance: "6.8 km",
    completed: false,
    rewards: {
      coins: 350,
      experience: 200
    },
    requirements: {
      level: 12
    }
  },
  {
    id: "championship",
    name: "Championnat Mii",
    track: "Circuit professionnel",
    difficulty: "Expert",
    distance: "8.5 km",
    completed: false,
    rewards: {
      coins: 500,
      experience: 350
    },
    requirements: {
      level: 20,
      vehicle: "racing_car"
    }
  }
];

const getVehicleIcon = (type: string) => {
  return Car; // Simplification - tous utilisent la même icône
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'Easy': return 'bg-green-100 text-green-800';
    case 'Medium': return 'bg-yellow-100 text-yellow-800';
    case 'Hard': return 'bg-orange-100 text-orange-800';
    case 'Expert': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default function MiiMotoPage() {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle>(mockVehicles[0]);
  const [raceInProgress, setRaceInProgress] = useState(false);
  const [selectedRace, setSelectedRace] = useState<Race | null>(null);
  const [coins, setCoins] = useState(2850);

  const startRace = (race: Race) => {
    setSelectedRace(race);
    setRaceInProgress(true);
    
    // Simuler une course
    setTimeout(() => {
      setRaceInProgress(false);
      setCoins(prev => prev + race.rewards.coins);
      alert(`Course terminée ! +${race.rewards.coins} pièces, +${race.rewards.experience} XP`);
    }, 5000);
  };

  const upgradeVehicle = (vehicleId: string, component: string) => {
    alert(`Amélioration ${component} pour ${selectedVehicle.name} !`);
  };

  const winRate = Math.round((mockMiiCharacter.wins / mockMiiCharacter.totalRaces) * 100);

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
              <Car className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mii Moto</h1>
              <p className="text-gray-600">Course et transport avec vos Mii</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span className="text-gray-600">{mockMiiCharacter.name} • Niveau {mockMiiCharacter.level}</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-600" />
              <span className="text-gray-600">{mockMiiCharacter.wins}/{mockMiiCharacter.totalRaces} victoires</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-yellow-600">💰</span>
              <span className="text-gray-600">{coins.toLocaleString()} pièces</span>
            </div>
          </div>
        </div>

        {/* Course en cours */}
        {raceInProgress && selectedRace && (
          <Card className="mb-6 border-blue-500 bg-blue-50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <Timer className="w-4 h-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-blue-800">Course en cours</CardTitle>
                  <CardDescription>{selectedRace.name} - {selectedRace.distance}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Progression</span>
                  <span>En cours...</span>
                </div>
                <Progress value={65} className="h-3" />
                <p className="text-sm text-blue-700">
                  Véhicule: {selectedVehicle.name} • Temps estimé: {selectedRace.distance}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-8">
            <Tabs defaultValue="races" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="races">Courses</TabsTrigger>
                <TabsTrigger value="vehicles">Véhicules</TabsTrigger>
                <TabsTrigger value="garage">Garage</TabsTrigger>
                <TabsTrigger value="mii">Mon Mii</TabsTrigger>
              </TabsList>

              <TabsContent value="races" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Courses disponibles</CardTitle>
                    <CardDescription>Choisissez votre prochaine aventure</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockRaces.map((race) => (
                        <div 
                          key={race.id}
                          className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Navigation className="w-6 h-6 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-medium">{race.name}</h4>
                                <p className="text-sm text-gray-600">{race.track} • {race.distance}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Badge className={getDifficultyColor(race.difficulty)}>
                                {race.difficulty}
                              </Badge>
                              {race.completed && (
                                <Badge className="bg-green-100 text-green-800">Terminé</Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-sm">
                                <span className="text-yellow-600">💰</span>
                                <span className="ml-1">{race.rewards.coins}</span>
                              </div>
                              <div className="text-sm">
                                <span className="text-blue-600">⭐</span>
                                <span className="ml-1">{race.rewards.experience} XP</span>
                              </div>
                              {race.bestTime && (
                                <div className="text-sm text-gray-600">
                                  Meilleur: {race.bestTime}
                                </div>
                              )}
                            </div>
                            
                            <Button
                              onClick={() => startRace(race)}
                              disabled={
                                raceInProgress || 
                                Boolean(race.requirements?.level && race.requirements.level > mockMiiCharacter.level) ||
                                Boolean(race.requirements?.vehicle && race.requirements.vehicle !== selectedVehicle.id)
                              }
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              {race.completed ? 'Rejouer' : 'Commencer'}
                            </Button>
                          </div>
                          
                          {race.requirements && (
                            <div className="mt-2 text-xs text-gray-500">
                              Requis: Niveau {race.requirements.level}
                              {race.requirements.vehicle && ` • Véhicule: ${race.requirements.vehicle}`}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="vehicles">
                <Card>
                  <CardHeader>
                    <CardTitle>Sélection de véhicule</CardTitle>
                    <CardDescription>Choisissez votre moyen de transport</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {mockVehicles.map((vehicle) => {
                        const Icon = getVehicleIcon(vehicle.type);
                        
                        return (
                          <div 
                            key={vehicle.id}
                            className={`p-4 border rounded-lg cursor-pointer transition-all ${
                              selectedVehicle.id === vehicle.id ? 
                                'border-blue-500 bg-blue-50' : 
                                vehicle.isUnlocked ? 'border-gray-200 hover:shadow-md' : 'border-gray-200 opacity-50'
                            }`}
                            onClick={() => vehicle.isUnlocked && setSelectedVehicle(vehicle)}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                  <Icon className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                  <h4 className="font-medium">{vehicle.name}</h4>
                                  <p className="text-sm text-gray-600 capitalize">{vehicle.type}</p>
                                </div>
                              </div>
                              
                              {!vehicle.isUnlocked ? (
                                <div className="text-right">
                                  <div className="text-sm text-yellow-600">
                                    💰 {vehicle.price?.toLocaleString()}
                                  </div>
                                  <Button size="sm" variant="outline" disabled={coins < (vehicle.price || 0)}>
                                    Acheter
                                  </Button>
                                </div>
                              ) : selectedVehicle.id === vehicle.id ? (
                                <Badge className="bg-blue-100 text-blue-800">Sélectionné</Badge>
                              ) : null}
                            </div>
                            
                            {vehicle.isUnlocked && (
                              <>
                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                      <span>Vitesse</span>
                                      <span>{vehicle.stats.speed}%</span>
                                    </div>
                                    <Progress value={vehicle.stats.speed} className="h-1" />
                                  </div>
                                  
                                  <div>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                      <span>Maniabilité</span>
                                      <span>{vehicle.stats.handling}%</span>
                                    </div>
                                    <Progress value={vehicle.stats.handling} className="h-1" />
                                  </div>
                                  
                                  <div>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                      <span>Accélération</span>
                                      <span>{vehicle.stats.acceleration}%</span>
                                    </div>
                                    <Progress value={vehicle.stats.acceleration} className="h-1" />
                                  </div>
                                  
                                  <div>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                      <span>Freinage</span>
                                      <span>{vehicle.stats.brake}%</span>
                                    </div>
                                    <Progress value={vehicle.stats.brake} className="h-1" />
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-3">
                                    <span>État: {vehicle.condition}%</span>
                                    <span>Carburant: {vehicle.fuel}%</span>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="garage">
                <Card>
                  <CardHeader>
                    <CardTitle>Garage - {selectedVehicle.name}</CardTitle>
                    <CardDescription>Améliorez et entretenez vos véhicules</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* État du véhicule */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm">État général</span>
                            <span className="font-medium">{selectedVehicle.condition}%</span>
                          </div>
                          <Progress value={selectedVehicle.condition} className="h-2" />
                        </div>
                        
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm">Niveau de carburant</span>
                            <span className="font-medium">{selectedVehicle.fuel}%</span>
                          </div>
                          <Progress value={selectedVehicle.fuel} className="h-2" />
                        </div>
                      </div>
                      
                      {/* Actions de maintenance */}
                      <div className="flex gap-3">
                        <Button variant="outline" className="flex-1">
                          <Wrench className="w-4 h-4 mr-2" />
                          Réparer (150 💰)
                        </Button>
                        <Button variant="outline" className="flex-1">
                          <Fuel className="w-4 h-4 mr-2" />
                          Faire le plein (50 💰)
                        </Button>
                      </div>
                      
                      {/* Améliorations */}
                      <div className="space-y-4">
                        <h4 className="font-medium">Améliorations disponibles</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.entries(selectedVehicle.upgrades).map(([component, level]) => (
                            <div key={component} className="p-3 border rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium capitalize">{component}</span>
                                <div className="flex">
                                  {Array.from({ length: 5 }, (_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-4 h-4 ${
                                        i < level ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              
                              <Button
                                size="sm"
                                variant="outline"
                                className="w-full"
                                onClick={() => upgradeVehicle(selectedVehicle.id, component)}
                                disabled={level >= 5}
                              >
                                {level >= 5 ? 'Max' : `Améliorer (${(level + 1) * 200} 💰)`}
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="mii">
                <Card>
                  <CardHeader>
                    <CardTitle>Profil de {mockMiiCharacter.name}</CardTitle>
                    <CardDescription>Statistiques et progression de votre Mii</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Niveau et expérience */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Niveau {mockMiiCharacter.level}</span>
                          <span className="text-sm text-gray-600">
                            {mockMiiCharacter.experience} / {mockMiiCharacter.maxExperience} XP
                          </span>
                        </div>
                        <Progress 
                          value={(mockMiiCharacter.experience / mockMiiCharacter.maxExperience) * 100} 
                          className="h-3"
                        />
                      </div>
                      
                      {/* Compétences */}
                      <div>
                        <h4 className="font-medium mb-3">Compétences de pilotage</h4>
                        <div className="grid grid-cols-2 gap-4">
                          {Object.entries(mockMiiCharacter.skills).map(([skill, value]) => (
                            <div key={skill}>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="capitalize">{skill}</span>
                                <span>{value}%</span>
                              </div>
                              <Progress value={value} className="h-2" />
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Statistiques */}
                      <div>
                        <h4 className="font-medium mb-3">Statistiques</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">{mockMiiCharacter.totalRaces}</div>
                            <div className="text-sm text-gray-600">Courses totales</div>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{mockMiiCharacter.wins}</div>
                            <div className="text-sm text-gray-600">Victoires</div>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className="text-2xl font-bold text-yellow-600">{winRate}%</div>
                            <div className="text-sm text-gray-600">Taux de victoire</div>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className="text-2xl font-bold text-purple-600">{mockMiiCharacter.achievements.length}</div>
                            <div className="text-sm text-gray-600">Succès</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Succès */}
                      <div>
                        <h4 className="font-medium mb-3">Succès débloqués</h4>
                        <div className="flex flex-wrap gap-2">
                          {mockMiiCharacter.achievements.map((achievement) => (
                            <Badge key={achievement} variant="outline" className="text-sm">
                              🏆 {achievement}
                            </Badge>
                          ))}
                        </div>
                      </div>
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
                <CardTitle>Véhicule actuel</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <Car className="w-16 h-16 mx-auto mb-2 text-blue-600" />
                  <h3 className="font-medium">{selectedVehicle.name}</h3>
                  <p className="text-sm text-gray-600 capitalize">{selectedVehicle.type}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>État</span>
                    <span className={selectedVehicle.condition > 70 ? 'text-green-600' : 'text-red-600'}>
                      {selectedVehicle.condition}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Carburant</span>
                    <span className={selectedVehicle.fuel > 20 ? 'text-green-600' : 'text-red-600'}>
                      {selectedVehicle.fuel}%
                    </span>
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
                  <Play className="w-4 h-4 mr-2" />
                  Course rapide
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Multijoueur
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Trophy className="w-4 h-4 mr-2" />
                  Tournoi
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MapPin className="w-4 h-4 mr-2" />
                  Mode libre
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Objectifs du jour</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Terminer 3 courses ✓</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Gagner une course 2/1</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-300 rounded-full"></div>
                    <span className="text-sm">Améliorer un véhicule</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Fonctionnalités Wii U spéciales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Intégration Mii</h4>
                <p className="text-sm text-gray-600">Utilisez vos Mii comme pilotes</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Navigation className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Carte sur GamePad</h4>
                <p className="text-sm text-gray-600">Navigation tactile sur écran</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-yellow-600" />
                </div>
                <h4 className="font-medium mb-1">Multijoueur local</h4>
                <p className="text-sm text-gray-600">Jusqu'à 4 joueurs simultanés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}

import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Star, Crown, Award, Medal, Target, Users, Calendar, Gift, Settings, Zap, Lock, Unlock } from "lucide-react";

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'gaming' | 'social' | 'creative' | 'exploration' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  points: number;
  progress: number;
  maxProgress: number;
  isUnlocked: boolean;
  unlockedDate?: string;
  icon: any;
  requirements?: string[];
}

interface UserProfile {
  id: string;
  username: string;
  level: number;
  totalPoints: number;
  rank: string;
  trophiesEarned: number;
  completion: number;
  joinDate: string;
  favoriteCategory: string;
  streak: number;
}

const mockAchievements: Achievement[] = [
  {
    id: "first_steps",
    name: "Premiers pas",
    description: "Lancez votre première application home.general.com",
    category: "exploration",
    rarity: "common",
    points: 10,
    progress: 1,
    maxProgress: 1,
    isUnlocked: true,
    unlockedDate: "2025-01-15",
    icon: Target,
  },
  {
    id: "social_butterfly",
    name: "Papillon social",
    description: "Connectez-vous avec 10 amis sur Riiverse",
    category: "social",
    rarity: "rare",
    points: 50,
    progress: 7,
    maxProgress: 10,
    isUnlocked: false,
    icon: Users,
  },
  {
    id: "gaming_master",
    name: "Maître du jeu",
    description: "Terminez 50 niveaux dans les jeux home.general.com",
    category: "gaming",
    rarity: "epic",
    points: 100,
    progress: 32,
    maxProgress: 50,
    isUnlocked: false,
    icon: Trophy,
  },
  {
    id: "creative_genius",
    name: "Génie créatif",
    description: "Créez et partagez 5 contenus créatifs",
    category: "creative",
    rarity: "rare",
    points: 75,
    progress: 3,
    maxProgress: 5,
    isUnlocked: false,
    icon: Star,
  },
  {
    id: "speed_demon",
    name: "Démon de la vitesse",
    description: "Gagnez 25 courses dans Mii Moto",
    category: "gaming",
    rarity: "epic",
    points: 150,
    progress: 18,
    maxProgress: 25,
    isUnlocked: false,
    icon: Zap,
  },
  {
    id: "legendary_hero",
    name: "Héros légendaire",
    description: "Débloquez tous les trophées d'une catégorie",
    category: "special",
    rarity: "legendary",
    points: 500,
    progress: 0,
    maxProgress: 1,
    isUnlocked: false,
    icon: Crown,
    requirements: ["Tous les trophées Gaming", "Niveau 50+"]
  },
  {
    id: "daily_warrior",
    name: "Guerrier quotidien",
    description: "Connectez-vous 30 jours consécutifs",
    category: "social",
    rarity: "epic",
    points: 200,
    progress: 12,
    maxProgress: 30,
    isUnlocked: false,
    icon: Calendar,
  },
  {
    id: "mythic_explorer",
    name: "Explorateur mythique",
    description: "Découvrez toutes les fonctionnalités cachées",
    category: "exploration",
    rarity: "mythic",
    points: 1000,
    progress: 2,
    maxProgress: 15,
    isUnlocked: false,
    icon: Gift,
    requirements: ["Niveau 75+", "200+ heures de jeu"]
  }
];

const mockUserProfile: UserProfile = {
  id: "user_123",
  username: "GamerMii42",
  level: 28,
  totalPoints: 1450,
  rank: "Expert",
  trophiesEarned: 23,
  completion: 65,
  joinDate: "2024-11-15",
  favoriteCategory: "gaming",
  streak: 12
};

const rarityColors = {
  common: "bg-gray-100 text-gray-800 border-gray-300",
  rare: "bg-blue-100 text-blue-800 border-blue-300",
  epic: "bg-purple-100 text-purple-800 border-purple-300",
  legendary: "bg-yellow-100 text-yellow-800 border-yellow-300",
  mythic: "bg-gradient-to-r from-red-100 to-orange-100 text-red-800 border-red-300"
};

const categoryColors = {
  gaming: "bg-green-100 text-green-800",
  social: "bg-blue-100 text-blue-800", 
  creative: "bg-purple-100 text-purple-800",
  exploration: "bg-orange-100 text-orange-800",
  special: "bg-red-100 text-red-800"
};

export default function UrTrophyPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRarity, setSelectedRarity] = useState<string>('all');
  const [showUnlockedOnly, setShowUnlockedOnly] = useState(false);

  const filteredAchievements = mockAchievements.filter(achievement => {
    const categoryMatch = selectedCategory === 'all' || achievement.category === selectedCategory;
    const rarityMatch = selectedRarity === 'all' || achievement.rarity === selectedRarity;
    const unlockedMatch = !showUnlockedOnly || achievement.isUnlocked;
    return categoryMatch && rarityMatch && unlockedMatch;
  });

  const categories = ['all', 'gaming', 'social', 'creative', 'exploration', 'special'];
  const rarities = ['all', 'common', 'rare', 'epic', 'legendary', 'mythic'];

  const unlockedCount = mockAchievements.filter(a => a.isUnlocked).length;
  const totalPoints = mockAchievements.filter(a => a.isUnlocked).reduce((sum, a) => sum + a.points, 0);

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ur Trophy</h1>
              <p className="text-gray-600">Système de trophées et succès pour Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-600" />
              <span className="text-gray-600">{unlockedCount}/{mockAchievements.length} trophées</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-blue-600" />
              <span className="text-gray-600">{totalPoints} points</span>
            </div>
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-purple-600" />
              <span className="text-gray-600">Rang {mockUserProfile.rank}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-8">
            <Tabs defaultValue="achievements" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="achievements">Trophées</TabsTrigger>
                <TabsTrigger value="progress">Progrès</TabsTrigger>
                <TabsTrigger value="leaderboard">Classement</TabsTrigger>
                <TabsTrigger value="rewards">Récompenses</TabsTrigger>
              </TabsList>

              <TabsContent value="achievements" className="space-y-6">
                {/* Filtres */}
                <Card>
                  <CardHeader>
                    <CardTitle>Filtres</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Catégorie</label>
                        <div className="flex gap-2 flex-wrap">
                          {categories.map((category) => (
                            <Button
                              key={category}
                              variant={selectedCategory === category ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setSelectedCategory(category)}
                            >
                              {category === 'all' ? 'Toutes' : 
                               category.charAt(0).toUpperCase() + category.slice(1)}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Rareté</label>
                        <div className="flex gap-2 flex-wrap">
                          {rarities.map((rarity) => (
                            <Button
                              key={rarity}
                              variant={selectedRarity === rarity ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setSelectedRarity(rarity)}
                            >
                              {rarity === 'all' ? 'Toutes' : 
                               rarity.charAt(0).toUpperCase() + rarity.slice(1)}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Liste des trophées */}
                <Card>
                  <CardHeader>
                    <CardTitle>Collection de trophées</CardTitle>
                    <CardDescription>
                      {filteredAchievements.length} trophée{filteredAchievements.length > 1 ? 's' : ''} affiché{filteredAchievements.length > 1 ? 's' : ''}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredAchievements.map((achievement) => {
                        const Icon = achievement.icon;
                        
                        return (
                          <div 
                            key={achievement.id}
                            className={`p-4 border-2 rounded-lg transition-all hover:shadow-md ${
                              achievement.isUnlocked ? rarityColors[achievement.rarity] : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                                  achievement.isUnlocked ? 'bg-white/50' : 'bg-gray-200'
                                }`}>
                                  {achievement.isUnlocked ? (
                                    <Icon className="w-6 h-6 text-yellow-600" />
                                  ) : (
                                    <Lock className="w-6 h-6 text-gray-400" />
                                  )}
                                </div>
                                <div>
                                  <h4 className={`font-medium ${
                                    achievement.isUnlocked ? '' : 'text-gray-500'
                                  }`}>
                                    {achievement.name}
                                  </h4>
                                  <p className={`text-sm ${
                                    achievement.isUnlocked ? 'opacity-90' : 'text-gray-400'
                                  }`}>
                                    {achievement.description}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="text-right">
                                <Badge className={categoryColors[achievement.category]}>
                                  {achievement.category}
                                </Badge>
                                <div className="text-sm font-bold mt-1">
                                  {achievement.points} pts
                                </div>
                              </div>
                            </div>
                            
                            {!achievement.isUnlocked && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span>Progrès</span>
                                  <span>{achievement.progress}/{achievement.maxProgress}</span>
                                </div>
                                <Progress 
                                  value={(achievement.progress / achievement.maxProgress) * 100} 
                                  className="h-2"
                                />
                                
                                {achievement.requirements && (
                                  <div className="text-xs text-gray-500 mt-2">
                                    <span className="font-medium">Requis:</span>
                                    <ul className="ml-2">
                                      {achievement.requirements.map((req, index) => (
                                        <li key={index}>• {req}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}
                            
                            {achievement.isUnlocked && achievement.unlockedDate && (
                              <div className="text-xs opacity-75 mt-2">
                                Débloqué le {achievement.unlockedDate}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="progress">
                <Card>
                  <CardHeader>
                    <CardTitle>Progression par catégorie</CardTitle>
                    <CardDescription>Votre avancement dans chaque domaine</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {['gaming', 'social', 'creative', 'exploration', 'special'].map((category) => {
                        const categoryAchievements = mockAchievements.filter(a => a.category === category);
                        const unlockedInCategory = categoryAchievements.filter(a => a.isUnlocked).length;
                        const progress = (unlockedInCategory / categoryAchievements.length) * 100;
                        
                        return (
                          <div key={category} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium capitalize">{category}</h4>
                              <span className="text-sm text-gray-600">
                                {unlockedInCategory}/{categoryAchievements.length}
                              </span>
                            </div>
                            <Progress value={progress} className="h-3" />
                            <div className="text-xs text-gray-500">
                              {Math.round(progress)}% complété
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="leaderboard">
                <Card>
                  <CardHeader>
                    <CardTitle>Classement mondial</CardTitle>
                    <CardDescription>Top des collectionneurs de trophées</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { rank: 1, name: "TrophyMaster99", points: 8450, trophies: 156 },
                        { rank: 2, name: "AchievementKing", points: 7892, trophies: 142 },
                        { rank: 3, name: "LegendaryGamer", points: 6743, trophies: 128 },
                        { rank: 4, name: mockUserProfile.username, points: mockUserProfile.totalPoints, trophies: mockUserProfile.trophiesEarned, isCurrentUser: true },
                        { rank: 5, name: "ProCollector", points: 1205, trophies: 67 }
                      ].map((player) => (
                        <div 
                          key={player.rank} 
                          className={`p-4 border rounded-lg ${
                            player.isCurrentUser ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                                player.rank === 1 ? 'bg-yellow-500' : 
                                player.rank === 2 ? 'bg-gray-400' : 
                                player.rank === 3 ? 'bg-orange-600' : 'bg-blue-500'
                              }`}>
                                {player.rank}
                              </div>
                              <div>
                                <h4 className="font-medium">{player.name}</h4>
                                <p className="text-sm text-gray-600">{player.trophies} trophées</p>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="font-bold text-lg">{player.points.toLocaleString()}</div>
                              <div className="text-sm text-gray-600">points</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="rewards">
                <Card>
                  <CardHeader>
                    <CardTitle>Récompenses disponibles</CardTitle>
                    <CardDescription>Échangez vos points contre des récompenses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { id: 1, name: "Badge exclusif", cost: 500, description: "Badge spécial pour votre profil", available: true },
                        { id: 2, name: "Thème personnalisé", cost: 1000, description: "Thème unique pour l'interface", available: true },
                        { id: 3, name: "Avatar légendaire", cost: 1500, description: "Avatar rare et exclusif", available: false },
                        { id: 4, name: "Titre prestigieux", cost: 2000, description: "Titre affiché sur votre profil", available: false }
                      ].map((reward) => (
                        <div key={reward.id} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{reward.name}</h4>
                            <div className="text-sm font-bold text-blue-600">
                              {reward.cost} pts
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{reward.description}</p>
                          <Button 
                            size="sm" 
                            className="w-full"
                            disabled={!reward.available || totalPoints < reward.cost}
                          >
                            {reward.available ? 'Échanger' : 'Bientôt disponible'}
                          </Button>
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
                <CardTitle>Profil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Crown className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-lg">{mockUserProfile.username}</h3>
                  <p className="text-gray-600">Niveau {mockUserProfile.level}</p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Points totaux</span>
                    <span className="font-bold">{mockUserProfile.totalPoints}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Rang</span>
                    <Badge className="bg-purple-100 text-purple-800">{mockUserProfile.rank}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Trophées</span>
                    <span className="font-bold text-yellow-600">{mockUserProfile.trophiesEarned}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Série actuelle</span>
                    <span className="font-bold text-green-600">{mockUserProfile.streak} jours</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Completion</span>
                    <span className="font-bold">{mockUserProfile.completion}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trophées récents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockAchievements.filter(a => a.isUnlocked).slice(0, 3).map((achievement) => {
                    const Icon = achievement.icon;
                    return (
                      <div key={achievement.id} className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <Icon className="w-4 h-4 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-sm">{achievement.name}</h5>
                          <p className="text-xs text-gray-600">{achievement.points} points</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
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
                    <span className="text-sm">Connexion quotidienne ✓</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Jouer 30 minutes 2/1</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-300 rounded-full"></div>
                    <span className="text-sm">Débloquer 1 trophée</span>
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
                  <Settings className="w-4 h-4 mr-2" />
                  Paramètres
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Comparer avec amis
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Gift className="w-4 h-4 mr-2" />
                  Codes de récompenses
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Intégration Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-yellow-600" />
                </div>
                <h4 className="font-medium mb-1">Notifications GamePad</h4>
                <p className="text-sm text-gray-600">Alertes de trophées sur GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Medal className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Galerie de trophées</h4>
                <p className="text-sm text-gray-600">Affichage 3D des récompenses</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Partage social</h4>
                <p className="text-sm text-gray-600">Partagez sur Riiverse</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
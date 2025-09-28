import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Zap, Target, Trophy, Users, Calendar, BarChart3, PieChart, LineChart, Settings, Star, Award } from "lucide-react";

interface GameScore {
  id: string;
  gameName: string;
  category: 'action' | 'racing' | 'puzzle' | 'arcade' | 'sports';
  currentScore: number;
  bestScore: number;
  worldRank: number;
  friendsRank: number;
  lastPlayed: string;
  totalPlays: number;
  improvement: number;
  trending: 'up' | 'down' | 'stable';
}

interface PlayerStats {
  totalGames: number;
  totalScore: number;
  worldRank: number;
  level: number;
  experience: number;
  nextLevelExp: number;
  averageImprovement: number;
  playTime: string;
  achievements: number;
  streak: number;
}

interface LeaderboardEntry {
  rank: number;
  playerName: string;
  score: number;
  country: string;
  isCurrentPlayer?: boolean;
  change: 'up' | 'down' | 'new' | 'same';
}

const mockGameScores: GameScore[] = [
  {
    id: "mario_kart",
    gameName: "Mario Kart 8",
    category: "racing",
    currentScore: 8750,
    bestScore: 9200,
    worldRank: 1250,
    friendsRank: 3,
    lastPlayed: "Aujourd'hui",
    totalPlays: 47,
    improvement: 12.5,
    trending: "up"
  },
  {
    id: "splatoon",
    gameName: "Splatoon",
    category: "action",
    currentScore: 15420,
    bestScore: 15420,
    worldRank: 892,
    friendsRank: 1,
    lastPlayed: "Hier",
    totalPlays: 89,
    improvement: -2.3,
    trending: "down"
  },
  {
    id: "tetris_u",
    gameName: "Tetris Ultimate",
    category: "puzzle",
    currentScore: 125000,
    bestScore: 128500,
    worldRank: 340,
    friendsRank: 2,
    lastPlayed: "Il y a 2 jours",
    totalPlays: 156,
    improvement: 0,
    trending: "stable"
  },
  {
    id: "donkey_kong",
    gameName: "Donkey Kong Country",
    category: "arcade",
    currentScore: 45600,
    bestScore: 47200,
    worldRank: 2100,
    friendsRank: 4,
    lastPlayed: "Il y a 3 jours",
    totalPlays: 23,
    improvement: 8.7,
    trending: "up"
  },
  {
    id: "tennis_u",
    gameName: "Tennis U",
    category: "sports",
    currentScore: 2890,
    bestScore: 3100,
    worldRank: 5600,
    friendsRank: 7,
    lastPlayed: "Il y a 1 semaine",
    totalPlays: 12,
    improvement: -5.2,
    trending: "down"
  }
];

const mockPlayerStats: PlayerStats = {
  totalGames: 15,
  totalScore: 587650,
  worldRank: 1847,
  level: 42,
  experience: 15780,
  nextLevelExp: 18000,
  averageImprovement: 4.2,
  playTime: "156h 23m",
  achievements: 78,
  streak: 7
};

const mockLeaderboard: LeaderboardEntry[] = [
  { rank: 1, playerName: "3DScoreMaster", score: 2847650, country: "JP", change: "same" },
  { rank: 2, playerName: "NintendoKing", score: 2759430, country: "US", change: "up" },
  { rank: 3, playerName: "GamepadPro", score: 2654890, country: "GB", change: "down" },
  { rank: 1847, playerName: "Vous", score: 587650, country: "FR", isCurrentPlayer: true, change: "up" },
  { rank: 1848, playerName: "CasualGamer", score: 586420, country: "DE", change: "new" }
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'racing': return Zap;
    case 'action': return Target;
    case 'puzzle': return PieChart;
    case 'arcade': return Trophy;
    case 'sports': return Award;
    default: return Trophy;
  }
};

const getTrendingColor = (trending: string) => {
  switch (trending) {
    case 'up': return 'text-green-600';
    case 'down': return 'text-red-600';
    case 'stable': return 'text-gray-600';
    default: return 'text-gray-600';
  }
};

export default function ThreeDScorePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('week');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredScores = selectedCategory === 'all' 
    ? mockGameScores 
    : mockGameScores.filter(game => game.category === selectedCategory);

  const categories = ['all', 'racing', 'action', 'puzzle', 'arcade', 'sports'];
  const expProgress = (mockPlayerStats.experience / mockPlayerStats.nextLevelExp) * 100;

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
              <BarChart3 className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">3DScore</h1>
              <p className="text-gray-600">Système de scores 3D et statistiques de jeu</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-gray-600">Rang mondial #{mockPlayerStats.worldRank.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-600" />
              <span className="text-gray-600">Niveau {mockPlayerStats.level}</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-blue-600" />
              <span className="text-gray-600">{mockPlayerStats.totalScore.toLocaleString()} points</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-8">
            <Tabs defaultValue="scores" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="scores">Mes Scores</TabsTrigger>
                <TabsTrigger value="analytics">Analyse</TabsTrigger>
                <TabsTrigger value="compare">Comparer</TabsTrigger>
                <TabsTrigger value="leaderboard">Classement</TabsTrigger>
              </TabsList>

              <TabsContent value="scores" className="space-y-6">
                {/* Filtres */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Mes performances</CardTitle>
                      <div className="flex gap-2">
                        <Button
                          variant={viewMode === 'grid' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setViewMode('grid')}
                        >
                          Grille
                        </Button>
                        <Button
                          variant={viewMode === 'list' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setViewMode('list')}
                        >
                          Liste
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 flex-wrap mb-4">
                      {categories.map((category) => (
                        <Button
                          key={category}
                          variant={selectedCategory === category ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedCategory(category)}
                        >
                          {category === 'all' ? 'Tous' : 
                           category.charAt(0).toUpperCase() + category.slice(1)}
                        </Button>
                      ))}
                    </div>

                    {/* Scores des jeux */}
                    <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}>
                      {filteredScores.map((game) => {
                        const Icon = getCategoryIcon(game.category);
                        
                        return (
                          <div 
                            key={game.id}
                            className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                                  <Icon className="w-6 h-6 text-indigo-600" />
                                </div>
                                <div>
                                  <h4 className="font-medium">{game.gameName}</h4>
                                  <p className="text-sm text-gray-600 capitalize">{game.category}</p>
                                </div>
                              </div>
                              
                              <Badge variant="outline" className="text-xs">
                                #{game.worldRank}
                              </Badge>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Score actuel</span>
                                <span className="font-bold">{game.currentScore.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Record personnel</span>
                                <span className="font-bold text-green-600">{game.bestScore.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Rang amis</span>
                                <span className="font-bold text-blue-600">#{game.friendsRank}</span>
                              </div>
                              
                              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                                <span className="text-sm text-gray-600">
                                  Tendance: 
                                  <span className={`ml-1 font-medium ${getTrendingColor(game.trending)}`}>
                                    {game.improvement > 0 ? '+' : ''}{game.improvement}%
                                  </span>
                                </span>
                                <span className="text-xs text-gray-500">{game.lastPlayed}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics">
                <div className="space-y-6">
                  {/* Graphiques de performance */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Analyse de performance</CardTitle>
                      <CardDescription>Vue d'ensemble de votre progression</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold text-green-600">+{mockPlayerStats.averageImprovement}%</div>
                          <div className="text-sm text-gray-600">Progression moyenne</div>
                        </div>
                        
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <LineChart className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                          <div className="text-2xl font-bold text-blue-600">{mockPlayerStats.streak}</div>
                          <div className="text-sm text-gray-600">Série de victoires</div>
                        </div>
                        
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <PieChart className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                          <div className="text-2xl font-bold text-purple-600">{mockPlayerStats.playTime}</div>
                          <div className="text-sm text-gray-600">Temps de jeu total</div>
                        </div>
                      </div>
                      
                      {/* Graphique simulé */}
                      <div className="h-64 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg flex items-center justify-center border">
                        <div className="text-center">
                          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-indigo-600 opacity-50" />
                          <p className="text-gray-600">Graphique de progression 3D</p>
                          <p className="text-sm text-gray-500">Visualisation immersive de vos scores</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Répartition par catégorie */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Répartition par catégorie</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {['racing', 'action', 'puzzle', 'arcade', 'sports'].map((category) => {
                          const categoryGames = mockGameScores.filter(g => g.category === category);
                          const avgScore = categoryGames.reduce((sum, g) => sum + g.currentScore, 0) / categoryGames.length || 0;
                          const maxScore = 20000; // Score maximum simulé
                          
                          return (
                            <div key={category} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-medium capitalize">{category}</span>
                                <span className="text-sm font-bold">{Math.round(avgScore).toLocaleString()}</span>
                              </div>
                              <Progress value={(avgScore / maxScore) * 100} className="h-2" />
                              <div className="text-xs text-gray-500">
                                {categoryGames.length} jeu{categoryGames.length > 1 ? 's' : ''} • 
                                Score moyen: {Math.round(avgScore).toLocaleString()}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="compare">
                <Card>
                  <CardHeader>
                    <CardTitle>Comparaison avec les amis</CardTitle>
                    <CardDescription>Voyez comment vous vous situez par rapport à vos amis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {mockGameScores.slice(0, 3).map((game) => {
                        const Icon = getCategoryIcon(game.category);
                        
                        return (
                          <div key={game.id} className="p-4 border rounded-lg">
                            <div className="flex items-center gap-3 mb-4">
                              <Icon className="w-6 h-6 text-indigo-600" />
                              <div>
                                <h4 className="font-medium">{game.gameName}</h4>
                                <p className="text-sm text-gray-600">Votre rang: #{game.friendsRank}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              {[
                                { name: "TopPlayer42", score: game.bestScore + 1000, rank: 1, isBetter: true },
                                { name: "GameMaster", score: game.bestScore + 500, rank: 2, isBetter: true },
                                { name: "Vous", score: game.currentScore, rank: game.friendsRank, isCurrentPlayer: true },
                                { name: "CasualFun", score: game.currentScore - 200, rank: game.friendsRank + 1, isBetter: false },
                                { name: "Beginner99", score: game.currentScore - 500, rank: game.friendsRank + 2, isBetter: false }
                              ].map((player, index) => (
                                <div 
                                  key={index}
                                  className={`flex items-center justify-between p-2 rounded ${
                                    player.isCurrentPlayer ? 'bg-indigo-50 border border-indigo-200' : ''
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">#{player.rank}</span>
                                    <span className={`text-sm ${player.isCurrentPlayer ? 'font-bold' : ''}`}>
                                      {player.name}
                                    </span>
                                  </div>
                                  <span className="text-sm font-bold">
                                    {player.score.toLocaleString()}
                                  </span>
                                </div>
                              ))}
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
                    <CardDescription>Top des joueurs 3DScore</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {mockLeaderboard.map((entry) => (
                        <div 
                          key={entry.rank}
                          className={`flex items-center justify-between p-3 border rounded-lg ${
                            entry.isCurrentPlayer ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                              entry.rank === 1 ? 'bg-yellow-500' : 
                              entry.rank === 2 ? 'bg-gray-400' : 
                              entry.rank === 3 ? 'bg-orange-600' : 'bg-blue-500'
                            }`}>
                              {entry.rank <= 999 ? entry.rank : '999+'}
                            </div>
                            <div>
                              <h4 className={`font-medium ${entry.isCurrentPlayer ? 'text-indigo-800' : ''}`}>
                                {entry.playerName}
                              </h4>
                              <p className="text-sm text-gray-600">{entry.country}</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="font-bold text-lg">{entry.score.toLocaleString()}</div>
                            <div className={`text-xs ${
                              entry.change === 'up' ? 'text-green-600' : 
                              entry.change === 'down' ? 'text-red-600' : 
                              entry.change === 'new' ? 'text-blue-600' : 'text-gray-600'
                            }`}>
                              {entry.change === 'up' ? '↗️ En hausse' : 
                               entry.change === 'down' ? '↘️ En baisse' : 
                               entry.change === 'new' ? '🆕 Nouveau' : '→ Stable'}
                            </div>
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
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <BarChart3 className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-lg">3DGamer</h3>
                  <p className="text-gray-600">Niveau {mockPlayerStats.level}</p>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Rang mondial</span>
                    <span className="font-bold">#{mockPlayerStats.worldRank.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Score total</span>
                    <span className="font-bold">{mockPlayerStats.totalScore.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Jeux joués</span>
                    <span className="font-bold">{mockPlayerStats.totalGames}</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progression niveau</span>
                    <span>{mockPlayerStats.experience}/{mockPlayerStats.nextLevelExp} XP</span>
                  </div>
                  <Progress value={expProgress} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistiques rapides</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">{mockPlayerStats.achievements}</div>
                    <div className="text-xs text-gray-600">Succès</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">{mockPlayerStats.streak}</div>
                    <div className="text-xs text-gray-600">Série</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-lg font-bold text-purple-600">+{mockPlayerStats.averageImprovement}%</div>
                    <div className="text-xs text-gray-600">Progression</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-lg font-bold text-orange-600">{mockPlayerStats.playTime.split('h')[0]}h</div>
                    <div className="text-xs text-gray-600">Temps total</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Objectifs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Battre votre record ✓</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Top 1000 mondial 2/3</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-300 rounded-full"></div>
                    <span className="text-sm">Niveau 50</span>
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
                  Inviter des amis
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="w-4 h-4 mr-2" />
                  Défis hebdomadaires
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Visualisation 3D sur Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-indigo-100 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-indigo-600" />
                </div>
                <h4 className="font-medium mb-1">Graphiques 3D</h4>
                <p className="text-sm text-gray-600">Visualisation immersive des scores</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
                  <LineChart className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium mb-1">Analyse GamePad</h4>
                <p className="text-sm text-gray-600">Contrôles tactiles avancés</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Suivi en temps réel</h4>
                <p className="text-sm text-gray-600">Statistiques live pendant le jeu</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Pause, Search, ThumbsUp, Share, Bookmark, Users, Clock, Eye, Heart, MessageSquare, Upload, User, Tv, Settings } from "lucide-react";

interface MiiVideo {
  id: string;
  title: string;
  creator: {
    name: string;
    avatar: string;
    subscribers: number;
    verified: boolean;
  };
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  uploadDate: string;
  description: string;
  category: 'gaming' | 'tutorial' | 'creative' | 'entertainment' | 'music';
  tags: string[];
  isWatched?: boolean;
  isLiked?: boolean;
  isSaved?: boolean;
}

interface PlaylistItem {
  id: string;
  name: string;
  videoCount: number;
  thumbnail: string;
  isPublic: boolean;
  createdDate: string;
}

const mockVideos: MiiVideo[] = [
  {
    id: "vid_1",
    title: "Comment créer un Mii parfait - Guide complet",
    creator: {
      name: "MiiMaster",
      avatar: "👨‍💻",
      subscribers: 125000,
      verified: true
    },
    thumbnail: "🎮",
    duration: "12:35",
    views: 487532,
    likes: 23485,
    uploadDate: "Il y a 3 jours",
    description: "Dans cette vidéo, je vous montre comment créer le Mii parfait avec tous les trucs et astuces !",
    category: "tutorial",
    tags: ["Mii", "Création", "Tutorial", "Wii U"],
    isWatched: false,
    isLiked: false,
    isSaved: false
  },
  {
    id: "vid_2", 
    title: "TOP 10 des jeux Wii U en 2025",
    creator: {
      name: "GameReviewMii",
      avatar: "🎯",
      subscribers: 89000,
      verified: true
    },
    thumbnail: "🏆",
    duration: "18:24",
    views: 256789,
    likes: 15670,
    uploadDate: "Il y a 1 semaine",
    description: "Découvrez ma sélection des meilleurs jeux Wii U à jouer absolument cette année !",
    category: "gaming",
    tags: ["Wii U", "Gaming", "Top 10", "Reviews"],
    isWatched: true,
    isLiked: true,
    isSaved: true
  },
  {
    id: "vid_3",
    title: "Musique relaxante avec mes Mii - 1 heure",
    creator: {
      name: "MiiMusic",
      avatar: "🎵",
      subscribers: 45000,
      verified: false
    },
    thumbnail: "🎼",
    duration: "1:00:00",
    views: 123456,
    likes: 8900,
    uploadDate: "Il y a 5 jours",
    description: "Une heure de musique douce et relaxante créée avec mes Mii favoris.",
    category: "music",
    tags: ["Relaxation", "Musique", "Mii", "Ambiance"],
    isWatched: false,
    isLiked: false,
    isSaved: true
  },
  {
    id: "vid_4",
    title: "Construction épique dans home.general.com",
    creator: {
      name: "CreativeMii",
      avatar: "🏗️",
      subscribers: 67000,
      verified: true
    },
    thumbnail: "🏠",
    duration: "25:18",
    views: 89432,
    likes: 5600,
    uploadDate: "Il y a 2 jours",
    description: "Regardez-moi construire une maison incroyable avec tous les outils disponibles !",
    category: "creative",
    tags: ["Construction", "Créatif", "home.general.com", "Architecture"],
    isWatched: false,
    isLiked: false,
    isSaved: false
  },
  {
    id: "vid_5",
    title: "Les moments les plus drôles de Mii Moto",
    creator: {
      name: "FunnyMiiMoments",
      avatar: "😂",
      subscribers: 156000,
      verified: true
    },
    thumbnail: "🏎️",
    duration: "8:42",
    views: 345678,
    likes: 28900,
    uploadDate: "Il y a 4 jours",
    description: "Compilation hilarante des meilleurs moments de course avec les Mii !",
    category: "entertainment",
    tags: ["Drôle", "Mii Moto", "Compilation", "Humour"],
    isWatched: false,
    isLiked: false,
    isSaved: false
  }
];

const mockPlaylists: PlaylistItem[] = [
  {
    id: "playlist_1",
    name: "Mes favoris Mii",
    videoCount: 24,
    thumbnail: "⭐",
    isPublic: false,
    createdDate: "Il y a 2 semaines"
  },
  {
    id: "playlist_2", 
    name: "Tutoriels Wii U",
    videoCount: 12,
    thumbnail: "📚",
    isPublic: true,
    createdDate: "Il y a 1 mois"
  },
  {
    id: "playlist_3",
    name: "Musique pour jouer",
    videoCount: 38,
    thumbnail: "🎵",
    isPublic: true,
    createdDate: "Il y a 3 semaines"
  }
];

export default function GiveMiiRealYouTubePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<MiiVideo | null>(mockVideos[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredVideos = mockVideos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.creator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || video.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'gaming', 'tutorial', 'creative', 'entertainment', 'music'];

  const toggleLike = (videoId: string) => {
    // Logique de like simulée
    console.log(`Toggling like for video ${videoId}`);
  };

  const toggleSave = (videoId: string) => {
    // Logique de sauvegarde simulée
    console.log(`Toggling save for video ${videoId}`);
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-red-600 to-pink-600 flex items-center justify-center">
              <Tv className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Give Mii The Real YouTube</h1>
              <p className="text-gray-600">Plateforme vidéo alternative avec vos Mii</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-red-600" />
              <span className="text-gray-600">2.3M créateurs Mii</span>
            </div>
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4 text-blue-600" />
              <span className="text-gray-600">145M vidéos disponibles</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-600" />
              <span className="text-gray-600">Contenu familial garanti</span>
            </div>
          </div>
        </div>

        {/* Barre de recherche */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher des vidéos, créateurs ou sujets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button className="bg-red-600 hover:bg-red-700">
                <Search className="w-4 h-4 mr-2" />
                Rechercher
              </Button>
            </div>
            
            {/* Filtres par catégorie */}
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
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lecteur vidéo principal */}
          <div className="lg:col-span-8">
            {selectedVideo && (
              <Card className="mb-6">
                <CardContent className="p-0">
                  {/* Zone de lecture vidéo */}
                  <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-700 rounded-t-lg flex items-center justify-center relative">
                    <div className="text-center">
                      <div className="text-8xl mb-4">{selectedVideo.thumbnail}</div>
                      <Button
                        size="lg"
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {isPlaying ? (
                          <Pause className="w-6 h-6 mr-2" />
                        ) : (
                          <Play className="w-6 h-6 mr-2" />
                        )}
                        {isPlaying ? 'Pause' : 'Lire'}
                      </Button>
                    </div>
                    
                    {/* Contrôles de base */}
                    <div className="absolute bottom-4 left-4 text-white">
                      <Badge className="bg-black/50 text-white">
                        {selectedVideo.duration}
                      </Badge>
                    </div>
                    
                    <div className="absolute top-4 right-4">
                      <Button size="sm" variant="secondary">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Informations vidéo */}
                  <div className="p-6">
                    <h2 className="text-xl font-bold mb-3">{selectedVideo.title}</h2>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{selectedVideo.creator.avatar}</div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{selectedVideo.creator.name}</h4>
                            {selectedVideo.creator.verified && (
                              <Badge className="bg-blue-100 text-blue-800 text-xs">✓</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">
                            {selectedVideo.creator.subscribers.toLocaleString()} abonnés
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => toggleLike(selectedVideo.id)}
                          className={selectedVideo.isLiked ? 'bg-red-50 border-red-200' : ''}
                        >
                          <ThumbsUp className={`w-4 h-4 mr-2 ${selectedVideo.isLiked ? 'text-red-600' : ''}`} />
                          {selectedVideo.likes.toLocaleString()}
                        </Button>
                        
                        <Button variant="outline">
                          <Share className="w-4 h-4 mr-2" />
                          Partager
                        </Button>
                        
                        <Button
                          variant="outline"
                          onClick={() => toggleSave(selectedVideo.id)}
                          className={selectedVideo.isSaved ? 'bg-blue-50 border-blue-200' : ''}
                        >
                          <Bookmark className={`w-4 h-4 ${selectedVideo.isSaved ? 'text-blue-600 fill-blue-600' : ''}`} />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {selectedVideo.views.toLocaleString()} vues
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {selectedVideo.uploadDate}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {selectedVideo.category}
                      </Badge>
                    </div>
                    
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{selectedVideo.description}</p>
                      
                      <div className="flex gap-1 flex-wrap mt-3">
                        {selectedVideo.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Commentaires simulés */}
            <Card>
              <CardHeader>
                <CardTitle>Commentaires (247)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { user: "MiiLover", avatar: "😊", comment: "Excellente vidéo ! Très utile pour débuter.", likes: 12 },
                    { user: "GamePadPro", avatar: "🎮", comment: "J'aimerais voir plus de contenu comme ça !", likes: 8 },
                    { user: "CreativeMii42", avatar: "🎨", comment: "Les astuces sont vraiment bonnes, merci !", likes: 15 }
                  ].map((comment, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="text-xl">{comment.avatar}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{comment.user}</span>
                          <span className="text-xs text-gray-500">Il y a 2h</span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.comment}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-xs">
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            {comment.likes}
                          </Button>
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-xs">
                            Répondre
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Tabs defaultValue="suggestions" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
                <TabsTrigger value="playlists">Playlists</TabsTrigger>
              </TabsList>
              
              <TabsContent value="suggestions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Vidéos suggérées</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {filteredVideos.slice(1, 6).map((video) => (
                      <div 
                        key={video.id}
                        className="flex gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
                        onClick={() => setSelectedVideo(video)}
                      >
                        <div className="w-24 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center text-2xl">
                          {video.thumbnail}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-2 mb-1">
                            {video.title}
                          </h4>
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-xs">{video.creator.avatar}</span>
                            <span className="text-xs text-gray-600 truncate">
                              {video.creator.name}
                            </span>
                            {video.creator.verified && (
                              <Badge className="bg-blue-100 text-blue-800 text-xs">✓</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>{video.views.toLocaleString()} vues</span>
                            <span>•</span>
                            <span>{video.uploadDate}</span>
                          </div>
                          <Badge className="bg-gray-100 text-gray-700 text-xs mt-1">
                            {video.duration}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="playlists" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Mes playlists</CardTitle>
                      <Button size="sm" variant="outline">
                        <Upload className="w-4 h-4 mr-2" />
                        Créer
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {mockPlaylists.map((playlist) => (
                      <div key={playlist.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                        <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center text-lg">
                          {playlist.thumbnail}
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{playlist.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <span>{playlist.videoCount} vidéos</span>
                            <span>•</span>
                            <span>{playlist.isPublic ? 'Publique' : 'Privée'}</span>
                          </div>
                          <span className="text-xs text-gray-500">{playlist.createdDate}</span>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Actions rapides */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Upload className="w-4 h-4 mr-2" />
                  Télécharger une vidéo
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <User className="w-4 h-4 mr-2" />
                  Ma chaîne
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Heart className="w-4 h-4 mr-2" />
                  Vidéos aimées
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Clock className="w-4 h-4 mr-2" />
                  À regarder plus tard
                </Button>
              </CardContent>
            </Card>

            {/* Statistiques */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Mes statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-red-50 rounded-lg">
                    <div className="text-lg font-bold text-red-600">47</div>
                    <div className="text-xs text-gray-600">Vidéos vues</div>
                  </div>
                  <div className="text-center p-2 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">12</div>
                    <div className="text-xs text-gray-600">Abonnements</div>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">23h</div>
                    <div className="text-xs text-gray-600">Temps regardé</div>
                  </div>
                  <div className="text-center p-2 bg-purple-50 rounded-lg">
                    <div className="text-lg font-bold text-purple-600">3</div>
                    <div className="text-xs text-gray-600">Playlists</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Fonctionnalités Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-red-100 rounded-full flex items-center justify-center">
                  <Tv className="w-6 h-6 text-red-600" />
                </div>
                <h4 className="font-medium mb-1">Lecture GamePad</h4>
                <p className="text-sm text-gray-600">Regardez sur le GamePad en privé</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Intégration Mii</h4>
                <p className="text-sm text-gray-600">Créateurs avec vos Mii personnalisés</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Partage Riiverse</h4>
                <p className="text-sm text-gray-600">Partagez facilement sur Riiverse</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
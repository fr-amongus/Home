import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Radio, Play, Pause, SkipForward, SkipBack, Heart, Search, Volume2, Music, Headphones, Mic, Star, Clock, Users } from "lucide-react";

interface RadioStation {
  id: string;
  name: string;
  genre: string;
  frequency: string;
  listeners: number;
  quality: '128kbps' | '192kbps' | '320kbps';
  description: string;
  isPlaying?: boolean;
  isFavorite?: boolean;
  nowPlaying?: {
    title: string;
    artist: string;
    album?: string;
  };
}

const mockRadioStations: RadioStation[] = [
  {
    id: "game_music",
    name: "Nintendo GameTunes",
    genre: "Musique de jeux vidéo",
    frequency: "101.7 FM",
    listeners: 12543,
    quality: "320kbps",
    description: "Les plus belles musiques des jeux Nintendo 24h/24",
    isPlaying: true,
    isFavorite: true,
    nowPlaying: {
      title: "Gusty Garden Galaxy",
      artist: "Super Mario Galaxy OST",
      album: "Super Mario Galaxy Original Soundtrack"
    }
  },
  {
    id: "retro_hits",
    name: "Retro Hits U",
    genre: "Musique rétro",
    frequency: "95.4 FM",
    listeners: 8921,
    quality: "192kbps",
    description: "Les grands hits des années 80-90-2000",
    isFavorite: false,
    nowPlaying: {
      title: "Don't Stop Believin'",
      artist: "Journey"
    }
  },
  {
    id: "chill_lofi",
    name: "Chill & Lo-Fi",
    genre: "Ambient/Chill",
    frequency: "88.2 FM",
    listeners: 15670,
    quality: "192kbps",
    description: "Musique relaxante pour étudier et se détendre",
    isFavorite: true,
    nowPlaying: {
      title: "Midnight City Dreams",
      artist: "LoFi Collective"
    }
  },
  {
    id: "pop_hits",
    name: "Top Hits Radio",
    genre: "Pop internationale",
    frequency: "103.5 FM",
    listeners: 45230,
    quality: "320kbps",
    description: "Les derniers hits pop et dance du moment",
    isFavorite: false,
    nowPlaying: {
      title: "Anti-Hero",
      artist: "Taylor Swift"
    }
  },
  {
    id: "jazz_classic",
    name: "Classic Jazz FM",
    genre: "Jazz classique",
    frequency: "91.1 FM",
    listeners: 3450,
    quality: "192kbps",
    description: "Les grands standards du jazz classique",
    isFavorite: false,
    nowPlaying: {
      title: "Take Five",
      artist: "Dave Brubeck Quartet"
    }
  },
  {
    id: "electronic",
    name: "Electronic Pulse",
    genre: "Électronique",
    frequency: "107.8 FM",
    listeners: 23890,
    quality: "320kbps",
    description: "House, techno, dubstep et toute la musique électronique",
    isFavorite: false,
    nowPlaying: {
      title: "Strobe",
      artist: "Deadmau5"
    }
  }
];

const genres = ["Tous", "Musique de jeux vidéo", "Pop internationale", "Électronique", "Jazz classique", "Ambient/Chill", "Musique rétro"];

export default function RadioUPage() {
  const [selectedStation, setSelectedStation] = useState<RadioStation>(mockRadioStations[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState([75]);
  const [selectedGenre, setSelectedGenre] = useState("Tous");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>(mockRadioStations.filter(s => s.isFavorite).map(s => s.id));

  const filteredStations = mockRadioStations.filter(station => {
    const matchesGenre = selectedGenre === "Tous" || station.genre === selectedGenre;
    const matchesSearch = station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         station.genre.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  const toggleFavorite = (stationId: string) => {
    setFavorites(prev => 
      prev.includes(stationId) 
        ? prev.filter(id => id !== stationId)
        : [...prev, stationId]
    );
  };

  const playStation = (station: RadioStation) => {
    setSelectedStation(station);
    setIsPlaying(true);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-red-600 flex items-center justify-center">
              <Radio className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Radio U</h1>
              <p className="text-gray-600">Service de radio en ligne pour Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-gray-600">En direct • {selectedStation.listeners.toLocaleString()} auditeurs</span>
            </div>
            <Badge variant="outline">{selectedStation.quality}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lecteur principal */}
          <div className="lg:col-span-8">
            {/* Lecteur en cours */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-red-100 rounded-xl flex items-center justify-center">
                      <Radio className="w-8 h-8 text-red-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{selectedStation.name}</h2>
                      <p className="text-gray-600">{selectedStation.frequency} • {selectedStation.genre}</p>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleFavorite(selectedStation.id)}
                  >
                    <Heart className={`w-4 h-4 ${favorites.includes(selectedStation.id) ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                {/* Morceau en cours */}
                {selectedStation.nowPlaying && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <Music className="w-5 h-5 text-red-600" />
                      <span className="text-sm font-medium text-red-600">En cours de diffusion</span>
                    </div>
                    <h3 className="text-lg font-semibold">{selectedStation.nowPlaying.title}</h3>
                    <p className="text-gray-600">{selectedStation.nowPlaying.artist}</p>
                    {selectedStation.nowPlaying.album && (
                      <p className="text-sm text-gray-500">{selectedStation.nowPlaying.album}</p>
                    )}
                  </div>
                )}

                {/* Contrôles de lecture */}
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-4">
                    <Button variant="outline" size="sm">
                      <SkipBack className="w-4 h-4" />
                    </Button>
                    
                    <Button 
                      size="lg" 
                      onClick={togglePlayPause}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {isPlaying ? (
                        <Pause className="w-6 h-6" />
                      ) : (
                        <Play className="w-6 h-6" />
                      )}
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <SkipForward className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Contrôle du volume */}
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-gray-600" />
                    <Slider
                      value={volume}
                      onValueChange={setVolume}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-600 w-12">{volume[0]}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Liste des stations */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Stations disponibles</CardTitle>
                    <CardDescription>Découvrez nos stations de radio</CardDescription>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Rechercher..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {filteredStations.map((station) => (
                    <div 
                      key={station.id}
                      className={`p-4 border rounded-lg cursor-pointer hover:shadow-md transition-all ${
                        selectedStation.id === station.id ? 'border-red-500 bg-red-50' : 'border-gray-200'
                      }`}
                      onClick={() => playStation(station)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            selectedStation.id === station.id ? 'bg-red-600' : 'bg-gray-100'
                          }`}>
                            <Radio className={`w-5 h-5 ${
                              selectedStation.id === station.id ? 'text-white' : 'text-gray-600'
                            }`} />
                          </div>
                          <div>
                            <h4 className="font-medium">{station.name}</h4>
                            <p className="text-sm text-gray-600">{station.frequency} • {station.genre}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600">{station.listeners.toLocaleString()}</span>
                          </div>
                          <Badge variant="outline">{station.quality}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(station.id);
                            }}
                          >
                            <Heart className={`w-4 h-4 ${favorites.includes(station.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                          </Button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{station.description}</p>
                      
                      {station.nowPlaying && (
                        <div className="text-sm">
                          <span className="text-gray-500">En cours: </span>
                          <span className="font-medium">{station.nowPlaying.title}</span>
                          <span className="text-gray-500"> - {station.nowPlaying.artist}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Genres</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {genres.map((genre) => (
                    <Button
                      key={genre}
                      variant={selectedGenre === genre ? 'default' : 'ghost'}
                      className="w-full justify-start"
                      onClick={() => setSelectedGenre(genre)}
                    >
                      {genre}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mes favoris</CardTitle>
              </CardHeader>
              <CardContent>
                {favorites.length === 0 ? (
                  <p className="text-sm text-gray-600 text-center py-4">
                    Aucune station favorite
                  </p>
                ) : (
                  <div className="space-y-2">
                    {mockRadioStations
                      .filter(station => favorites.includes(station.id))
                      .map((station) => (
                        <div 
                          key={station.id}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => playStation(station)}
                        >
                          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-sm truncate">{station.name}</h5>
                            <p className="text-xs text-gray-600 truncate">{station.genre}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Stations disponibles</span>
                    <span className="font-bold">{mockRadioStations.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Auditeurs totaux</span>
                    <span className="font-bold">
                      {mockRadioStations.reduce((sum, s) => sum + s.listeners, 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Mes favoris</span>
                    <span className="font-bold text-red-600">{favorites.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Temps d'écoute</span>
                    <span className="font-bold">2h 45m</span>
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
                  <Mic className="w-4 h-4 mr-2" />
                  Radio personnalisée
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Clock className="w-4 h-4 mr-2" />
                  Programmer réveil
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Star className="w-4 h-4 mr-2" />
                  Top des hits
                </Button>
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
                  <Headphones className="w-6 h-6 text-red-600" />
                </div>
                <h4 className="font-medium mb-1">Audio GamePad</h4>
                <p className="text-sm text-gray-600">Écoute privée sur le GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Music className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Visualiseur</h4>
                <p className="text-sm text-gray-600">Effets visuels sur TV</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Radio className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Mode arrière-plan</h4>
                <p className="text-sm text-gray-600">Radio pendant le jeu</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
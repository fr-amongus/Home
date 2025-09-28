import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Volume2, Headphones, Settings, Waves, Zap, RotateCcw, Gauge, Music, Play, Pause, SkipForward, Heart, Users } from "lucide-react";

interface Audio3DSettings {
  spatialAudio: boolean;
  bassBoost: number;
  trebleEnhance: number;
  surroundDepth: number;
  roomSize: 'small' | 'medium' | 'large' | 'concert_hall';
  dopplerEffect: boolean;
  dynamicRange: number;
}

interface RadioStation3D {
  id: string;
  name: string;
  genre: string;
  frequency: string;
  listeners: number;
  spatial3D: boolean;
  binaural: boolean;
  nowPlaying: {
    title: string;
    artist: string;
  };
  spatialEffects: string[];
}

const mock3DStations: RadioStation3D[] = [
  {
    id: "3d_ambient",
    name: "3D Ambient Soundscape",
    genre: "Ambient 3D",
    frequency: "108.7 FM",
    listeners: 8543,
    spatial3D: true,
    binaural: true,
    nowPlaying: {
      title: "Forest Rain Symphony",
      artist: "Nature3D Collective"
    },
    spatialEffects: ["Rain", "Thunder", "Wind", "Birds"]
  },
  {
    id: "orchestral_3d",
    name: "3D Orchestral Experience",
    genre: "Classique 3D",
    frequency: "94.3 FM",
    listeners: 12890,
    spatial3D: true,
    binaural: false,
    nowPlaying: {
      title: "Symphony No. 9",
      artist: "Beethoven (3D Remaster)"
    },
    spatialEffects: ["Concert Hall", "Orchestra Placement"]
  },
  {
    id: "electronic_spatial",
    name: "Spatial Electronic",
    genre: "Électronique 3D",
    frequency: "106.1 FM",
    listeners: 15670,
    spatial3D: true,
    binaural: true,
    nowPlaying: {
      title: "Dimensional Drift",
      artist: "3D Soundscape"
    },
    spatialEffects: ["Doppler", "Phase Shift", "Reverb Chamber"]
  },
  {
    id: "jazz_club_3d",
    name: "Virtual Jazz Club",
    genre: "Jazz 3D",
    frequency: "92.8 FM",
    listeners: 6234,
    spatial3D: true,
    binaural: false,
    nowPlaying: {
      title: "Blue Note Dimension",
      artist: "Miles Davis 3D"
    },
    spatialEffects: ["Jazz Club Ambience", "Audience Murmur"]
  }
];

export default function ThreeDRadioSPage() {
  const [selectedStation, setSelectedStation] = useState<RadioStation3D>(mock3DStations[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState([80]);
  const [audioSettings, setAudioSettings] = useState<Audio3DSettings>({
    spatialAudio: true,
    bassBoost: 50,
    trebleEnhance: 30,
    surroundDepth: 70,
    roomSize: 'medium',
    dopplerEffect: true,
    dynamicRange: 85
  });
  const [currentView, setCurrentView] = useState<'player' | 'settings' | 'visualizer'>('player');

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const updateAudioSetting = (key: keyof Audio3DSettings, value: any) => {
    setAudioSettings(prev => ({ ...prev, [key]: value }));
  };

  const resetSettings = () => {
    setAudioSettings({
      spatialAudio: true,
      bassBoost: 50,
      trebleEnhance: 30,
      surroundDepth: 70,
      roomSize: 'medium',
      dopplerEffect: true,
      dynamicRange: 85
    });
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <Waves className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">3D Radio S</h1>
              <p className="text-gray-600">Radio stéréo 3D immersive pour Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-gray-600">Audio 3D activé</span>
            </div>
            <Badge className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800">
              Spatial Audio Premium
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lecteur principal */}
          <div className="lg:col-span-8">
            {/* Contrôles de navigation */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button 
                      variant={currentView === 'player' ? 'default' : 'outline'}
                      onClick={() => setCurrentView('player')}
                    >
                      <Music className="w-4 h-4 mr-2" />
                      Lecteur
                    </Button>
                    <Button 
                      variant={currentView === 'settings' ? 'default' : 'outline'}
                      onClick={() => setCurrentView('settings')}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Audio 3D
                    </Button>
                    <Button 
                      variant={currentView === 'visualizer' ? 'default' : 'outline'}
                      onClick={() => setCurrentView('visualizer')}
                    >
                      <Waves className="w-4 h-4 mr-2" />
                      Visualiseur
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Vue Lecteur */}
            {currentView === 'player' && (
              <>
                {/* Station en cours */}
                <Card className="mb-6">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center">
                          <Waves className="w-8 h-8 text-purple-600" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold">{selectedStation.name}</h2>
                          <p className="text-gray-600">{selectedStation.frequency} • {selectedStation.genre}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {selectedStation.spatial3D && (
                          <Badge className="bg-purple-100 text-purple-800">3D</Badge>
                        )}
                        {selectedStation.binaural && (
                          <Badge className="bg-pink-100 text-pink-800">Binaural</Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {/* Morceau en cours */}
                    <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                      <div className="flex items-center gap-3 mb-2">
                        <Waves className="w-5 h-5 text-purple-600" />
                        <span className="text-sm font-medium text-purple-600">Diffusion 3D</span>
                      </div>
                      <h3 className="text-lg font-semibold">{selectedStation.nowPlaying.title}</h3>
                      <p className="text-gray-600">{selectedStation.nowPlaying.artist}</p>
                      
                      {/* Effets spatiaux */}
                      <div className="mt-3 flex gap-2 flex-wrap">
                        {selectedStation.spatialEffects.map((effect) => (
                          <Badge key={effect} variant="outline" className="text-xs">
                            {effect}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Contrôles de lecture */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-center gap-4">
                        <Button variant="outline" size="lg">
                          <Heart className="w-5 h-5" />
                        </Button>
                        
                        <Button 
                          size="lg" 
                          onClick={togglePlayPause}
                          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        >
                          {isPlaying ? (
                            <Pause className="w-6 h-6" />
                          ) : (
                            <Play className="w-6 h-6" />
                          )}
                        </Button>
                        
                        <Button variant="outline" size="lg">
                          <SkipForward className="w-5 h-5" />
                        </Button>
                      </div>
                      
                      {/* Contrôle du volume avec indicateur 3D */}
                      <div className="space-y-4">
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
                        
                        {/* Indicateurs 3D */}
                        <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">
                              {audioSettings.surroundDepth}%
                            </div>
                            <div className="text-sm text-gray-600">Profondeur 3D</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-pink-600">
                              {audioSettings.dynamicRange}%
                            </div>
                            <div className="text-sm text-gray-600">Plage dynamique</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Stations 3D disponibles */}
                <Card>
                  <CardHeader>
                    <CardTitle>Stations 3D</CardTitle>
                    <CardDescription>Explorez nos stations avec audio spatial</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mock3DStations.map((station) => (
                        <div 
                          key={station.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${
                            selectedStation.id === station.id ? 
                              'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50' : 
                              'border-gray-200 hover:shadow-md'
                          }`}
                          onClick={() => setSelectedStation(station)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center">
                                <Waves className="w-5 h-5 text-purple-600" />
                              </div>
                              <div>
                                <h4 className="font-medium">{station.name}</h4>
                                <p className="text-sm text-gray-600">{station.frequency} • {station.genre}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-gray-500" />
                                <span className="text-sm text-gray-600">{station.listeners.toLocaleString()}</span>
                              </div>
                              {station.spatial3D && (
                                <Badge className="bg-purple-100 text-purple-800">3D</Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-sm">
                            <span className="text-gray-500">En cours: </span>
                            <span className="font-medium">{station.nowPlaying.title}</span>
                            <span className="text-gray-500"> - {station.nowPlaying.artist}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Vue Paramètres Audio 3D */}
            {currentView === 'settings' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Paramètres Audio 3D</CardTitle>
                      <CardDescription>Personnalisez votre expérience sonore immersive</CardDescription>
                    </div>
                    <Button variant="outline" onClick={resetSettings}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Activation audio spatial */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                    <div>
                      <h4 className="font-medium">Audio spatial</h4>
                      <p className="text-sm text-gray-600">Active le rendu audio 3D immersif</p>
                    </div>
                    <Switch 
                      checked={audioSettings.spatialAudio}
                      onCheckedChange={(checked) => updateAudioSetting('spatialAudio', checked)}
                    />
                  </div>
                  
                  {/* Contrôles des fréquences */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-medium">Boost des basses</label>
                        <span className="text-sm text-gray-600">{audioSettings.bassBoost}%</span>
                      </div>
                      <Slider
                        value={[audioSettings.bassBoost]}
                        onValueChange={(value) => updateAudioSetting('bassBoost', value[0])}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-medium">Amélioration aigus</label>
                        <span className="text-sm text-gray-600">{audioSettings.trebleEnhance}%</span>
                      </div>
                      <Slider
                        value={[audioSettings.trebleEnhance]}
                        onValueChange={(value) => updateAudioSetting('trebleEnhance', value[0])}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                  
                  {/* Paramètres spatiaux */}
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-medium">Profondeur surround</label>
                        <span className="text-sm text-gray-600">{audioSettings.surroundDepth}%</span>
                      </div>
                      <Slider
                        value={[audioSettings.surroundDepth]}
                        onValueChange={(value) => updateAudioSetting('surroundDepth', value[0])}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <label className="font-medium">Taille de la pièce</label>
                      <div className="grid grid-cols-4 gap-2">
                        {['small', 'medium', 'large', 'concert_hall'].map((size) => (
                          <Button
                            key={size}
                            variant={audioSettings.roomSize === size ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => updateAudioSetting('roomSize', size)}
                          >
                            {size === 'small' ? 'Petit' :
                             size === 'medium' ? 'Moyen' :
                             size === 'large' ? 'Grand' : 'Concert'}
                          </Button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-medium">Plage dynamique</label>
                        <span className="text-sm text-gray-600">{audioSettings.dynamicRange}%</span>
                      </div>
                      <Slider
                        value={[audioSettings.dynamicRange]}
                        onValueChange={(value) => updateAudioSetting('dynamicRange', value[0])}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                  
                  {/* Effet Doppler */}
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div>
                      <h4 className="font-medium">Effet Doppler</h4>
                      <p className="text-sm text-gray-600">Simule les changements de fréquence en mouvement</p>
                    </div>
                    <Switch 
                      checked={audioSettings.dopplerEffect}
                      onCheckedChange={(checked) => updateAudioSetting('dopplerEffect', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Vue Visualiseur */}
            {currentView === 'visualizer' && (
              <Card>
                <CardHeader>
                  <CardTitle>Visualiseur 3D</CardTitle>
                  <CardDescription>Représentation visuelle de l'audio spatial</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900 rounded-lg flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                      <div className="w-full h-full bg-gradient-to-r from-transparent via-white to-transparent animate-pulse"></div>
                    </div>
                    
                    {/* Simulation du visualiseur */}
                    <div className="grid grid-cols-5 gap-2 h-32">
                      {Array.from({ length: 20 }, (_, i) => (
                        <div
                          key={i}
                          className="bg-gradient-to-t from-purple-400 to-pink-400 rounded-sm animate-pulse"
                          style={{
                            height: `${Math.random() * 80 + 20}%`,
                            animationDelay: `${i * 0.1}s`
                          }}
                        ></div>
                      ))}
                    </div>
                    
                    <div className="absolute bottom-4 left-4 text-white/80">
                      <p className="text-sm">Analyse spectrale en temps réel</p>
                      <p className="text-xs">Audio 3D • {selectedStation.nowPlaying.title}</p>
                    </div>
                  </div>
                  
                  <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        <Gauge className="w-8 h-8 mx-auto mb-2" />
                        85%
                      </div>
                      <div className="text-sm text-gray-600">Immersion</div>
                    </div>
                    
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        <Zap className="w-8 h-8 mx-auto mb-2" />
                        12ms
                      </div>
                      <div className="text-sm text-gray-600">Latence</div>
                    </div>
                    
                    <div className="p-4 bg-pink-50 rounded-lg">
                      <div className="text-2xl font-bold text-pink-600">
                        <Waves className="w-8 h-8 mx-auto mb-2" />
                        96kHz
                      </div>
                      <div className="text-sm text-gray-600">Fréquence</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>État Audio 3D</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Audio spatial</span>
                    <Badge className={audioSettings.spatialAudio ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {audioSettings.spatialAudio ? 'Activé' : 'Désactivé'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Taille pièce</span>
                    <span className="font-bold">
                      {audioSettings.roomSize === 'small' ? 'Petit' :
                       audioSettings.roomSize === 'medium' ? 'Moyen' :
                       audioSettings.roomSize === 'large' ? 'Grand' : 'Concert'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Effet Doppler</span>
                    <Badge className={audioSettings.dopplerEffect ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                      {audioSettings.dopplerEffect ? 'Activé' : 'Désactivé'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stations favorites</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {mock3DStations.slice(0, 3).map((station) => (
                    <div 
                      key={station.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => setSelectedStation(station)}
                    >
                      <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-sm truncate">{station.name}</h5>
                        <p className="text-xs text-gray-600 truncate">{station.genre}</p>
                      </div>
                      {station.spatial3D && (
                        <Badge className="bg-purple-100 text-purple-800 text-xs">3D</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contrôles rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Headphones className="w-4 h-4 mr-2" />
                  Mode casque
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Waves className="w-4 h-4 mr-2" />
                  Test audio 3D
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="w-4 h-4 mr-2" />
                  Étalonnage
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Audio 3D pour Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
                  <Headphones className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium mb-1">GamePad Spatial</h4>
                <p className="text-sm text-gray-600">Audio 3D directement sur le GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Waves className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Double canal</h4>
                <p className="text-sm text-gray-600">TV et GamePad synchronisés</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-pink-100 rounded-full flex items-center justify-center">
                  <Zap className="w-6 h-6 text-pink-600" />
                </div>
                <h4 className="font-medium mb-1">Traitement matériel</h4>
                <p className="text-sm text-gray-600">DSP dédié pour l'audio 3D</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
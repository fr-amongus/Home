import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sun, Cloud, CloudRain, Wind, Thermometer, Droplets, Eye, MapPin, Clock } from "lucide-react";

const weatherData = {
  current: {
    location: "Paris, France",
    temperature: 12,
    condition: "Nuageux",
    humidity: 65,
    windSpeed: 15,
    visibility: 10,
    uvIndex: 3,
    pressure: 1013
  },
  forecast: [
    { day: "Aujourd'hui", high: 15, low: 8, condition: "Nuageux", icon: Cloud },
    { day: "Demain", high: 18, low: 10, condition: "Ensoleillé", icon: Sun },
    { day: "Mercredi", high: 14, low: 7, condition: "Pluie", icon: CloudRain },
    { day: "Jeudi", high: 16, low: 9, condition: "Partiellement nuageux", icon: Cloud },
    { day: "Vendredi", high: 19, low: 11, condition: "Ensoleillé", icon: Sun }
  ]
};

export default function HomeWeatherPage() {
  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-yellow-500 flex items-center justify-center">
              <Sun className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home Weather</h1>
              <p className="text-gray-600">Service météo intégré pour Wii U</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Météo actuelle */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-600" />
                    <CardTitle>{weatherData.current.location}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>Mis à jour il y a 5 min</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <Cloud className="w-20 h-20 text-gray-600" />
                    <div>
                      <div className="text-4xl font-bold">{weatherData.current.temperature}°C</div>
                      <div className="text-lg text-gray-600">{weatherData.current.condition}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Droplets className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                    <div className="text-sm text-gray-600">Humidité</div>
                    <div className="font-semibold">{weatherData.current.humidity}%</div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Wind className="w-6 h-6 mx-auto mb-2 text-green-600" />
                    <div className="text-sm text-gray-600">Vent</div>
                    <div className="font-semibold">{weatherData.current.windSpeed} km/h</div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Eye className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                    <div className="text-sm text-gray-600">Visibilité</div>
                    <div className="font-semibold">{weatherData.current.visibility} km</div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Thermometer className="w-6 h-6 mx-auto mb-2 text-red-600" />
                    <div className="text-sm text-gray-600">UV Index</div>
                    <div className="font-semibold">{weatherData.current.uvIndex}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Prévisions 5 jours */}
            <Card>
              <CardHeader>
                <CardTitle>Prévisions 5 jours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weatherData.forecast.map((day, index) => {
                    const Icon = day.icon;
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Icon className="w-8 h-8 text-gray-600" />
                          <div>
                            <div className="font-medium">{day.day}</div>
                            <div className="text-sm text-gray-600">{day.condition}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{day.high}°</div>
                          <div className="text-sm text-gray-600">{day.low}°</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar avec infos supplémentaires */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Alertes météo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Sun className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
                  <p className="text-green-600 font-medium">Aucune alerte active</p>
                  <p className="text-sm text-gray-600 mt-2">Conditions météo normales</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Radar météo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square bg-blue-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                    <p className="text-sm text-gray-600">Radar météo disponible</p>
                    <p className="text-xs text-gray-500 mt-1">Appuyez sur A pour voir</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Conseils du jour</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <Badge className="bg-blue-100 text-blue-800 mb-2">Vêtements</Badge>
                    <p className="text-sm">Portez une veste légère, il peut faire frais</p>
                  </div>
                  
                  <div className="p-3 bg-green-50 rounded-lg">
                    <Badge className="bg-green-100 text-green-800 mb-2">Activités</Badge>
                    <p className="text-sm">Parfait pour une promenade en extérieur</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Fonctionnalités spéciales Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Sun className="w-6 h-6 text-yellow-600" />
                </div>
                <h4 className="font-medium mb-1">Widget GamePad</h4>
                <p className="text-sm text-gray-600">Météo affichée en permanence sur l'écran du GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Localisation automatique</h4>
                <p className="text-sm text-gray-600">Détecte votre position via la connexion internet</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Mise à jour temps réel</h4>
                <p className="text-sm text-gray-600">Données actualisées toutes les 15 minutes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
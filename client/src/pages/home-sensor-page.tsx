import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Activity, Thermometer, Droplets, Wind, Shield, Home, AlertTriangle, CheckCircle, Clock, Settings } from "lucide-react";

interface SensorData {
  id: string;
  name: string;
  type: 'temperature' | 'humidity' | 'motion' | 'door' | 'window' | 'smoke';
  value: string;
  status: 'normal' | 'warning' | 'alert' | 'offline';
  location: string;
  lastUpdate: string;
  battery: number;
}

const mockSensorData: SensorData[] = [
  {
    id: "temp_salon",
    name: "Capteur température salon",
    type: "temperature",
    value: "22°C",
    status: "normal",
    location: "Salon",
    lastUpdate: "Il y a 2 min",
    battery: 85
  },
  {
    id: "humidity_cuisine",
    name: "Capteur humidité cuisine",
    type: "humidity",
    value: "45%",
    status: "normal",
    location: "Cuisine",
    lastUpdate: "Il y a 1 min",
    battery: 92
  },
  {
    id: "motion_entree",
    name: "Détecteur de mouvement",
    type: "motion",
    value: "Aucun mouvement",
    status: "normal",
    location: "Entrée",
    lastUpdate: "Il y a 30s",
    battery: 78
  },
  {
    id: "door_garage",
    name: "Capteur porte garage",
    type: "door",
    value: "Fermée",
    status: "normal",
    location: "Garage",
    lastUpdate: "Il y a 5 min",
    battery: 65
  },
  {
    id: "smoke_cuisine",
    name: "Détecteur de fumée",
    type: "smoke",
    value: "Normal",
    status: "warning",
    location: "Cuisine",
    lastUpdate: "Il y a 1h",
    battery: 25
  },
  {
    id: "window_chambre",
    name: "Capteur fenêtre chambre",
    type: "window",
    value: "Ouverte",
    status: "alert",
    location: "Chambre",
    lastUpdate: "Il y a 10 min",
    battery: 88
  }
];

const getSensorIcon = (type: string) => {
  switch (type) {
    case 'temperature': return Thermometer;
    case 'humidity': return Droplets;
    case 'motion': return Activity;
    case 'door': case 'window': return Home;
    case 'smoke': return Shield;
    default: return Activity;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'normal': return 'bg-green-100 text-green-800';
    case 'warning': return 'bg-yellow-100 text-yellow-800';
    case 'alert': return 'bg-red-100 text-red-800';
    case 'offline': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'normal': return CheckCircle;
    case 'warning': case 'alert': return AlertTriangle;
    default: return Clock;
  }
};

export default function HomeSensorPage() {
  const [autoAlerts, setAutoAlerts] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [selectedSensor, setSelectedSensor] = useState<SensorData | null>(null);

  const alertSensors = mockSensorData.filter(s => s.status === 'alert' || s.status === 'warning');
  const onlineSensors = mockSensorData.filter(s => s.status !== 'offline');

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-teal-600 flex items-center justify-center">
              <Activity className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home Sensor</h1>
              <p className="text-gray-600">Système de surveillance domestique pour Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-600">{onlineSensors.length}/{mockSensorData.length} capteurs en ligne</span>
            </div>
            {alertSensors.length > 0 && (
              <Badge variant="destructive">
                {alertSensors.length} alerte{alertSensors.length > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Vue d'ensemble */}
          <div className="lg:col-span-8">
            {/* Alertes */}
            {alertSensors.length > 0 && (
              <Card className="mb-6 border-red-200">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <CardTitle className="text-red-800">Alertes actives</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {alertSensors.map((sensor) => {
                      const Icon = getSensorIcon(sensor.type);
                      return (
                        <div key={sensor.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                          <div className="flex items-center gap-3">
                            <Icon className="w-5 h-5 text-red-600" />
                            <div>
                              <h4 className="font-medium text-red-800">{sensor.name}</h4>
                              <p className="text-sm text-red-600">{sensor.location} • {sensor.value}</p>
                            </div>
                          </div>
                          <Badge className={getStatusColor(sensor.status)}>
                            {sensor.status === 'warning' ? 'Attention' : 'Alerte'}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Grille des capteurs */}
            <Card>
              <CardHeader>
                <CardTitle>État des capteurs</CardTitle>
                <CardDescription>Vue d'ensemble de tous vos capteurs connectés</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockSensorData.map((sensor) => {
                    const Icon = getSensorIcon(sensor.type);
                    const StatusIcon = getStatusIcon(sensor.status);
                    
                    return (
                      <div 
                        key={sensor.id} 
                        className="p-4 border rounded-lg cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedSensor(sensor)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              sensor.status === 'alert' ? 'bg-red-100' : 
                              sensor.status === 'warning' ? 'bg-yellow-100' : 'bg-teal-100'
                            }`}>
                              <Icon className={`w-5 h-5 ${
                                sensor.status === 'alert' ? 'text-red-600' : 
                                sensor.status === 'warning' ? 'text-yellow-600' : 'text-teal-600'
                              }`} />
                            </div>
                            <div>
                              <h4 className="font-medium text-sm">{sensor.name}</h4>
                              <p className="text-xs text-gray-600">{sensor.location}</p>
                            </div>
                          </div>
                          <StatusIcon className={`w-4 h-4 ${
                            sensor.status === 'alert' ? 'text-red-600' : 
                            sensor.status === 'warning' ? 'text-yellow-600' : 'text-green-600'
                          }`} />
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Valeur:</span>
                            <span className="font-medium">{sensor.value}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Batterie:</span>
                            <span className={`text-sm ${sensor.battery < 30 ? 'text-red-600' : 'text-green-600'}`}>
                              {sensor.battery}%
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">{sensor.lastUpdate}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar avec paramètres */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Alertes automatiques</h4>
                    <p className="text-sm text-gray-600">Notifications GamePad</p>
                  </div>
                  <Switch checked={autoAlerts} onCheckedChange={setAutoAlerts} />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Mode nuit</h4>
                    <p className="text-sm text-gray-600">Réduire la sensibilité</p>
                  </div>
                  <Switch checked={nightMode} onCheckedChange={setNightMode} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Capteurs actifs</span>
                    <span className="font-bold text-green-600">{onlineSensors.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Température moyenne</span>
                    <span className="font-bold">21.5°C</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Humidité moyenne</span>
                    <span className="font-bold">42%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Événements aujourd'hui</span>
                    <span className="font-bold">12</span>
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
                  Configurer capteurs
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Tester les alertes
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Activity className="w-4 h-4 mr-2" />
                  Historique des événements
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Optimisé pour Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-teal-100 rounded-full flex items-center justify-center">
                  <Activity className="w-6 h-6 text-teal-600" />
                </div>
                <h4 className="font-medium mb-1">Monitoring GamePad</h4>
                <p className="text-sm text-gray-600">Surveillance continue sur l'écran du GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Alertes instantanées</h4>
                <p className="text-sm text-gray-600">Notifications directes sur la console</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Sécurité renforcée</h4>
                <p className="text-sm text-gray-600">Chiffrement local des données</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
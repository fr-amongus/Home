import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tv, Wifi, Play, Settings, CheckCircle, XCircle } from "lucide-react";

interface ConnectedService {
  id: string;
  name: string;
  type: 'gratuit' | 'payant' | 'maison';
  connected: boolean;
  description: string;
  logo?: string;
}

const services: ConnectedService[] = [
  {
    id: 'home-tv',
    name: 'Home TV',
    type: 'maison',
    connected: true,
    description: 'Service de télévision maison avec contenus exclusifs'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    type: 'gratuit',
    connected: true,
    description: 'Vidéos gratuites et chaînes populaires'
  },
  {
    id: 'netflix',
    name: 'Netflix',
    type: 'payant',
    connected: false,
    description: 'Films et séries en streaming premium'
  },
  {
    id: 'france-tv',
    name: 'France TV',
    type: 'gratuit',
    connected: true,
    description: 'Télévision publique française'
  },
  {
    id: 'amazon-prime',
    name: 'Amazon Prime Video',
    type: 'payant',
    connected: false,
    description: 'Contenus Amazon Original et films'
  },
  {
    id: 'twitch',
    name: 'Twitch',
    type: 'gratuit',
    connected: true,
    description: 'Streaming de jeux vidéo en direct'
  },
  {
    id: 'disney-plus',
    name: 'Disney+',
    type: 'payant',
    connected: false,
    description: 'Univers Disney, Marvel, Star Wars'
  },
  {
    id: 'arte',
    name: 'Arte',
    type: 'gratuit',
    connected: true,
    description: 'Documentaires et culture européenne'
  }
];

export function ConnectedServices() {
  const getServiceTypeColor = (type: string) => {
    switch (type) {
      case 'maison': return 'bg-blue-100 text-blue-800';
      case 'gratuit': return 'bg-green-100 text-green-800';
      case 'payant': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const connectedServices = services.filter(s => s.connected);
  const availableServices = services.filter(s => !s.connected);

  return (
    <div className="space-y-6">
      {/* Services connectés */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Services connectés ({connectedServices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connectedServices.map((service) => (
              <div key={service.id} className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Tv className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{service.name}</h4>
                      <Badge className={getServiceTypeColor(service.type)}>
                        {service.type}
                      </Badge>
                    </div>
                  </div>
                  <Wifi className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-sm text-gray-600 mb-3">{service.description}</p>
                <div className="flex gap-2">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <Play className="w-4 h-4 mr-1" />
                    Ouvrir
                  </Button>
                  <Button size="sm" variant="outline">
                    <Settings className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Services disponibles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-gray-600" />
            Services disponibles ({availableServices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableServices.map((service) => (
              <div key={service.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-lg flex items-center justify-center">
                      <Tv className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{service.name}</h4>
                      <Badge className={getServiceTypeColor(service.type)}>
                        {service.type}
                      </Badge>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{service.description}</p>
                <Button size="sm" variant="outline" className="w-full">
                  <Wifi className="w-4 h-4 mr-2" />
                  Connecter
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Statistiques */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques de visionnage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{connectedServices.length}</div>
              <div className="text-sm text-gray-600">Services actifs</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">12.4h</div>
              <div className="text-sm text-gray-600">Temps cette semaine</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">45</div>
              <div className="text-sm text-gray-600">Contenus regardés</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
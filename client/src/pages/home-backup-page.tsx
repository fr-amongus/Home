import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { HardDrive, Upload, Download, Shield, Clock, CheckCircle, AlertCircle, Folder, Settings, Cloud, Database, Smartphone } from "lucide-react";

interface BackupItem {
  id: string;
  name: string;
  type: 'save_data' | 'system' | 'app_data' | 'user_content' | 'full_system';
  size: string;
  lastBackup: string;
  status: 'completed' | 'in_progress' | 'failed' | 'pending';
  location: 'local' | 'cloud' | 'usb';
  autoBackup: boolean;
}

const mockBackupData: BackupItem[] = [
  {
    id: "save_games",
    name: "Données de sauvegarde",
    type: "save_data",
    size: "1.2 GB",
    lastBackup: "Aujourd'hui 14:30",
    status: "completed",
    location: "cloud",
    autoBackup: true
  },
  {
    id: "system_settings",
    name: "Paramètres système",
    type: "system",
    size: "45 MB",
    lastBackup: "Hier 20:00",
    status: "completed",
    location: "local",
    autoBackup: true
  },
  {
    id: "home_apps",
    name: "Applications home.general.com",
    type: "app_data",
    size: "850 MB",
    lastBackup: "Il y a 3 jours",
    status: "pending",
    location: "usb",
    autoBackup: false
  },
  {
    id: "user_photos",
    name: "Photos et vidéos utilisateur",
    type: "user_content",
    size: "3.8 GB",
    lastBackup: "Aujourd'hui 12:15",
    status: "completed",
    location: "cloud",
    autoBackup: true
  },
  {
    id: "full_backup",
    name: "Sauvegarde complète du système",
    type: "full_system",
    size: "12.4 GB",
    lastBackup: "Il y a 1 semaine",
    status: "in_progress",
    location: "usb",
    autoBackup: false
  }
];

const getBackupIcon = (type: string) => {
  switch (type) {
    case 'save_data': return Smartphone;
    case 'system': return Settings;
    case 'app_data': return Folder;
    case 'user_content': return Database;
    case 'full_system': return HardDrive;
    default: return HardDrive;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800';
    case 'in_progress': return 'bg-blue-100 text-blue-800';
    case 'failed': return 'bg-red-100 text-red-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed': return CheckCircle;
    case 'in_progress': return Clock;
    case 'failed': return AlertCircle;
    case 'pending': return Clock;
    default: return Clock;
  }
};

const getLocationIcon = (location: string) => {
  switch (location) {
    case 'cloud': return Cloud;
    case 'usb': return HardDrive;
    case 'local': return Database;
    default: return Database;
  }
};

export default function HomeBackupPage() {
  const [autoBackup, setAutoBackup] = useState(true);
  const [selectedBackup, setSelectedBackup] = useState<BackupItem | null>(null);
  const [currentProgress, setCurrentProgress] = useState(65);

  const totalSize = "18.3 GB";
  const availableSpace = "124 GB";
  const completedBackups = mockBackupData.filter(b => b.status === 'completed').length;

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-indigo-600 flex items-center justify-center">
              <HardDrive className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home Backup</h1>
              <p className="text-gray-600">Service de sauvegarde domestique pour Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-600">{completedBackups}/{mockBackupData.length} sauvegardes à jour</span>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" />
              <span className="text-gray-600">Espace utilisé: {totalSize}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-8">
            {/* Sauvegarde en cours */}
            {mockBackupData.some(b => b.status === 'in_progress') && (
              <Card className="mb-6 border-blue-200">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <CardTitle className="text-blue-800">Sauvegarde en cours</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Sauvegarde complète du système</span>
                      <span className="text-sm text-gray-600">{currentProgress}%</span>
                    </div>
                    <Progress value={currentProgress} className="w-full" />
                    <p className="text-sm text-gray-600">
                      Environ 15 minutes restantes • {(12.4 * (100 - currentProgress) / 100).toFixed(1)} GB restants
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Liste des sauvegardes */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Éléments de sauvegarde</CardTitle>
                    <CardDescription>Gérez vos sauvegardes par catégorie</CardDescription>
                  </div>
                  <Button className="bg-indigo-600 hover:bg-indigo-700">
                    <Upload className="w-4 h-4 mr-2" />
                    Nouvelle sauvegarde
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockBackupData.map((backup) => {
                    const Icon = getBackupIcon(backup.type);
                    const StatusIcon = getStatusIcon(backup.status);
                    const LocationIcon = getLocationIcon(backup.location);
                    
                    return (
                      <div 
                        key={backup.id} 
                        className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => setSelectedBackup(backup)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                              <Icon className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                              <h4 className="font-medium">{backup.name}</h4>
                              <p className="text-sm text-gray-600">{backup.size} • {backup.lastBackup}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(backup.status)}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {backup.status === 'completed' ? 'Terminé' :
                               backup.status === 'in_progress' ? 'En cours' :
                               backup.status === 'failed' ? 'Échec' : 'En attente'}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <LocationIcon className="w-4 h-4 text-gray-500" />
                              <span className="text-sm text-gray-600">
                                {backup.location === 'cloud' ? 'Cloud' : 
                                 backup.location === 'usb' ? 'USB' : 'Local'}
                              </span>
                            </div>
                            {backup.autoBackup && (
                              <Badge variant="outline" className="text-xs">
                                Auto
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Upload className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Espace utilisé</span>
                    <span className="font-bold">{totalSize}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Espace disponible</span>
                    <span className="font-bold text-green-600">{availableSpace}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Dernière sauvegarde</span>
                    <span className="font-bold">Aujourd'hui</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Sauvegardes actives</span>
                    <span className="font-bold text-green-600">{completedBackups}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Paramètres</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Sauvegarde automatique</h4>
                    <p className="text-sm text-gray-600">Quotidienne à 2h du matin</p>
                  </div>
                  <Switch checked={autoBackup} onCheckedChange={setAutoBackup} />
                </div>
                
                <div className="pt-4 space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="w-4 h-4 mr-2" />
                    Paramètres avancés
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Shield className="w-4 h-4 mr-2" />
                    Chiffrement
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Clock className="w-4 h-4 mr-2" />
                    Programmer une sauvegarde
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Destinations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <Cloud className="w-8 h-8 text-blue-600" />
                    <div>
                      <h4 className="font-medium">Cloud home.general.com</h4>
                      <p className="text-sm text-gray-600">15 GB utilisés / 50 GB</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <HardDrive className="w-8 h-8 text-green-600" />
                    <div>
                      <h4 className="font-medium">Disque USB</h4>
                      <p className="text-sm text-gray-600">500 GB disponibles</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                    <Database className="w-8 h-8 text-yellow-600" />
                    <div>
                      <h4 className="font-medium">Stockage local</h4>
                      <p className="text-sm text-gray-600">25 GB disponibles</p>
                    </div>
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
                <div className="w-12 h-12 mx-auto mb-2 bg-indigo-100 rounded-full flex items-center justify-center">
                  <HardDrive className="w-6 h-6 text-indigo-600" />
                </div>
                <h4 className="font-medium mb-1">Sauvegarde GamePad</h4>
                <p className="text-sm text-gray-600">Surveillance des sauvegardes sur GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Chiffrement matériel</h4>
                <p className="text-sm text-gray-600">Protection par le processeur de la console</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Mode veille</h4>
                <p className="text-sm text-gray-600">Sauvegardes automatiques en veille</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
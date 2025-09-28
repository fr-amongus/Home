import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TestTube, CheckCircle, XCircle, AlertTriangle, Play, RefreshCw, Bug, Zap, Network, Gamepad2, Monitor, Activity, Settings } from "lucide-react";

interface TestResult {
  id: string;
  name: string;
  category: 'performance' | 'network' | 'gamepad' | 'system' | 'app';
  status: 'passed' | 'failed' | 'warning' | 'running' | 'pending';
  duration: string;
  details: string;
  lastRun: string;
  importance: 'critical' | 'important' | 'normal';
}

const mockTestResults: TestResult[] = [
  {
    id: "perf_cpu",
    name: "Test performance CPU",
    category: "performance",
    status: "passed",
    duration: "2.3s",
    details: "Performance du processeur dans les normes (85%)",
    lastRun: "Il y a 5 min",
    importance: "critical"
  },
  {
    id: "network_speed",
    name: "Vitesse réseau",
    category: "network",
    status: "warning",
    duration: "8.1s",
    details: "Vitesse légèrement en dessous des attentes (32 Mbps)",
    lastRun: "Il y a 2 min",
    importance: "important"
  },
  {
    id: "gamepad_input",
    name: "Réactivité GamePad",
    category: "gamepad",
    status: "passed",
    duration: "1.5s",
    details: "Latence d'entrée optimale (12ms)",
    lastRun: "Il y a 1 min",
    importance: "critical"
  },
  {
    id: "riiverse_api",
    name: "API Riiverse",
    category: "app",
    status: "failed",
    duration: "timeout",
    details: "Impossible de se connecter au serveur Riiverse",
    lastRun: "Il y a 3 min",
    importance: "important"
  },
  {
    id: "storage_test",
    name: "Test stockage",
    category: "system",
    status: "running",
    duration: "en cours",
    details: "Analyse de l'intégrité du stockage en cours...",
    lastRun: "En cours",
    importance: "critical"
  },
  {
    id: "tvii_streaming",
    name: "Streaming TVii+",
    category: "app",
    status: "passed",
    duration: "4.2s",
    details: "Qualité vidéo 1080p stable",
    lastRun: "Il y a 10 min",
    importance: "normal"
  }
];

const getTestIcon = (category: string) => {
  switch (category) {
    case 'performance': return Zap;
    case 'network': return Network;
    case 'gamepad': return Gamepad2;
    case 'system': return Monitor;
    case 'app': return TestTube;
    default: return TestTube;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'passed': return 'bg-green-100 text-green-800';
    case 'failed': return 'bg-red-100 text-red-800';
    case 'warning': return 'bg-yellow-100 text-yellow-800';
    case 'running': return 'bg-blue-100 text-blue-800';
    case 'pending': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'passed': return CheckCircle;
    case 'failed': return XCircle;
    case 'warning': return AlertTriangle;
    case 'running': return RefreshCw;
    case 'pending': return Activity;
    default: return Activity;
  }
};

const getImportanceColor = (importance: string) => {
  switch (importance) {
    case 'critical': return 'border-l-4 border-red-500';
    case 'important': return 'border-l-4 border-yellow-500';
    case 'normal': return 'border-l-4 border-blue-500';
    default: return 'border-l-4 border-gray-500';
  }
};

export default function HomeTesterPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testProgress, setTestProgress] = useState(0);

  const filteredTests = selectedCategory === 'all' 
    ? mockTestResults 
    : mockTestResults.filter(test => test.category === selectedCategory);

  const passedTests = mockTestResults.filter(t => t.status === 'passed').length;
  const failedTests = mockTestResults.filter(t => t.status === 'failed').length;
  const runningTests = mockTestResults.filter(t => t.status === 'running').length;

  const runAllTests = () => {
    setIsRunningTests(true);
    setTestProgress(0);
    
    // Simuler l'exécution des tests
    const interval = setInterval(() => {
      setTestProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunningTests(false);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-purple-600 flex items-center justify-center">
              <TestTube className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home Tester</h1>
              <p className="text-gray-600">Suite de tests pour applications Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-gray-600">{passedTests} tests réussis</span>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600" />
              <span className="text-gray-600">{failedTests} tests échoués</span>
            </div>
            {runningTests > 0 && (
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-gray-600">{runningTests} en cours</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-8">
            {/* Tests en cours */}
            {(isRunningTests || runningTests > 0) && (
              <Card className="mb-6 border-blue-200">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                    <CardTitle className="text-blue-800">Tests en cours d'exécution</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Suite complète de tests</span>
                      <span className="text-sm text-gray-600">{testProgress}%</span>
                    </div>
                    <Progress value={testProgress} className="w-full" />
                    <p className="text-sm text-gray-600">
                      Test {Math.floor(testProgress / 100 * mockTestResults.length) + 1} sur {mockTestResults.length}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Tabs defaultValue="all" className="space-y-6">
              <div className="flex items-center justify-between">
                <TabsList className="grid w-full max-w-md grid-cols-4">
                  <TabsTrigger value="all">Tous</TabsTrigger>
                  <TabsTrigger value="critical">Critiques</TabsTrigger>
                  <TabsTrigger value="failed">Échecs</TabsTrigger>
                  <TabsTrigger value="passed">Réussites</TabsTrigger>
                </TabsList>
                
                <Button 
                  onClick={runAllTests} 
                  disabled={isRunningTests}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isRunningTests ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 mr-2" />
                  )}
                  Exécuter tous les tests
                </Button>
              </div>

              <TabsContent value="all" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Résultats des tests</CardTitle>
                    <CardDescription>État de tous les tests système et applications</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockTestResults.map((test) => {
                        const Icon = getTestIcon(test.category);
                        const StatusIcon = getStatusIcon(test.status);
                        
                        return (
                          <div 
                            key={test.id} 
                            className={`p-4 border rounded-lg ${getImportanceColor(test.importance)} hover:shadow-md transition-shadow`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <Icon className="w-6 h-6 text-gray-600" />
                                <div>
                                  <h4 className="font-medium">{test.name}</h4>
                                  <p className="text-sm text-gray-600">{test.details}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-3">
                                <Badge className={getStatusColor(test.status)}>
                                  <StatusIcon className="w-3 h-3 mr-1" />
                                  {test.status === 'passed' ? 'Réussi' :
                                   test.status === 'failed' ? 'Échec' :
                                   test.status === 'warning' ? 'Avertissement' :
                                   test.status === 'running' ? 'En cours' : 'En attente'}
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-4">
                                <span className="text-gray-600">Durée: {test.duration}</span>
                                <span className="text-gray-600">Dernière exécution: {test.lastRun}</span>
                              </div>
                              
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline">
                                  <Play className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="outline">
                                  <Bug className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="critical">
                <Card>
                  <CardHeader>
                    <CardTitle>Tests critiques</CardTitle>
                    <CardDescription>Tests essentiels au bon fonctionnement</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockTestResults.filter(t => t.importance === 'critical').map((test) => {
                        const Icon = getTestIcon(test.category);
                        const StatusIcon = getStatusIcon(test.status);
                        
                        return (
                          <div key={test.id} className="p-4 border border-red-200 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Icon className="w-6 h-6 text-red-600" />
                                <div>
                                  <h4 className="font-medium">{test.name}</h4>
                                  <p className="text-sm text-gray-600">{test.details}</p>
                                </div>
                              </div>
                              <Badge className={getStatusColor(test.status)}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {test.status === 'passed' ? 'OK' : test.status === 'failed' ? 'ÉCHEC' : 'ATTENTION'}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="failed">
                <Card>
                  <CardHeader>
                    <CardTitle>Tests en échec</CardTitle>
                    <CardDescription>Tests nécessitant une attention</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {mockTestResults.filter(t => t.status === 'failed').length === 0 ? (
                      <div className="text-center py-8">
                        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-600" />
                        <p className="text-lg text-green-600 font-medium">Tous les tests sont réussis !</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {mockTestResults.filter(t => t.status === 'failed').map((test) => {
                          const Icon = getTestIcon(test.category);
                          
                          return (
                            <div key={test.id} className="p-4 border border-red-200 rounded-lg bg-red-50">
                              <div className="flex items-center gap-3">
                                <Icon className="w-6 h-6 text-red-600" />
                                <div>
                                  <h4 className="font-medium text-red-800">{test.name}</h4>
                                  <p className="text-sm text-red-600">{test.details}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="passed">
                <Card>
                  <CardHeader>
                    <CardTitle>Tests réussis</CardTitle>
                    <CardDescription>Tests fonctionnant correctement</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {mockTestResults.filter(t => t.status === 'passed').map((test) => {
                        const Icon = getTestIcon(test.category);
                        
                        return (
                          <div key={test.id} className="p-4 border border-green-200 rounded-lg bg-green-50">
                            <div className="flex items-center gap-3">
                              <Icon className="w-6 h-6 text-green-600" />
                              <div>
                                <h4 className="font-medium text-green-800">{test.name}</h4>
                                <p className="text-sm text-green-600">✓ {test.details}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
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
                <CardTitle>Aperçu rapide</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Tests réussis</span>
                    <span className="font-bold text-green-600">{passedTests}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Tests échoués</span>
                    <span className="font-bold text-red-600">{failedTests}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Avertissements</span>
                    <span className="font-bold text-yellow-600">
                      {mockTestResults.filter(t => t.status === 'warning').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Temps total</span>
                    <span className="font-bold">24.8s</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Catégories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="w-4 h-4 mr-2" />
                  Performance ({mockTestResults.filter(t => t.category === 'performance').length})
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Network className="w-4 h-4 mr-2" />
                  Réseau ({mockTestResults.filter(t => t.category === 'network').length})
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Gamepad2 className="w-4 h-4 mr-2" />
                  GamePad ({mockTestResults.filter(t => t.category === 'gamepad').length})
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Monitor className="w-4 h-4 mr-2" />
                  Système ({mockTestResults.filter(t => t.category === 'system').length})
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <TestTube className="w-4 h-4 mr-2" />
                  Applications ({mockTestResults.filter(t => t.category === 'app').length})
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="w-4 h-4 mr-2" />
                  Configuration des tests
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Bug className="w-4 h-4 mr-2" />
                  Rapport de débogage
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Activity className="w-4 h-4 mr-2" />
                  Historique des tests
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Tests spécialisés Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium mb-1">Tests GamePad</h4>
                <p className="text-sm text-gray-600">Latence, tactile et connexion sans fil</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Monitor className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Double écran</h4>
                <p className="text-sm text-gray-600">Synchronisation TV et GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <TestTube className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Tests home.general.com</h4>
                <p className="text-sm text-gray-600">API et services intégrés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
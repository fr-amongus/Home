import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Users, Palette, Video, Mail, Heart, Share, Play, PenTool, Camera } from "lucide-react";

export function RiiverseFeatures() {
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);

  const features = [
    {
      id: 'messages',
      title: 'Messages',
      description: 'Publications texte avec hashtags et mentions',
      icon: MessageCircle,
      color: 'bg-blue-100 text-blue-800',
      details: 'Partagez vos pensées, astuces de jeu et expériences avec la communauté. Utilisez #hashtags et @mentions pour connecter avec d\'autres joueurs.'
    },
    {
      id: 'drawings',
      title: 'Dessins',
      description: 'Créez et partagez vos œuvres d\'art',
      icon: Palette,
      color: 'bg-purple-100 text-purple-800',
      details: 'Utilisez le GamePad comme tablette graphique pour créer des dessins uniques et les partager avec la communauté Riiverse.'
    },
    {
      id: 'videos',
      title: 'Vidéos',
      description: 'Clips de gameplay et tutoriels',
      icon: Video,
      color: 'bg-green-100 text-green-800',
      details: 'Enregistrez et partagez des moments épiques de vos jeux, créez des tutoriels et montrez vos meilleures performances.'
    },
    {
      id: 'communities',
      title: 'Communautés',
      description: 'Rejoignez des groupes par jeu',
      icon: Users,
      color: 'bg-orange-100 text-orange-800',
      details: 'Chaque jeu a sa propre communauté dédiée. Discutez stratégies, trouvez des coéquipiers et partagez vos découvertes.'
    },
    {
      id: 'private',
      title: 'Messages privés',
      description: 'Discussions privées entre amis',
      icon: Mail,
      color: 'bg-red-100 text-red-800',
      details: 'Envoyez des messages privés à vos amis Mii, planifiez des sessions de jeu et partagez du contenu exclusif.'
    }
  ];

  const samplePosts = [
    {
      type: 'message',
      author: 'Mario_Fan_64',
      content: 'Viens de terminer World 8 dans Super Mario 3D World ! 🌟 Ce jeu est incroyable ! #Mario3DWorld #Nintendo',
      likes: 12,
      comments: 3,
      community: 'Super Mario 3D World'
    },
    {
      type: 'drawing',
      author: 'ArtistMii',
      content: '[Dessin d\'un Yoshi vert sur fond de nuages]',
      likes: 8,
      comments: 5,
      community: 'Art Community'
    },
    {
      type: 'video',
      author: 'SpeedRunner_X',
      content: 'Nouveau record personnel sur Mario Kart 8 ! 🏁 Regardez ce drift parfait dans la courbe finale.',
      likes: 25,
      comments: 7,
      community: 'Mario Kart 8'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Présentation des fonctionnalités */}
      <Card>
        <CardHeader>
          <CardTitle className="text-red-600">Fonctionnalités Riiverse</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setSelectedFeature(feature.id === selectedFeature ? null : feature.id)}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{feature.title}</h4>
                      <Badge className={feature.color}>Nouveau</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{feature.description}</p>
                  {selectedFeature === feature.id && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                      <p className="text-sm text-red-800">{feature.details}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Exemples de contenu */}
      <Card>
        <CardHeader>
          <CardTitle>Contenu de la communauté</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="recent" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="recent">Récent</TabsTrigger>
              <TabsTrigger value="popular">Populaire</TabsTrigger>
              <TabsTrigger value="art">Art</TabsTrigger>
              <TabsTrigger value="videos">Vidéos</TabsTrigger>
            </TabsList>
            
            <TabsContent value="recent" className="space-y-4 mt-4">
              {samplePosts.map((post, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">M</span>
                    </div>
                    <div>
                      <h5 className="font-semibold">{post.author}</h5>
                      <p className="text-xs text-gray-600">{post.community}</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-800 mb-3">{post.content}</p>
                  
                  {post.type === 'drawing' && (
                    <div className="mb-3 h-32 bg-gradient-to-br from-green-200 to-blue-200 rounded flex items-center justify-center">
                      <PenTool className="w-8 h-8 text-gray-600" />
                      <span className="ml-2 text-gray-600">Dessin Mii</span>
                    </div>
                  )}
                  
                  {post.type === 'video' && (
                    <div className="mb-3 h-32 bg-black rounded flex items-center justify-center">
                      <Play className="w-12 h-12 text-white" />
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4">
                    <Button size="sm" variant="ghost" className="text-red-600">
                      <Heart className="w-4 h-4 mr-1" />
                      {post.likes}
                    </Button>
                    <Button size="sm" variant="ghost">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {post.comments}
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Share className="w-4 h-4 mr-1" />
                      Partager
                    </Button>
                  </div>
                </div>
              ))}
            </TabsContent>
            
            <TabsContent value="popular" className="mt-4">
              <div className="text-center py-8">
                <Video className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Contenu populaire de la semaine</p>
              </div>
            </TabsContent>
            
            <TabsContent value="art" className="mt-4">
              <div className="text-center py-8">
                <Palette className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Galerie d'art de la communauté</p>
              </div>
            </TabsContent>
            
            <TabsContent value="videos" className="mt-4">
              <div className="text-center py-8">
                <Camera className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Vidéos et clips de gameplay</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Statistiques de la communauté */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques de la communauté</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">1.2M</div>
              <div className="text-sm text-gray-600">Messages publiés</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">450K</div>
              <div className="text-sm text-gray-600">Dessins partagés</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">89K</div>
              <div className="text-sm text-gray-600">Vidéos uploadées</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">25</div>
              <div className="text-sm text-gray-600">Communautés actives</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
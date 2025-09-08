import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Newspaper, Clock, TrendingUp, Globe, Gamepad, Tv, Search, BookmarkPlus, Share } from "lucide-react";

interface NewsArticle {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: 'gaming' | 'technology' | 'nintendo' | 'home' | 'entertainment';
  author: string;
  publishedAt: string;
  imageUrl?: string;
  views: number;
  trending: boolean;
}

const mockNews: NewsArticle[] = [
  {
    id: 1,
    title: "Nouvelle mise à jour majeure pour l'écosystème home.general.com",
    summary: "Des améliorations significatives de performance et de nouvelles fonctionnalités pour tous les services.",
    content: "La dernière mise à jour de l'écosystème home.general.com apporte des améliorations substantielles à tous nos services. Riiverse bénéficie d'une interface repensée et de nouvelles options de partage, tandis que TVii+ ajoute le support 4K et de nouveaux contenus exclusifs...",
    category: 'home',
    author: "Équipe home.general.com",
    publishedAt: "2025-01-08 14:30",
    views: 1250,
    trending: true
  },
  {
    id: 2,
    title: "Nouveau jeu exclusif annoncé pour Wii U",
    summary: "Un title de plateforme innovant qui utilise pleinement les capacités du GamePad.",
    content: "Nintendo vient d'annoncer un nouveau jeu exclusif qui promet de repousser les limites du GamePad Wii U. Avec des mécaniques de jeu uniques et une intégration parfaite entre l'écran TV et le GamePad...",
    category: 'nintendo',
    author: "Gaming Daily",
    publishedAt: "2025-01-08 12:15",
    views: 890,
    trending: true
  },
  {
    id: 3,
    title: "Les tendances gaming de 2025",
    summary: "Analyse des nouvelles tendances qui façonnent l'industrie du jeu vidéo cette année.",
    content: "L'année 2025 marque un tournant dans l'industrie du jeu vidéo avec l'émergence de nouvelles technologies et l'évolution des habitudes des joueurs. Les consoles rétro connaissent un regain d'intérêt...",
    category: 'gaming',
    author: "TechReview",
    publishedAt: "2025-01-08 10:00",
    views: 654,
    trending: false
  },
  {
    id: 4,
    title: "TVii+ ajoute 50 nouveaux films cette semaine",
    summary: "Une sélection variée de films classiques et récents disponible gratuitement.",
    content: "Le service de streaming TVii+ enrichit son catalogue avec 50 nouveaux films couvrant tous les genres. Des classiques du cinéma aux blockbusters récents, il y en a pour tous les goûts...",
    category: 'entertainment',
    author: "TVii+ Team",
    publishedAt: "2025-01-07 18:45",
    views: 432,
    trending: false
  },
  {
    id: 5,
    title: "L'avenir des réseaux sociaux gaming",
    summary: "Comment Riiverse redéfinit l'interaction sociale dans le gaming.",
    content: "Avec ses fonctionnalités uniques et son approche centrée sur la communauté, Riiverse continue d'innover dans l'espace des réseaux sociaux dédiés au gaming...",
    category: 'gaming',
    author: "Social Gaming Weekly",
    publishedAt: "2025-01-07 16:20",
    views: 567,
    trending: false
  }
];

const categories = [
  { id: 'all', name: 'Toutes', icon: Globe },
  { id: 'home', name: 'home.general.com', icon: Globe },
  { id: 'gaming', name: 'Gaming', icon: Gamepad },
  { id: 'nintendo', name: 'Nintendo', icon: Gamepad },
  { id: 'entertainment', name: 'Divertissement', icon: Tv },
  { id: 'technology', name: 'Technologie', icon: TrendingUp }
];

export default function HomeNewsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredNews = mockNews.filter(article => {
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const trendingNews = mockNews.filter(article => article.trending);

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'home': return 'bg-blue-100 text-blue-800';
      case 'gaming': return 'bg-green-100 text-green-800';
      case 'nintendo': return 'bg-red-100 text-red-800';
      case 'entertainment': return 'bg-purple-100 text-purple-800';
      case 'technology': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    
    if (diffHours < 24) {
      return `Il y a ${diffHours}h`;
    }
    
    const diffDays = Math.floor(diffHours / 24);
    return `Il y a ${diffDays}j`;
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-green-600 flex items-center justify-center">
              <Newspaper className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home News</h1>
              <p className="text-gray-600">Actualités et informations en temps réel</p>
            </div>
          </div>
        </div>

        {selectedArticle ? (
          /* Vue détaillée d'un article */
          <div className="space-y-6">
            <Button 
              variant="outline" 
              onClick={() => setSelectedArticle(null)}
              className="mb-4"
            >
              ← Retour aux actualités
            </Button>
            
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={getCategoryBadgeColor(selectedArticle.category)}>
                    {selectedArticle.category}
                  </Badge>
                  {selectedArticle.trending && (
                    <Badge variant="destructive">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Tendance
                    </Badge>
                  )}
                </div>
                
                <CardTitle className="text-2xl">{selectedArticle.title}</CardTitle>
                
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>Par {selectedArticle.author}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDate(selectedArticle.publishedAt)}
                  </span>
                  <span>{selectedArticle.views} vues</span>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="prose max-w-none">
                  <p className="text-lg text-gray-700 mb-6 font-medium">
                    {selectedArticle.summary}
                  </p>
                  
                  {selectedArticle.content.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
                
                <div className="mt-8 pt-6 border-t flex gap-3">
                  <Button>
                    <BookmarkPlus className="w-4 h-4 mr-2" />
                    Sauvegarder
                  </Button>
                  <Button variant="outline">
                    <Share className="w-4 h-4 mr-2" />
                    Partager
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Vue liste des actualités */
          <div className="space-y-6">
            {/* Actualités tendances */}
            {trendingNews.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-red-500" />
                    Actualités tendances
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {trendingNews.map((article) => (
                      <div
                        key={article.id}
                        className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => setSelectedArticle(article)}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getCategoryBadgeColor(article.category)}>
                            {article.category}
                          </Badge>
                          <Badge variant="destructive">Tendance</Badge>
                        </div>
                        
                        <h3 className="font-semibold mb-2 line-clamp-2">{article.title}</h3>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{article.summary}</p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{article.author}</span>
                          <span>{formatDate(article.publishedAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Filtres et recherche */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="lg:w-1/4">
                <Card>
                  <CardHeader>
                    <CardTitle>Catégories</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {categories.map((category) => {
                        const Icon = category.icon;
                        return (
                          <Button
                            key={category.id}
                            variant={selectedCategory === category.id ? 'default' : 'ghost'}
                            className="w-full justify-start"
                            onClick={() => setSelectedCategory(category.id)}
                          >
                            <Icon className="w-4 h-4 mr-2" />
                            {category.name}
                          </Button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="lg:w-3/4 space-y-6">
                {/* Barre de recherche */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Rechercher des actualités..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Liste des articles */}
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {selectedCategory === 'all' ? 'Toutes les actualités' : 
                       categories.find(c => c.id === selectedCategory)?.name}
                    </CardTitle>
                    <CardDescription>
                      {filteredNews.length} article(s) trouvé(s)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredNews.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Newspaper className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Aucun article trouvé</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredNews.map((article) => (
                          <div
                            key={article.id}
                            className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => setSelectedArticle(article)}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCategoryBadgeColor(article.category)}>
                                {article.category}
                              </Badge>
                              {article.trending && (
                                <Badge variant="destructive">
                                  <TrendingUp className="w-3 h-3 mr-1" />
                                  Tendance
                                </Badge>
                              )}
                            </div>
                            
                            <h3 className="font-semibold mb-2 hover:text-blue-600 transition-colors">
                              {article.title}
                            </h3>
                            <p className="text-gray-600 mb-3 line-clamp-2">{article.summary}</p>
                            
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center gap-4">
                                <span>Par {article.author}</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {formatDate(article.publishedAt)}
                                </span>
                              </div>
                              <span>{article.views} vues</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Fonctionnalités spéciales Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Lecture optimisée Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
                  <Newspaper className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium mb-1">Mode lecture GamePad</h4>
                <p className="text-sm text-gray-600">Lisez confortablement sur le GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <BookmarkPlus className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">Sauvegarde locale</h4>
                <p className="text-sm text-gray-600">Articles sauvegardés sur votre console</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
                  <Share className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium mb-1">Partage Riiverse</h4>
                <p className="text-sm text-gray-600">Partagez directement sur Riiverse</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
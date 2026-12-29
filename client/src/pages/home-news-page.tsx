import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Newspaper, Clock, TrendingUp, Globe, Gamepad, Cpu, BookmarkPlus, Share, ExternalLink, RefreshCw, AlertCircle, Brain, Home, Gamepad2 } from "lucide-react";

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  category: string;
  source: string;
  publishedAt: string | null;
  imageUrl?: string | null;
  changes?: string[];
}

const CATEGORIES = [
  { id: "all", name: "Tout", icon: Globe },
  { id: "home", name: "Nouveautés Home", icon: Home },
  { id: "nintendo", name: "Nintendo", icon: Gamepad2 },
  { id: "ai", name: "Intelligence IA", icon: Brain },
  { id: "gaming", name: "Jeux vidéo", icon: Gamepad },
  { id: "politics", name: "Politique", icon: TrendingUp },
  { id: "tech", name: "Tech", icon: Cpu },
];

const SAVED_NEWS_KEY = "home-news-saved";

function readSavedNews(): NewsArticle[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SAVED_NEWS_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((article): article is NewsArticle =>
      article && typeof article.id === "string" && typeof article.title === "string"
      && typeof article.summary === "string" && typeof article.url === "string"
      && typeof article.category === "string" && typeof article.source === "string"
    );
  } catch {
    return [];
  }
}

const CAT_COLORS: Record<string, string> = {
  gaming: "bg-green-100 text-green-800",
  nintendo: "bg-red-100 text-red-800",
  politique: "bg-blue-100 text-blue-800",
  tech: "bg-orange-100 text-orange-800",
  "IA": "bg-purple-100 text-purple-800",
  home: "bg-yellow-100 text-yellow-800",
};

const SOURCE_DESCRIPTIONS: Record<string, string[]> = {
  all: ["Home Web", "GitHub Releases", "IGN", "Nintendo Life", "BBC World", "TechCrunch", "The Verge AI"],
  home: ["Home Web", "GitHub Releases"],
  nintendo: ["Nintendo Life", "My Nintendo News"],
  ai: ["The Verge AI", "VentureBeat AI"],
  gaming: ["IGN"],
  politics: ["BBC World"],
  tech: ["TechCrunch", "The Verge"],
};

function formatDate(dateString: string | null) {
  try {
    if (!dateString) return "Date non renseignée";
    const date = new Date(dateString);
    if (isNaN(date.getTime()) || date.getTime() <= 0) return "Date non renseignée";
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000 / 60);
    if (diff < 0) return date.toLocaleDateString("fr-FR");
    if (diff < 60) return `Il y a ${diff} min`;
    if (diff < 1440) return `Il y a ${Math.floor(diff / 60)}h`;
    return `Il y a ${Math.floor(diff / 1440)}j`;
  } catch {
    return "Récent";
  }
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .trim();
}

export default function HomeNewsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>(readSavedNews);
  const [savedOnly, setSavedOnly] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  function toggleSaved(article: NewsArticle) {
    const exists = savedArticles.some((item) => item.id === article.id);
    const next = exists
      ? savedArticles.filter((item) => item.id !== article.id)
      : [article, ...savedArticles].slice(0, 100);
    try {
      localStorage.setItem(SAVED_NEWS_KEY, JSON.stringify(next));
      setSavedArticles(next);
      setActionMessage(exists ? "Article retiré des sauvegardes." : "Article sauvegardé sur cet appareil.");
    } catch {
      setActionMessage("Impossible de sauvegarder cet article sur cet appareil.");
    }
  }

  async function shareArticle(article: NewsArticle) {
    let url: string;
    try {
      url = new URL(article.url || "/home-news", window.location.origin).href;
    } catch {
      setActionMessage("Le lien de cet article est indisponible.");
      return;
    }
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setActionMessage("Lien copié.");
        return;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    window.prompt("Copie le lien de l’article", url);
  }

  const { data: articles = [], isLoading, isError, refetch, isFetching } = useQuery<NewsArticle[]>({
    queryKey: ["/api/news", selectedCategory],
    enabled: !savedOnly,
    queryFn: async ({ queryKey }) => {
      const cat = queryKey[1] as string;
      const res = await fetch(`/api/news?category=${cat}`, { credentials: "include" });
      if (!res.ok) throw new Error("Erreur de chargement");
      return res.json();
    },
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  });

  const filtered = (savedOnly ? savedArticles : articles).filter(a =>
    !searchQuery ||
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.summary && a.summary.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-green-600 flex items-center justify-center">
              <Newspaper className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home News</h1>
              <p className="text-gray-600">Actualités en temps réel — politique, jeux vidéo, tech</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching || savedOnly}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
        </div>

        {selectedArticle ? (
          /* Vue article détaillé */
          <div className="space-y-4 max-w-3xl mx-auto">
            <Button variant="outline" onClick={() => { setSelectedArticle(null); setActionMessage(""); }}>
              ← Retour
            </Button>
            <Card>
              {selectedArticle.imageUrl && (
                <img
                  src={selectedArticle.imageUrl}
                  alt={selectedArticle.title}
                  className="w-full h-64 object-cover rounded-t-lg"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              )}
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={CAT_COLORS[selectedArticle.category] || "bg-gray-100 text-gray-800"}>
                    {selectedArticle.category}
                  </Badge>
                  <span className="text-sm text-gray-500 font-medium">{selectedArticle.source}</span>
                </div>
                <CardTitle className="text-2xl leading-tight">{selectedArticle.title}</CardTitle>
                <div className="flex items-center gap-3 text-sm text-gray-500 mt-2">
                  <Clock className="w-4 h-4" />
                  <span>{formatDate(selectedArticle.publishedAt)}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed text-base mb-6 whitespace-pre-wrap">
                  {stripHtml(selectedArticle.summary) || "Aucun résumé disponible."}
                </p>
                {!!selectedArticle.changes?.length && (
                  <section className="mb-6">
                    <h2 className="mb-3 text-lg font-semibold text-gray-900">Changelog</h2>
                    <ul className="list-disc space-y-2 pl-5 text-gray-700">
                      {selectedArticle.changes.map((change) => <li key={change}>{change}</li>)}
                    </ul>
                  </section>
                )}
                <div className="flex gap-3">
                  {selectedArticle.url && (
                    <Button asChild className="bg-green-600 hover:bg-green-700">
                      <a href={selectedArticle.url} target={selectedArticle.url.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Lire la suite
                      </a>
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => toggleSaved(selectedArticle)}>
                    <BookmarkPlus className="w-4 h-4 mr-2" />
                    {savedArticles.some((item) => item.id === selectedArticle.id) ? "Retirer des sauvegardes" : "Sauvegarder"}
                  </Button>
                  <Button variant="outline" onClick={() => void shareArticle(selectedArticle)}>
                    <Share className="w-4 h-4 mr-2" />
                    Partager
                  </Button>
                </div>
                {actionMessage && <p className="mt-3 text-sm text-gray-600" role="status">{actionMessage}</p>}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar catégories */}
            <div className="lg:w-64 shrink-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Catégories</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-1">
                  {CATEGORIES.map(cat => {
                    const Icon = cat.icon;
                    return (
                      <Button
                        key={cat.id}
                        variant={!savedOnly && selectedCategory === cat.id ? "default" : "ghost"}
                        className="w-full justify-start"
                        onClick={() => { setSelectedCategory(cat.id); setSavedOnly(false); }}
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {cat.name}
                      </Button>
                    );
                  })}
                  <Button
                    variant={savedOnly ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setSavedOnly(true)}
                  >
                    <BookmarkPlus className="w-4 h-4 mr-2" /> Articles sauvegardés
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4">
                  <div className="space-y-2 text-sm text-gray-600">
                    <p className="font-semibold text-gray-800">Sources</p>
                    {(SOURCE_DESCRIPTIONS[selectedCategory] || SOURCE_DESCRIPTIONS.all).map(src => (
                      <p key={src}>• {src}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contenu principal */}
            <div className="flex-1 space-y-4">
              {/* Recherche */}
              <div className="relative">
                <Newspaper className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher dans les actualités..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white"
                />
              </div>

              {/* État de chargement */}
              {!savedOnly && isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-4">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-3" />
                        <div className="h-5 bg-gray-200 rounded w-full mb-2" />
                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Erreur */}
              {!savedOnly && isError && (
                <Card className="border-red-200 bg-red-50">
                  <CardContent className="pt-6 flex items-center gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5" />
                    <div>
                      <p className="font-medium">Impossible de charger les actualités</p>
                      <p className="text-sm">Vérifiez votre connexion internet et réessayez.</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-auto">
                      Réessayer
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Articles */}
              {(savedOnly || (!isLoading && !isError)) && (
                <>
                  <p className="text-sm text-gray-500">
                    {filtered.length} article{filtered.length !== 1 ? "s" : ""} trouvé{filtered.length !== 1 ? "s" : ""}
                  </p>
                  {filtered.length === 0 ? (
                    <Card>
                      <CardContent className="py-12 text-center text-gray-500">
                        <Newspaper className="w-12 h-12 mx-auto mb-3 opacity-40" />
                        <p>Aucun article trouvé</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filtered.map(article => (
                        <Card
                          key={article.id}
                          className="cursor-pointer hover:shadow-md transition-shadow border hover:border-green-300"
                          onClick={() => setSelectedArticle(article)}
                        >
                          {article.imageUrl && (
                            <img
                              src={article.imageUrl}
                              alt=""
                              className="w-full h-40 object-cover rounded-t-lg"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          )}
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={`text-xs ${CAT_COLORS[article.category] || "bg-gray-100 text-gray-800"}`}>
                                {article.category}
                              </Badge>
                              <span className="text-xs text-gray-500 font-medium">{article.source}</span>
                              {!!article.changes?.length && <Badge variant="outline">Changelog</Badge>}
                            </div>
                            <h3 className="font-semibold text-sm leading-snug mb-2 line-clamp-3 hover:text-green-700 transition-colors">
                              {article.title}
                            </h3>
                            {article.summary && (
                              <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                                {stripHtml(article.summary)}
                              </p>
                            )}
                            <div className="flex items-center gap-1 text-xs text-gray-400">
                              <Clock className="w-3 h-3" />
                              <span>{formatDate(article.publishedAt)}</span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

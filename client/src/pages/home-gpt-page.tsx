import { useState } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MessageCircle, Brain, Lightbulb, BookOpen, Settings, Send, Copy, ThumbsUp, ThumbsDown } from "lucide-react";

interface Conversation {
  id: number;
  question: string;
  answer: string;
  timestamp: string;
}

const mockConversations: Conversation[] = [
  {
    id: 1,
    question: "Comment optimiser les performances de ma Wii U ?",
    answer: "Pour optimiser votre Wii U, vous pouvez: 1) Vider le cache système régulièrement via les paramètres, 2) Fermer les applications inutiles, 3) Maintenir au moins 1GB d'espace libre sur le stockage système, 4) Redémarrer la console une fois par semaine, 5) Tenir les ventilations propres pour éviter la surchauffe.",
    timestamp: "Il y a 5 minutes"
  },
  {
    id: 2,
    question: "Quels sont les meilleurs jeux exclusifs Wii U ?",
    answer: "Les jeux exclusifs Wii U les plus appréciés incluent: Mario Kart 8, Super Mario 3D World, The Legend of Zelda: Breath of the Wild, Splatoon, Super Smash Bros. for Wii U, Pikmin 3, Donkey Kong Country: Tropical Freeze, et Xenoblade Chronicles X. Ces jeux tirent parti des capacités uniques du GamePad.",
    timestamp: "Il y a 15 minutes"
  }
];

const quickActions = [
  { icon: BookOpen, title: "Guide Wii U", description: "Aide et tutoriels" },
  { icon: Settings, title: "Dépannage", description: "Résoudre les problèmes" },
  { icon: Lightbulb, title: "Conseils", description: "Optimisation et astuces" },
  { icon: MessageCircle, title: "Gaming", description: "Recommandations de jeux" }
];

export default function HomeGPTPage() {
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState(mockConversations);
  const [isThinking, setIsThinking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsThinking(true);
    
    // Simulation d'une réponse IA
    setTimeout(() => {
      const newConversation: Conversation = {
        id: conversations.length + 1,
        question: query,
        answer: "Je suis Home-GPT, votre assistant IA pour la Wii U. Malheureusement, je ne peux pas traiter votre demande en temps réel dans cette démonstration. Dans la version complète, je serais connecté à une IA avancée pour vous aider avec vos questions sur la Wii U, les jeux, le dépannage et bien plus encore !",
        timestamp: "À l'instant"
      };
      
      setConversations(prev => [newConversation, ...prev]);
      setQuery("");
      setIsThinking(false);
    }, 2000);
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />
      
      <main className="container mx-auto py-8 px-4">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-xl bg-emerald-600 flex items-center justify-center">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Home-GPT</h1>
              <p className="text-gray-600">Assistant IA personnel pour votre Wii U</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge className="bg-green-100 text-green-800">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              En ligne
            </Badge>
            <Badge variant="outline">Version bêta</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Actions rapides */}
          <div className="lg:col-span-4">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
                <CardDescription>Sujets populaires pour commencer</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={index}
                        variant="outline"
                        className="w-full justify-start h-auto p-4"
                        onClick={() => setQuery(`Aide-moi avec ${action.title.toLowerCase()}`)}
                      >
                        <Icon className="w-5 h-5 mr-3 text-emerald-600" />
                        <div className="text-left">
                          <div className="font-medium">{action.title}</div>
                          <div className="text-sm text-gray-600">{action.description}</div>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Capacités</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">Support technique</div>
                      <div className="text-xs text-gray-600">Dépannage et solutions</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Search className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">Recommandations</div>
                      <div className="text-xs text-gray-600">Jeux et applications</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Lightbulb className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">Conseils</div>
                      <div className="text-xs text-gray-600">Optimisation et astuces</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">Conversation</div>
                      <div className="text-xs text-gray-600">Questions générales</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat principal */}
          <div className="lg:col-span-8">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Conversation</CardTitle>
                <CardDescription>Posez-moi vos questions sur la Wii U, les jeux, ou le dépannage</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="mb-6">
                  <div className="flex gap-2">
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Tapez votre question ici..."
                      disabled={isThinking}
                      className="flex-1"
                    />
                    <Button type="submit" disabled={isThinking || !query.trim()}>
                      {isThinking ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </form>

                {isThinking && (
                  <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      <span className="text-emerald-700">Home-GPT réfléchit...</span>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  {conversations.map((conv) => (
                    <div key={conv.id} className="space-y-4">
                      {/* Question utilisateur */}
                      <div className="flex justify-end">
                        <div className="max-w-[80%] bg-blue-600 text-white p-4 rounded-lg rounded-br-none">
                          <p>{conv.question}</p>
                          <p className="text-xs text-blue-100 mt-2">{conv.timestamp}</p>
                        </div>
                      </div>

                      {/* Réponse IA */}
                      <div className="flex justify-start">
                        <div className="max-w-[80%] bg-gray-100 p-4 rounded-lg rounded-bl-none">
                          <div className="flex items-center gap-2 mb-2">
                            <Brain className="w-4 h-4 text-emerald-600" />
                            <span className="text-sm font-medium text-emerald-600">Home-GPT</span>
                          </div>
                          <p className="text-gray-800 leading-relaxed">{conv.answer}</p>
                          
                          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200">
                            <Button size="sm" variant="ghost" className="h-8 px-2">
                              <ThumbsUp className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-8 px-2">
                              <ThumbsDown className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-8 px-2">
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {conversations.length === 0 && !isThinking && (
                  <div className="text-center py-12 text-gray-500">
                    <Brain className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg mb-2">Bonjour ! Je suis Home-GPT</p>
                    <p>Votre assistant IA pour tout ce qui concerne la Wii U. Posez-moi une question pour commencer !</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fonctionnalités Wii U */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Optimisé pour Wii U</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-emerald-100 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <h4 className="font-medium mb-1">Interface GamePad</h4>
                <p className="text-sm text-gray-600">Saisie tactile optimisée pour le GamePad</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                  <Brain className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-medium mb-1">IA locale</h4>
                <p className="text-sm text-gray-600">Traitement rapide et réponses instantanées</p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-full flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-medium mb-1">Base de connaissance</h4>
                <p className="text-sm text-gray-600">Spécialisé dans l'écosystème Nintendo</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}
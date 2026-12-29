import { useState, useRef, useEffect } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Search, MessageCircle, Brain, Lightbulb, BookOpen, Settings, Send, Copy, ThumbsUp, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const quickPrompts = [
  { icon: BookOpen, label: "Meilleurs jeux Wii U ?", prompt: "Quels sont les meilleurs jeux exclusifs Wii U à ne pas manquer ?" },
  { icon: Settings, label: "Problème GamePad", prompt: "Mon GamePad Wii U ne se connecte plus à la console, comment le reconnecter ?" },
  { icon: Lightbulb, label: "Astuces 3DS", prompt: "Quelles sont les meilleures astuces et fonctionnalités cachées de la 3DS ?" },
  { icon: MessageCircle, label: "Virtual Console", prompt: "Quels jeux rétro sont disponibles sur la Virtual Console Wii U ?" },
  { icon: Search, label: "Codes d'erreur", prompt: "Comment résoudre les codes d'erreur courants sur la Wii U ?" },
  { icon: Brain, label: "Pokémon 3DS", prompt: "Quels jeux Pokémon sont disponibles sur 3DS et lesquels recommandes-tu ?" },
];

export default function HomeGPTPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (!user) {
    return (
      <div className="bg-[#F0F0F0] min-h-screen flex flex-col">
        <NavigationBar />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <Brain className="w-16 h-16 mx-auto mb-4 text-emerald-600 opacity-60" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Connexion requise</h2>
            <p className="text-gray-500 text-sm mb-6">Vous devez être connecté pour utiliser Home-GPT.</p>
            <button
              onClick={() => navigate("/auth")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-2 rounded-lg transition-colors"
            >
              Se connecter
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { role: "user", content: text.trim(), timestamp: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const history = updatedMessages.slice(0, -1).map(m => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/home-gpt", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.trim(), history }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || "Home-GPT n'a pas pu répondre.");
      }
      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        throw new Error("Home-GPT a renvoyé une réponse vide.");
      }

      const assistantMsg: Message = {
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages(messages);
      setInput(text);
      toast({ title: "Erreur Home-GPT", description: err?.message || "Réessayez dans un instant.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copié !", description: "Réponse copiée dans le presse-papiers." });
  };

  return (
    <div className="bg-[#F0F0F0] min-h-screen flex flex-col">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4 flex-1 flex flex-col">
        {/* En-tête */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-emerald-600 flex items-center justify-center shadow">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Home-GPT</h1>
              <p className="text-gray-500 text-sm">Assistant IA spécialisé Nintendo — Wii U, Wii, DS, 3DS et plus</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-100 text-emerald-800">
              Assistant IA
            </Badge>
            {messages.length > 0 && (
              <Button variant="outline" size="sm" disabled={isLoading} onClick={() => setMessages([])}>
                <Trash2 className="w-4 h-4 mr-1" /> Effacer
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* Suggestions rapides */}
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Suggestions</CardTitle>
                <CardDescription className="text-xs">Cliquez pour envoyer</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickPrompts.map((q, i) => {
                  const Icon = q.icon;
                  return (
                    <Button
                      key={i}
                      variant="outline"
                      className="w-full justify-start h-auto py-2 px-3 text-left"
                      onClick={() => sendMessage(q.prompt)}
                      disabled={isLoading}
                    >
                      <Icon className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                      <span className="text-xs">{q.label}</span>
                    </Button>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Domaines d'expertise</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-gray-600">
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">🎮</span> Wii U & GamePad</div>
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">🎮</span> Wii & WiiConnect24</div>
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">📺</span> Nintendo DS / DSi</div>
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">🔲</span> 3DS / 2DS / New 3DS</div>
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">🛒</span> Nintendo eShop</div>
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">🔧</span> Dépannage technique</div>
                <div className="flex items-center gap-2"><span className="text-emerald-600 font-bold">⭐</span> Jeux & franchises</div>
              </CardContent>
            </Card>
          </div>

          {/* Zone de chat */}
          <div className="lg:col-span-9 flex flex-col">
            <Card className="flex-1 flex flex-col">
              <CardContent className="flex-1 flex flex-col p-4">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-[400px] max-h-[500px] pr-1">
                  {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-16">
                      <Brain className="w-16 h-16 mb-4 opacity-30" />
                      <p className="text-lg font-medium mb-1">Bonjour ! Je suis Home-GPT</p>
                      <p className="text-sm max-w-xs">Posez-moi vos questions sur la Wii U, Wii, DS, 3DS, jeux Nintendo, dépannage et plus encore !</p>
                    </div>
                  )}

                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-xl px-4 py-3 ${msg.role === "user" ? "bg-emerald-600 text-white rounded-br-none" : "bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm"}`}>
                        {msg.role === "assistant" && (
                          <div className="flex items-center gap-2 mb-2">
                            <Brain className="w-3 h-3 text-emerald-600" />
                            <span className="text-xs font-semibold text-emerald-600">Home-GPT</span>
                          </div>
                        )}
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        <div className="flex items-center justify-between mt-2 gap-2">
                          <span className={`text-xs ${msg.role === "user" ? "text-emerald-100" : "text-gray-400"}`}>{msg.timestamp}</span>
                          {msg.role === "assistant" && (
                            <Button size="sm" variant="ghost" className="h-6 px-1" onClick={() => copyToClipboard(msg.content)}>
                              <Copy className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-gray-200 rounded-xl rounded-bl-none px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <Brain className="w-3 h-3 text-emerald-600" />
                          <span className="text-xs font-semibold text-emerald-600">Home-GPT</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Zone de saisie */}
                <form onSubmit={handleSubmit} className="flex gap-2 items-end">
                  <Textarea
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Posez votre question Nintendo... (Entrée pour envoyer, Shift+Entrée pour nouvelle ligne)"
                    disabled={isLoading}
                    rows={2}
                    className="flex-1 resize-none"
                  />
                  <Button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white h-16 px-4"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </form>
                <p className="text-xs text-gray-400 mt-2">Spécialisé : Wii U · Wii · DS · 3DS · Jeux Nintendo · Dépannage</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

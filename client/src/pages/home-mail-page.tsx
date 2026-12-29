import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Mail, Inbox, Send, Star, Trash2, Plus, Search, ArrowLeft, RefreshCw, LogIn } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

type View = "inbox" | "sent" | "starred" | "compose";

interface MailItem {
  id: number;
  fromUserId: number;
  fromUsername: string;
  toAddress: string;
  subject: string;
  content: string;
  isRead: boolean;
  isStarred: boolean;
  sentAt: string;
}

function timeAgo(date: string) {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr });
  } catch {
    return date;
  }
}

export default function HomeMailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [, navigate] = useLocation();
  const [view, setView] = useState<View>("inbox");
  const [selected, setSelected] = useState<MailItem | null>(null);
  const [search, setSearch] = useState("");
  const [compose, setCompose] = useState({ to: "", subject: "", content: "" });

  const hmailAddress = user ? `${user.username}@hmail.com` : "";

  const { data: inbox = [], isLoading: loadingInbox } = useQuery<MailItem[]>({
    queryKey: ["/api/mail/inbox"],
    enabled: !!user,
  });

  const { data: sent = [], isLoading: loadingSent } = useQuery<MailItem[]>({
    queryKey: ["/api/mail/sent"],
    enabled: !!user,
  });

  const { data: starred = [], isLoading: loadingStarred } = useQuery<MailItem[]>({
    queryKey: ["/api/mail/starred"],
    enabled: !!user,
  });

  const unreadCount = inbox.filter((m) => !m.isRead).length;

  const sendMutation = useMutation({
    mutationFn: (data: { to: string; subject: string; content: string }) =>
      apiRequest("POST", "/api/mail/send", data).then((r) => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/mail/sent"] });
      toast({ title: "Message envoyé !", description: `Votre email a été envoyé à ${compose.to}` });
      setCompose({ to: "", subject: "", content: "" });
      setView("sent");
    },
    onError: async (e: any) => {
      const msg = e?.message || "Échec de l'envoi";
      toast({ title: "Erreur d'envoi", description: msg, variant: "destructive" });
    },
  });

  const readMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/mail/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/mail/inbox"] }),
  });

  const starMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/mail/${id}/star`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/mail/inbox"] });
      qc.invalidateQueries({ queryKey: ["/api/mail/sent"] });
      qc.invalidateQueries({ queryKey: ["/api/mail/starred"] });
      if (selected) setSelected((m) => m ? { ...m, isStarred: !m.isStarred } : null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/mail/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/mail/inbox"] });
      qc.invalidateQueries({ queryKey: ["/api/mail/sent"] });
      qc.invalidateQueries({ queryKey: ["/api/mail/starred"] });
      setSelected(null);
      toast({ title: "Message supprimé" });
    },
  });

  const handleSelect = (mail: MailItem) => {
    setSelected(mail);
    if (!mail.isRead && view === "inbox") readMutation.mutate(mail.id);
  };

  const handleSend = () => {
    if (!compose.to || !compose.subject || !compose.content) {
      toast({ title: "Champs manquants", description: "Remplissez tous les champs", variant: "destructive" });
      return;
    }
    sendMutation.mutate(compose);
  };

  const currentList = (): MailItem[] => {
    const base = view === "inbox" ? inbox : view === "sent" ? sent : starred;
    if (!search.trim()) return base;
    const q = search.toLowerCase();
    return base.filter(
      (m) =>
        m.subject.toLowerCase().includes(q) ||
        m.fromUsername.toLowerCase().includes(q) ||
        m.toAddress.toLowerCase().includes(q) ||
        m.content.toLowerCase().includes(q),
    );
  };

  const isLoading = view === "inbox" ? loadingInbox : view === "sent" ? loadingSent : loadingStarred;

  if (authLoading) {
    return (
      <div className="bg-[#F0F0F0] min-h-screen flex flex-col">
        <NavigationBar />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#F0F0F0] min-h-screen flex flex-col">
        <NavigationBar />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <Mail className="w-16 h-16 mx-auto mb-4 text-blue-600 opacity-60" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Connexion requise</h2>
            <p className="text-gray-500 text-sm mb-6">Connectez-vous pour accéder à votre boîte Home Mail.</p>
            <Button onClick={() => navigate("/auth")} className="bg-blue-600 hover:bg-blue-700">
              <LogIn className="w-4 h-4 mr-2" /> Se connecter
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[#F0F0F0] min-h-screen flex flex-col">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4 flex-1">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center shadow">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Home Mail</h1>
            <p className="text-sm text-blue-600 font-mono">{hmailAddress}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-2">
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 mb-3"
              onClick={() => { setView("compose"); setSelected(null); }}
            >
              <Plus className="w-4 h-4 mr-2" /> Nouveau message
            </Button>

            {(
              [
                { key: "inbox", label: "Boîte de réception", icon: Inbox, badge: unreadCount },
                { key: "starred", label: "Favoris", icon: Star, badge: 0 },
                { key: "sent", label: "Envoyés", icon: Send, badge: 0 },
              ] as const
            ).map(({ key, label, icon: Icon, badge }) => (
              <Button
                key={key}
                variant={view === key ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => { setView(key); setSelected(null); }}
              >
                <Icon className="w-4 h-4 mr-2" />
                {label}
                {badge ? (
                  <Badge variant="destructive" className="ml-auto text-xs">{badge}</Badge>
                ) : null}
              </Button>
            ))}

            <div className="pt-4 border-t text-xs text-gray-400 px-2">
              Seules les adresses <span className="font-mono text-blue-500">@hmail.com</span> sont acceptées
            </div>
          </div>

          {/* Main panel */}
          <div className="lg:col-span-9">
            {view === "compose" ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Nouveau message</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setView("inbox")}>
                      <ArrowLeft className="w-4 h-4 mr-1" /> Retour
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium block mb-1">
                      À <span className="text-gray-400 font-normal">(format : utilisateur@hmail.com)</span>
                    </label>
                    <Input
                      value={compose.to}
                      onChange={(e) => setCompose((p) => ({ ...p, to: e.target.value }))}
                      placeholder="destinataire@hmail.com"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-1">Objet</label>
                    <Input
                      value={compose.subject}
                      onChange={(e) => setCompose((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="Objet du message"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-1">Message</label>
                    <Textarea
                      value={compose.content}
                      onChange={(e) => setCompose((p) => ({ ...p, content: e.target.value }))}
                      placeholder="Votre message..."
                      rows={10}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSend}
                      disabled={sendMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {sendMutation.isPending ? "Envoi…" : "Envoyer"}
                    </Button>
                    <Button variant="outline" onClick={() => setCompose({ to: "", subject: "", content: "" })}>
                      Effacer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : selected ? (
              /* Detail view */
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between mb-3">
                    <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                      <ArrowLeft className="w-4 h-4 mr-1" /> Retour
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => starMutation.mutate(selected.id)}
                        disabled={starMutation.isPending}
                      >
                        <Star className={`w-4 h-4 ${selected.isStarred ? "fill-yellow-400 text-yellow-400" : ""}`} />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMutation.mutate(selected.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const replyTo = selected.fromUsername !== user.username
                            ? `${selected.fromUsername}@hmail.com`
                            : selected.toAddress;
                          setCompose({ to: replyTo, subject: `Re: ${selected.subject}`, content: "" });
                          setView("compose");
                          setSelected(null);
                        }}
                      >
                        Répondre
                      </Button>
                    </div>
                  </div>
                  <h2 className="text-xl font-bold">{selected.subject}</h2>
                  <div className="text-sm text-gray-500 space-y-0.5">
                    <p><span className="font-medium text-gray-700">De :</span> {selected.fromUsername}@hmail.com</p>
                    <p><span className="font-medium text-gray-700">À :</span> {selected.toAddress}</p>
                    <p><span className="font-medium text-gray-700">Date :</span> {new Date(selected.sentAt).toLocaleString("fr-FR")} · {timeAgo(selected.sentAt)}</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-white border rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap text-gray-800 min-h-[200px]">
                    {selected.content}
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* List view */
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="capitalize">
                        {view === "inbox" && "Boîte de réception"}
                        {view === "sent" && "Messages envoyés"}
                        {view === "starred" && "Messages favoris"}
                      </CardTitle>
                      <CardDescription>{currentList().length} message(s)</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        qc.invalidateQueries({ queryKey: ["/api/mail/inbox"] });
                        qc.invalidateQueries({ queryKey: ["/api/mail/sent"] });
                        qc.invalidateQueries({ queryKey: ["/api/mail/starred"] });
                      }}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </CardHeader>

                <CardContent>
                  {isLoading ? (
                    <div className="text-center py-10 text-gray-400">Chargement…</div>
                  ) : currentList().length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                      <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p>Aucun message</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {currentList().map((mail) => (
                        <div
                          key={mail.id}
                          className={`flex items-start gap-3 py-3 px-2 cursor-pointer rounded-lg hover:bg-gray-50 transition-colors ${
                            !mail.isRead && view === "inbox" ? "bg-blue-50" : ""
                          }`}
                          onClick={() => handleSelect(mail)}
                        >
                          {/* Unread dot */}
                          <div className="mt-2 w-2 h-2 shrink-0">
                            {!mail.isRead && view === "inbox" && (
                              <div className="w-2 h-2 rounded-full bg-blue-500" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-sm truncate ${!mail.isRead && view === "inbox" ? "font-bold text-gray-900" : "font-medium text-gray-700"}`}>
                                {view === "sent"
                                  ? `→ ${mail.toAddress}`
                                  : `${mail.fromUsername}@hmail.com`}
                              </span>
                              <span className="text-xs text-gray-400 shrink-0">{timeAgo(mail.sentAt)}</span>
                            </div>
                            <p className={`text-sm truncate ${!mail.isRead && view === "inbox" ? "font-semibold text-gray-800" : "text-gray-600"}`}>
                              {mail.subject}
                            </p>
                            <p className="text-xs text-gray-400 truncate mt-0.5">
                              {mail.content.substring(0, 100)}
                            </p>
                          </div>

                          {mail.isStarred && (
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 shrink-0 mt-1" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

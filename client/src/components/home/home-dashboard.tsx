import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AppWindow,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  CloudSun,
  Compass,
  Edit3,
  ExternalLink,
  Gamepad2,
  GripVertical,
  Inbox,
  Mail,
  MapPin,
  MessageCircle,
  Newspaper,
  Plus,
  RefreshCw,
  Radio,
  Settings2,
  Sun,
  Thermometer,
  Trash2,
  Users,
  Youtube,
  X,
} from "lucide-react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { getRecentAppIds, recordAppUse } from "@/lib/app-usage";

type AppDefinition = {
  id: string;
  name: string;
  description: string;
  href: string;
  icon?: LucideIcon;
  iconUrl?: string | null;
  color: string;
};

type InstalledApp = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  version: number;
  updatedAt: string;
};

type ActivityItem = {
  id: number;
  username: string;
  type: string;
  content: string | null;
  targetName?: string | null;
  createdAt: string;
};

type MailItem = {
  id: number;
  fromUsername: string;
  subject: string;
  content: string;
  isRead: boolean;
  sentAt: string;
};

type NewsArticle = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
};

type WeatherData = {
  location: string;
  current: {
    temp: number;
    label: string;
    emoji: string;
  };
};

const APP_CATALOG: AppDefinition[] = [
  { id: "riiverse", name: "Riiverse", description: "Communauté sociale", href: "/riiverse", icon: Users, color: "bg-rose-500" },
  { id: "home-mail", name: "Home Mail", description: "Messages personnels", href: "/home-mail", icon: Mail, color: "bg-blue-500" },
  { id: "home-news", name: "Home News", description: "Actualités", href: "/home-news", icon: Newspaper, color: "bg-emerald-500" },
  { id: "home-weather", name: "Home Weather", description: "Météo locale", href: "/home-weather", icon: CloudSun, color: "bg-amber-500" },
  { id: "home-gpt", name: "Home-GPT", description: "Assistant IA", href: "/home-gpt", icon: Compass, color: "bg-orange-500" },
  { id: "home-chat-x", name: "Home Chat X", description: "Discussions", href: "/home-chat-x", icon: MessageCircle, color: "bg-cyan-500" },
  { id: "tvii", name: "TVii+", description: "Programmes TV", href: "/tvii", icon: Sun, color: "bg-violet-500" },
  { id: "wiiu", name: "Wii U Apps", description: "Applications Wii U", href: "/wiiu", icon: Settings2, color: "bg-sky-500" },
  { id: "3ds", name: "3DS Apps", description: "Applications 3DS", href: "/3ds", icon: GripVertical, color: "bg-teal-500" },
  { id: "option-plus", name: "Option+", description: "Centre de contrôle", href: "/option-plus", icon: Settings2, color: "bg-slate-500" },
  { id: "home-backup", name: "Home Backup", description: "Sauvegarde", href: "/home-backup", icon: Check, color: "bg-indigo-500" },
  { id: "home-sensor", name: "Home Sensor", description: "Capteurs", href: "/home-sensor", icon: Thermometer, color: "bg-teal-500" },
  { id: "home-tester", name: "Home Tester", description: "Tests système", href: "/home-tester", icon: RefreshCw, color: "bg-pink-500" },
  { id: "radio-u", name: "Radio U", description: "Radio musicale", href: "/radio-u", icon: Radio, color: "bg-red-600" },
  { id: "3d-radio-s", name: "3D Radio S", description: "Radio 3D", href: "/3d-radio-s", icon: Radio, color: "bg-red-500" },
  { id: "mii-moto", name: "Mii Moto", description: "Jeu de course", href: "/mii-moto", icon: Gamepad2, color: "bg-yellow-600" },
  { id: "degats-zone", name: "Dégâts de zone", description: "Jeu d'action", href: "/degats-zone", icon: Activity, color: "bg-rose-700" },
  { id: "ur-trophy", name: "Ur Trophy", description: "Défis et trophées", href: "/ur-trophy", icon: CalendarDays, color: "bg-yellow-600" },
  { id: "give-mii-real-youtube", name: "Give Mii The Real YouTube", description: "Vidéos", href: "/give-mii-real-youtube", icon: Youtube, color: "bg-red-600" },
];

const DEFAULT_SHORTCUTS = ["riiverse", "home-mail", "home-news", "home-weather"];

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: "include" });
  if (!response.ok) throw new Error("Impossible de charger les données");
  return response.json();
}

function relativeTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "récemment";
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  if (minutes < 1440) return `il y a ${Math.floor(minutes / 60)} h`;
  return `il y a ${Math.floor(minutes / 1440)} j`;
}

function appLink(app: AppDefinition, onOpen: () => void, className = "") {
  const Icon = app.icon;
  return (
    <Link href={app.href} onClick={onOpen} className={`group block ${className}`}>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${app.color} text-white shadow-sm`}>
          {app.iconUrl ? <img src={app.iconUrl} alt="" className="h-full w-full rounded-xl object-cover" /> : Icon ? <Icon className="h-5 w-5" /> : <AppWindow className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-foreground">{app.name}</p>
          <p className="truncate text-xs text-muted-foreground">{app.description}</p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  );
}

export function HomeDashboard() {
  const { user } = useAuth();
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [shortcutIds, setShortcutIds] = useState<string[]>(DEFAULT_SHORTCUTS);
  const [isEditingShortcuts, setIsEditingShortcuts] = useState(false);
  const [newShortcut, setNewShortcut] = useState("");

  useEffect(() => {
    setRecentIds(getRecentAppIds());
    try {
      const saved = JSON.parse(localStorage.getItem("home-shortcuts") || "[]");
      if (Array.isArray(saved)) {
         const valid = saved.filter((id): id is string => typeof id === "string" && (APP_CATALOG.some((app) => app.id === id) || id.startsWith("installed:")));
        if (valid.length > 0) setShortcutIds(valid);
      }
    } catch {
      // Use defaults when local storage is unavailable or malformed.
    }
  }, []);

  const activitiesQuery = useQuery<ActivityItem[]>({
    queryKey: ["/api/activities"],
    queryFn: () => fetchJson("/api/activities"),
    staleTime: 30_000,
  });
  const messagesQuery = useQuery<MailItem[]>({
    queryKey: ["/api/mail/inbox"],
    queryFn: () => fetchJson("/api/mail/inbox"),
    enabled: !!user,
    staleTime: 30_000,
  });
  const unreadQuery = useQuery<{ count: number }>({
    queryKey: ["/api/mail/unread"],
    queryFn: () => fetchJson("/api/mail/unread"),
    enabled: !!user,
    staleTime: 30_000,
  });
  const newsQuery = useQuery<NewsArticle[]>({
    queryKey: ["/api/news", "all"],
    queryFn: () => fetchJson("/api/news?category=all"),
    staleTime: 5 * 60_000,
    retry: 1,
  });
  const weatherQuery = useQuery<WeatherData>({
    queryKey: ["/api/weather", "Paris"],
    queryFn: () => fetchJson("/api/weather?city=Paris"),
    staleTime: 15 * 60_000,
    retry: 1,
  });
  const installedAppsQuery = useQuery<InstalledApp[]>({
    queryKey: ["/api/apps"],
    queryFn: () => fetchJson("/api/apps"),
    staleTime: 30_000,
  });

  const installedApps = useMemo(
    () => (installedAppsQuery.data || []).map((app): AppDefinition => ({
      id: `installed:${app.slug}`,
      name: app.name,
      description: app.description || "Application installée par l'administration",
      href: `/apps/${app.slug}`,
      iconUrl: app.iconUrl,
      color: "bg-primary",
    })),
    [installedAppsQuery.data],
  );
  const allApps = useMemo(() => [...APP_CATALOG, ...installedApps], [installedApps]);
  const recentApps = useMemo(
    () => recentIds.map((id) => allApps.find((app) => app.id === id)).filter((app): app is AppDefinition => !!app),
    [allApps, recentIds],
  );
  const shortcuts = useMemo(
    () => shortcutIds.map((id) => allApps.find((app) => app.id === id)).filter((app): app is AppDefinition => !!app),
    [allApps, shortcutIds],
  );
  const latestMessages = (messagesQuery.data || []).slice(0, 3);
  const latestActivities = (activitiesQuery.data || []).slice(0, 4);
  const latestNews = (newsQuery.data || []).slice(0, 3);
  const unreadCount = unreadQuery.data?.count ?? 0;

  const openApp = (id: string) => setRecentIds(recordAppUse(id));
  const saveShortcuts = (ids: string[]) => {
    setShortcutIds(ids);
    try { localStorage.setItem("home-shortcuts", JSON.stringify(ids)); } catch {}
  };
  const addShortcut = () => {
    if (!newShortcut || shortcutIds.includes(newShortcut)) return;
    saveShortcuts([...shortcutIds, newShortcut]);
    setNewShortcut("");
  };
  const moveShortcut = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= shortcutIds.length) return;
    const next = [...shortcutIds];
    [next[index], next[target]] = [next[target], next[index]];
    saveShortcuts(next);
  };

  const greeting = user ? `Bonjour ${user.username}` : "Bienvenue dans votre espace";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavigationBar />
      <main className="container mx-auto max-w-7xl space-y-6 px-4 py-8">
        <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-secondary/10 p-6 shadow-sm md:p-8">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">
                <Activity className="mr-1.5 h-3.5 w-3.5" /> Votre tableau de bord
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{greeting}</h1>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Retrouvez vos services préférés, vos messages et les dernières nouveautés au même endroit.
              </p>
            </div>
            <Link href="/riiverse" onClick={() => openApp("riiverse")}>
              <Button className="gap-2">
                Ouvrir Riiverse <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <Card className="border-border/80">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2"><RefreshCw className="h-5 w-5 text-primary" /> Applications récemment utilisées</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Vos accès les plus récents, conservés sur cet appareil.</p>
              </div>
              <Link href="/option-plus"><Button variant="ghost" size="sm">Toutes les apps <ChevronRight className="ml-1 h-4 w-4" /></Button></Link>
            </CardHeader>
            <CardContent>
              {recentApps.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {recentApps.map((app) => appLink(app, () => openApp(app.id), "min-w-0"))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border px-5 py-8 text-center">
                  <Compass className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
                  <p className="font-medium">Votre historique est encore vide</p>
                  <p className="mt-1 text-sm text-muted-foreground">Ouvrez une application pour la retrouver ici.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" /> Notifications</CardTitle>
              {user && unreadCount > 0 && <Badge variant="destructive">{unreadCount}</Badge>}
            </CardHeader>
            <CardContent className="space-y-3">
              {!user ? (
                <div className="rounded-xl bg-muted/60 p-4">
                  <p className="font-medium">Connectez-vous pour voir vos notifications.</p>
                  <Link href="/auth"><Button variant="link" className="h-auto px-0 pt-2">Se connecter <ArrowRight className="ml-1 h-3.5 w-3.5" /></Button></Link>
                </div>
              ) : unreadCount > 0 ? (
                <Link href="/home-mail" onClick={() => openApp("home-mail")} className="block rounded-xl border border-primary/20 bg-primary/5 p-4 transition hover:bg-primary/10">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary p-2 text-primary-foreground"><Inbox className="h-4 w-4" /></div>
                    <div><p className="font-semibold">{unreadCount} message{unreadCount > 1 ? "s" : ""} non lu{unreadCount > 1 ? "s" : ""}</p><p className="mt-1 text-sm text-muted-foreground">Consultez votre boîte Home Mail.</p></div>
                  </div>
                </Link>
              ) : (
                <div className="rounded-xl bg-muted/60 p-4">
                  <div className="flex items-center gap-2 font-medium"><Check className="h-4 w-4 text-emerald-500" /> Tout est à jour</div>
                  <p className="mt-1 text-sm text-muted-foreground">Vous n’avez aucune notification en attente.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5 text-primary" /> Derniers messages</CardTitle>
              {user && <Link href="/home-mail" onClick={() => openApp("home-mail")}><Button variant="outline" size="sm">Ouvrir Home Mail</Button></Link>}
            </CardHeader>
            <CardContent>
              {!user ? (
                <p className="rounded-xl bg-muted/60 p-5 text-sm text-muted-foreground">Connectez-vous pour retrouver vos messages personnels.</p>
              ) : messagesQuery.isLoading ? (
                <div className="space-y-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>
              ) : latestMessages.length > 0 ? (
                <div className="divide-y divide-border">
                  {latestMessages.map((message) => (
                    <Link key={message.id} href="/home-mail" onClick={() => openApp("home-mail")} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <AvatarWithInitials name={message.fromUsername} className="h-9 w-9" fallbackClassName="bg-primary/10 text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3"><p className={`truncate ${message.isRead ? "font-medium" : "font-bold"}`}>{message.subject}</p><span className="shrink-0 text-xs text-muted-foreground">{relativeTime(message.sentAt)}</span></div>
                        <p className="truncate text-sm text-muted-foreground">De {message.fromUsername} · {message.content}</p>
                      </div>
                      {!message.isRead && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-sm text-muted-foreground"><Mail className="mx-auto mb-2 h-7 w-7 opacity-50" />Aucun message récent.</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><CloudSun className="h-5 w-5 text-primary" /> Météo</CardTitle></CardHeader>
            <CardContent>
              {weatherQuery.isLoading ? <Skeleton className="h-28 w-full" /> : weatherQuery.data ? (
                <Link href="/home-weather" onClick={() => openApp("home-weather")} className="block rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 p-5 text-white transition hover:shadow-lg">
                  <div className="flex items-start justify-between"><div><p className="flex items-center gap-1 text-sm text-white/80"><MapPin className="h-3.5 w-3.5" />{weatherQuery.data.location}</p><p className="mt-3 text-4xl font-bold">{weatherQuery.data.current.temp}°</p><p className="mt-1 text-sm text-white/85">{weatherQuery.data.current.label}</p></div><span className="text-4xl">{weatherQuery.data.current.emoji}</span></div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-3 text-xs text-white/80"><span>Prévisions sur 7 jours</span><ChevronRight className="h-4 w-4" /></div>
                </Link>
              ) : <p className="text-sm text-muted-foreground">Météo temporairement indisponible.</p>}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-primary" /> Activité Riiverse</CardTitle>
              <Link href="/riiverse" onClick={() => openApp("riiverse")}><Button variant="ghost" size="sm">Voir tout <ChevronRight className="ml-1 h-4 w-4" /></Button></Link>
            </CardHeader>
            <CardContent>
              {activitiesQuery.isLoading ? <div className="space-y-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div> : latestActivities.length > 0 ? (
                <div className="space-y-4">
                  {latestActivities.map((activity) => (
                    <div key={activity.id} className="flex gap-3">
                      <AvatarWithInitials name={activity.username} className="h-8 w-8" fallbackClassName="bg-secondary/20 text-secondary-foreground" />
                      <div className="min-w-0"><p className="text-sm"><span className="font-semibold">{activity.username}</span>{" "}{activity.type === "post" ? "a publié dans" : activity.type === "watch" ? "regarde" : "a reçu un avertissement dans"}{" "}<span className="font-medium text-primary">{activity.targetName || "Riiverse"}</span></p><p className="mt-0.5 truncate text-xs text-muted-foreground">{activity.content || "Nouvelle activité"} · {relativeTime(activity.createdAt)}</p></div>
                    </div>
                  ))}
                </div>
              ) : <p className="py-5 text-center text-sm text-muted-foreground">Aucune activité récente.</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><Newspaper className="h-5 w-5 text-primary" /> Actualités</CardTitle>
              <Link href="/home-news" onClick={() => openApp("home-news")}><Button variant="ghost" size="sm">Home News <ChevronRight className="ml-1 h-4 w-4" /></Button></Link>
            </CardHeader>
            <CardContent>
              {newsQuery.isLoading ? <div className="space-y-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div> : latestNews.length > 0 ? (
                <div className="space-y-3">
                  {latestNews.map((article) => (
                    <div key={article.id} className="group rounded-xl border border-border p-3 transition hover:border-primary/40">
                      {article.url ? <a href={article.url} target="_blank" rel="noreferrer" className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-semibold">{article.title}</p><p className="mt-1 text-xs text-muted-foreground">{article.source} · {relativeTime(article.publishedAt)}</p></div><ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" /></a> : <Link href="/home-news" onClick={() => openApp("home-news")} className="block"><p className="line-clamp-2 text-sm font-semibold">{article.title}</p><p className="mt-1 text-xs text-muted-foreground">{article.source} · {relativeTime(article.publishedAt)}</p></Link>}
                    </div>
                  ))}
                </div>
              ) : <p className="py-5 text-center text-sm text-muted-foreground">Actualités indisponibles pour le moment.</p>}
            </CardContent>
          </Card>
        </section>

        {installedApps.length > 0 && (
          <section>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><AppWindow className="h-5 w-5 text-primary" />Applications installées</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Applications ajoutées et maintenues par l'administration.</p>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {installedApps.map((app) => appLink(app, () => openApp(app.id), "min-w-0"))}
              </CardContent>
            </Card>
          </section>
        )}

        <section>
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div><CardTitle className="flex items-center gap-2"><Plus className="h-5 w-5 text-primary" /> Mes raccourcis</CardTitle><p className="mt-1 text-sm text-muted-foreground">Organisez les applications que vous utilisez le plus.</p></div>
              <Button variant={isEditingShortcuts ? "default" : "outline"} size="sm" onClick={() => setIsEditingShortcuts((value) => !value)} className="gap-2"><Edit3 className="h-4 w-4" />{isEditingShortcuts ? "Terminer" : "Personnaliser"}</Button>
            </CardHeader>
            <CardContent>
              {isEditingShortcuts && (
                <div className="mb-4 flex flex-col gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3 sm:flex-row">
                  <Select value={newShortcut} onValueChange={setNewShortcut}>
                    <SelectTrigger className="sm:max-w-xs"><SelectValue placeholder="Ajouter une application" /></SelectTrigger>
                    <SelectContent>{allApps.filter((app) => !shortcutIds.includes(app.id)).map((app) => <SelectItem key={app.id} value={app.id}>{app.name}</SelectItem>)}</SelectContent>
                  </Select>
                  <Button onClick={addShortcut} disabled={!newShortcut} className="gap-2"><Plus className="h-4 w-4" />Ajouter</Button>
                </div>
              )}
              {shortcuts.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {shortcuts.map((app, index) => {
                    const Icon = app.icon;
                    return (
                      <div key={app.id} className="relative">
                        <Link href={app.href} onClick={() => openApp(app.id)} className="group block">
                          <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${app.color} text-white`}>{app.iconUrl ? <img src={app.iconUrl} alt="" className="h-full w-full rounded-xl object-cover" /> : Icon ? <Icon className="h-5 w-5" /> : <AppWindow className="h-5 w-5" />}</div>
                            <span className="min-w-0 flex-1 truncate font-semibold">{app.name}</span><ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                          </div>
                        </Link>
                        {isEditingShortcuts && <div className="absolute -right-1 -top-2 flex gap-1 rounded-full bg-background shadow-sm"><Button variant="outline" size="icon" className="h-6 w-6 rounded-full" onClick={() => moveShortcut(index, -1)} disabled={index === 0} aria-label="Déplacer vers la gauche"><ArrowUp className="h-3 w-3" /></Button><Button variant="outline" size="icon" className="h-6 w-6 rounded-full" onClick={() => moveShortcut(index, 1)} disabled={index === shortcuts.length - 1} aria-label="Déplacer vers la droite"><ArrowDown className="h-3 w-3" /></Button><Button variant="destructive" size="icon" className="h-6 w-6 rounded-full" onClick={() => saveShortcuts(shortcutIds.filter((id) => id !== app.id))} aria-label={`Retirer ${app.name}`}><Trash2 className="h-3 w-3" /></Button></div>}
                      </div>
                    );
                  })}
                </div>
              ) : <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Ajoutez une application pour créer votre premier raccourci.</div>}
            </CardContent>
          </Card>
        </section>
      </main>
      <Footer />
    </div>
  );
}
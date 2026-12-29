import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  AppWindow,
  Ban,
  CheckCircle2,
  ChevronRight,
  Download,
  MessagesSquare,
  FolderOpen,
  History,
  LayoutDashboard,
  MessageSquare,
  Palette,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
  Video,
} from "lucide-react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { CommunityCreateDialog } from "@/components/riiverse/community-create-dialog";
import { AdminAppsManager } from "@/components/admin/admin-apps-manager";
import { AdminDownloadManager } from "@/components/admin/admin-download-manager";
import { AdminTrailersManager } from "@/components/admin/admin-trailers-manager";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AvatarWithInitials } from "@/components/ui/avatar-with-initials";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: string;
  warningCount: number;
  isBanned: boolean;
  createdAt: string;
}

interface AdminCommunity {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  createdAt: string;
}

interface AdminWarning {
  id: number;
  userId: number;
  username: string;
  reason: string;
  warningNumber: number;
  postId: number | null;
  commentId: number | null;
  createdAt: string;
}

interface AdminAction {
  id: number;
  actorUserId: number;
  actorUsername: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  details: string | null;
  createdAt: string;
}

interface DashboardData {
  stats: {
    users: number;
    posts: number;
    comments: number;
    communities: number;
    warnings: number;
  };
  users: AdminUser[];
  communities: AdminCommunity[];
  warnings: AdminWarning[];
  actions: AdminAction[];
}

const emptyDashboard: DashboardData = {
  stats: { users: 0, posts: 0, comments: 0, communities: 0, warnings: 0 },
  users: [],
  communities: [],
  warnings: [],
  actions: [],
};

const actionLabels: Record<string, string> = {
  "theme.change": "Changement de thème",
  "user.ban": "Bannissement d'utilisateur",
  "user.unban": "Réactivation d'utilisateur",
  "user.warn": "Avertissement manuel",
  "community.create": "Création de communauté",
  "community.update": "Modification de communauté",
  "community.delete": "Suppression de communauté",
  "app.install": "Installation d'application",
  "app.update": "Mise à jour d'application",
  "app.edit": "Modification d'application",
  "app.delete": "Suppression d'application",
  "download.publish": "Publication d'un téléchargement",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof Users;
  tone: string;
}) {
  return (
    <Card className="border-border/70">
      <CardContent className="p-5 flex items-center gap-4">
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center", tone)}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value.toLocaleString("fr-FR")}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [communityDialogOpen, setCommunityDialogOpen] = useState(false);
  const [editingCommunity, setEditingCommunity] = useState<AdminCommunity | null>(null);
  const [communityToDelete, setCommunityToDelete] = useState<AdminCommunity | null>(null);
  const [warningUserId, setWarningUserId] = useState("");
  const [warningReason, setWarningReason] = useState("");

  const dashboardQuery = useQuery<DashboardData>({
    queryKey: ["/api/admin/dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/admin/dashboard", { credentials: "include" });
      if (!response.ok) throw new Error("Impossible de charger le tableau de bord");
      return response.json();
    },
    enabled: !!user && user.role === "admin",
  });

  const banMutation = useMutation({
    mutationFn: async ({ id, isBanned }: { id: number; isBanned: boolean }) => {
      const response = await fetch(`/api/admin/users/${id}/ban`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isBanned }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Modification impossible");
      return body;
    },
    onSuccess: ({ isBanned }: { isBanned: boolean }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({
        title: isBanned ? "Utilisateur banni" : "Utilisateur réactivé",
        description: isBanned
          ? "Le compte ne peut plus utiliser le site."
          : "Le compte peut de nouveau utiliser le site.",
      });
    },
    onError: (error: Error) => {
      toast({ title: "Action impossible", description: error.message, variant: "destructive" });
    },
  });

  const warningMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/admin/users/${warningUserId}/warn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason: warningReason }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Envoi de l'avertissement impossible");
      return body as { username: string; warningNumber: number };
    },
    onSuccess: ({ username, warningNumber }: { username: string; warningNumber: number }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      setWarningReason("");
      toast({
        title: "Avertissement envoyé",
        description: `${username} a reçu un message Home Mail. Avertissement n°${warningNumber}.`,
      });
    },
    onError: (error: Error) => {
      toast({ title: "Envoi impossible", description: error.message, variant: "destructive" });
    },
  });

  const deleteCommunityMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/communities/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Suppression impossible");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
      toast({ title: "Communauté supprimée", description: "La communauté a été retirée de Riiverse." });
      setCommunityToDelete(null);
    },
    onError: (error: Error) => {
      toast({ title: "Suppression impossible", description: error.message, variant: "destructive" });
    },
  });

  const data = dashboardQuery.data ?? emptyDashboard;
  const recentUsers = useMemo(() => data.users.slice(0, 5), [data.users]);
  const recentWarnings = useMemo(() => data.warnings.slice(0, 5), [data.warnings]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <RefreshCw className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="bg-background min-h-screen">
        <NavigationBar />
        <main className="container mx-auto py-20 px-4 flex flex-col items-center gap-6 text-center">
          <ShieldAlert className="w-16 h-16 text-destructive" />
          <h1 className="text-3xl font-bold text-foreground">Accès refusé</h1>
          <p className="text-muted-foreground">Cette page est réservée aux administrateurs.</p>
          <Button onClick={() => navigate("/")}>Retour à l'accueil</Button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <NavigationBar />

      <main className="container mx-auto max-w-7xl py-8 px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
              <LayoutDashboard className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold text-foreground">Tableau de bord</h1>
                <Badge variant="secondary">Admin</Badge>
              </div>
              <p className="text-muted-foreground mt-1">
                Gérez l'écosystème home depuis un seul endroit.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => dashboardQuery.refetch()}
            disabled={dashboardQuery.isFetching}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", dashboardQuery.isFetching && "animate-spin")} />
            Actualiser
          </Button>
        </div>

        {dashboardQuery.isError && (
          <Card className="mb-6 border-destructive/40 bg-destructive/5">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <p className="text-sm text-destructive">Les données du dashboard n'ont pas pu être chargées.</p>
              <Button variant="outline" size="sm" onClick={() => dashboardQuery.refetch()}>Réessayer</Button>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard label="Utilisateurs" value={data.stats.users} icon={Users} tone="bg-blue-100 text-blue-700" />
          <StatCard label="Publications" value={data.stats.posts} icon={MessageSquare} tone="bg-red-100 text-red-700" />
          <StatCard label="Commentaires" value={data.stats.comments} icon={MessagesSquare} tone="bg-purple-100 text-purple-700" />
          <StatCard label="Communautés" value={data.stats.communities} icon={FolderOpen} tone="bg-green-100 text-green-700" />
          <StatCard label="Avertissements" value={data.stats.warnings} icon={AlertTriangle} tone="bg-amber-100 text-amber-700" />
        </div>

        <Tabs defaultValue="overview" className="space-y-5">
          <TabsList className="grid w-full grid-cols-2 gap-1 h-auto sm:grid-cols-3 lg:grid-cols-4">
            <TabsTrigger value="overview" className="gap-2"><LayoutDashboard className="w-4 h-4" />Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="users" className="gap-2"><Users className="w-4 h-4" />Utilisateurs</TabsTrigger>
            <TabsTrigger value="communities" className="gap-2"><FolderOpen className="w-4 h-4" />Communautés</TabsTrigger>
            <TabsTrigger value="apps" className="gap-2"><AppWindow className="w-4 h-4" />Applications</TabsTrigger>
            <TabsTrigger value="downloads" className="gap-2"><Download className="w-4 h-4" />Team Fr Compilator</TabsTrigger>
            <TabsTrigger value="trailers" className="gap-2"><Video className="w-4 h-4" />Trailers</TabsTrigger>
            <TabsTrigger value="warnings" className="gap-2"><AlertTriangle className="w-4 h-4" />Modération</TabsTrigger>
            <TabsTrigger value="history" className="gap-2"><History className="w-4 h-4" />Historique</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <Card>
                <CardHeader className="flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Derniers utilisateurs</CardTitle>
                    <CardDescription>Les comptes les plus récents</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => document.querySelector<HTMLElement>('[data-state="inactive"][value="users"]')?.click()}>
                    Voir tout <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="pt-0">
                  {recentUsers.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-5">Aucun utilisateur.</p>
                  ) : (
                    <div className="space-y-3">
                      {recentUsers.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <AvatarWithInitials name={item.username} className="w-9 h-9" fallbackClassName="bg-secondary text-white" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm text-foreground truncate">{item.username}</p>
                            <p className="text-xs text-muted-foreground truncate">{item.email}</p>
                          </div>
                          {item.isBanned ? <Badge variant="destructive">Banni</Badge> : <Badge variant="outline">Actif</Badge>}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Modération récente</CardTitle>
                  <CardDescription>Les derniers avertissements ModBot</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  {recentWarnings.length === 0 ? (
                    <div className="flex items-center gap-3 py-5 text-sm text-muted-foreground">
                      <ShieldCheck className="w-5 h-5 text-green-600" />Aucun avertissement récent.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentWarnings.map((warning) => (
                        <div key={warning.id} className="flex items-start gap-3">
                          <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm text-foreground">
                              <strong>{warning.username}</strong> — avertissement #{warning.warningNumber}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{warning.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="mt-5">
              <CardHeader>
                <CardTitle className="text-lg">Accès rapides</CardTitle>
                <CardDescription>Les outils de gestion de la plateforme</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link href="/admin/theme" className="flex items-center gap-3 rounded-xl border p-4 hover:border-primary hover:bg-primary/5 transition-colors">
                  <Palette className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium">Gérer les thèmes</span>
                  <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                </Link>
                <Link href="/riiverse" className="flex items-center gap-3 rounded-xl border p-4 hover:border-primary hover:bg-primary/5 transition-colors">
                  <FolderOpen className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium">Ouvrir Riiverse</span>
                  <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                </Link>
                <Link href="/settings" className="flex items-center gap-3 rounded-xl border p-4 hover:border-primary hover:bg-primary/5 transition-colors">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium">Paramètres du compte</span>
                  <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Gestion des utilisateurs</CardTitle>
                <CardDescription>{data.users.length} comptes affichés, triés du plus récent au plus ancien.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Avertissements</TableHead>
                      <TableHead>Inscription</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.users.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <AvatarWithInitials name={item.username} className="w-8 h-8" fallbackClassName="bg-secondary text-white" />
                            <div className="min-w-0">
                              <p className="font-medium text-foreground">{item.username}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[180px]">{item.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {item.role === "admin" ? <Badge variant="secondary">Admin</Badge> : <span className="text-sm text-muted-foreground">Utilisateur</span>}
                        </TableCell>
                        <TableCell><span className={cn("text-sm font-medium", item.warningCount > 0 && "text-amber-600")}>{item.warningCount}</span></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(item.createdAt)}</TableCell>
                        <TableCell>{item.isBanned ? <Badge variant="destructive">Banni</Badge> : <Badge variant="outline">Actif</Badge>}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={item.isBanned ? "outline" : "destructive"}
                            disabled={item.role === "admin" || banMutation.isPending}
                            onClick={() => banMutation.mutate({ id: item.id, isBanned: !item.isBanned })}
                            className="gap-1"
                          >
                            {item.isBanned ? <><UserCheck className="w-3.5 h-3.5" />Réactiver</> : <><Ban className="w-3.5 h-3.5" />Bannir</>}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {data.users.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">Aucun utilisateur trouvé.</p>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="communities">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle>Communautés Riiverse</CardTitle>
                  <CardDescription>Créez et gérez les espaces de la communauté.</CardDescription>
                </div>
                <Button
                  onClick={() => {
                    setEditingCommunity(null);
                    setCommunityDialogOpen(true);
                  }}
                  className="gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Nouvelle
                </Button>
              </CardHeader>
              <CardContent>
                {data.communities.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    <FolderOpen className="w-10 h-10 mx-auto mb-3 opacity-50" />
                    Aucune communauté pour l'instant.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.communities.map((community) => (
                      <div key={community.id} className="rounded-xl border p-4 flex items-center gap-3">
                        {community.imageUrl ? (
                          <img src={community.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">
                            {community.name[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">{community.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{community.description || "Aucune description"}</p>
                          <p className="text-[11px] text-muted-foreground mt-1">{formatDate(community.createdAt)}</p>
                        </div>
                        <div className="ml-auto flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title={`Modifier ${community.name}`}
                            onClick={() => {
                              setEditingCommunity(community);
                              setCommunityDialogOpen(true);
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            title={`Supprimer ${community.name}`}
                            onClick={() => setCommunityToDelete(community)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="apps">
            <Card className="mb-5 border-primary/20 bg-primary/5">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Cette section gère les applications web intégrées. L’installateur Windows Team Fr Compilator se gère à part.
                </p>
                <Button
                  variant="outline"
                  className="shrink-0 gap-2"
                  onClick={() => document.querySelector<HTMLElement>('[data-state="inactive"][value="downloads"]')?.click()}
                >
                  <Download className="h-4 w-4" />Gérer Team Fr Compilator
                </Button>
              </CardContent>
            </Card>
            <AdminAppsManager />
          </TabsContent>

          <TabsContent value="downloads">
            <AdminDownloadManager />
          </TabsContent>

          <TabsContent value="trailers">
            <AdminTrailersManager />
          </TabsContent>

          <TabsContent value="warnings">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Envoyer un avertissement</CardTitle>
                  <CardDescription>
                    L’utilisateur recevra un message privé dans Home Mail. L’avertissement est ajouté à son compteur, sans bannissement immédiat.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      warningMutation.mutate();
                    }}
                  >
                    <div className="grid gap-2">
                      <label htmlFor="warning-user" className="text-sm font-medium">Utilisateur concerné</label>
                      <select
                        id="warning-user"
                        value={warningUserId}
                        onChange={(event) => setWarningUserId(event.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        required
                      >
                        <option value="">Choisir un utilisateur</option>
                        {data.users.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.username} — {item.warningCount} avertissement{item.warningCount === 1 ? "" : "s"}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="warning-reason" className="text-sm font-medium">Motif</label>
                      <textarea
                        id="warning-reason"
                        value={warningReason}
                        onChange={(event) => setWarningReason(event.target.value)}
                        className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        placeholder="Explique pourquoi cet avertissement est envoyé."
                        minLength={3}
                        maxLength={1000}
                        required
                      />
                      <p className="text-xs text-muted-foreground">De 3 à 1 000 caractères. L’envoi crée aussi une entrée dans l’historique admin.</p>
                    </div>
                    <div>
                      <Button
                        type="submit"
                        disabled={!warningUserId || warningReason.trim().length < 3 || warningMutation.isPending}
                      >
                        <ShieldAlert className="mr-2 h-4 w-4" />
                        {warningMutation.isPending ? "Envoi…" : "Envoyer l’avertissement"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Journal de modération</CardTitle>
                  <CardDescription>Les 25 derniers avertissements, automatiques et manuels.</CardDescription>
                </CardHeader>
                <CardContent>
                {data.warnings.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    <ShieldCheck className="w-10 h-10 mx-auto mb-3 text-green-600 opacity-70" />
                    Aucun avertissement enregistré.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Utilisateur</TableHead>
                        <TableHead>Niveau</TableHead>
                        <TableHead>Motif</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.warnings.map((warning) => (
                        <TableRow key={warning.id}>
                          <TableCell className="font-medium">{warning.username}</TableCell>
                          <TableCell><Badge variant={warning.warningNumber >= 20 ? "destructive" : "outline"}>#{warning.warningNumber}</Badge></TableCell>
                          <TableCell className="max-w-[320px] truncate">{warning.reason}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{warning.postId ? `Publication #${warning.postId}` : warning.commentId ? `Commentaire #${warning.commentId}` : warning.reason.startsWith("Avertissement pour ") ? "ModBot" : "Administrateur"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{formatDate(warning.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Historique des actions administrateur</CardTitle>
                <CardDescription>
                  Les actions sensibles sont conservées avec leur auteur et leur date.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.actions.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    <History className="w-10 h-10 mx-auto mb-3 opacity-50" />
                    Aucune action administrateur enregistrée.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Administrateur</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Cible</TableHead>
                        <TableHead>Détails</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.actions.map((action) => {
                        let details = "";
                        try {
                          const parsed = action.details ? JSON.parse(action.details) : null;
                          details = parsed?.name || parsed?.username || parsed?.theme || "";
                        } catch {
                          details = action.details || "";
                        }
                        return (
                          <TableRow key={action.id}>
                            <TableCell className="font-medium">
                              {action.actorUsername || "Administrateur supprimé"}
                            </TableCell>
                            <TableCell>
                              <Badge variant={action.action.endsWith(".delete") || action.action === "user.ban" ? "destructive" : "outline"}>
                                {actionLabels[action.action] || action.action}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {action.targetType}{action.targetId ? ` #${action.targetId}` : ""}
                            </TableCell>
                            <TableCell className="max-w-[220px] truncate text-sm">{details || "—"}</TableCell>
                            <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                              {formatDate(action.createdAt)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <CommunityCreateDialog
        open={communityDialogOpen}
        community={editingCommunity}
        onClose={() => {
          setCommunityDialogOpen(false);
          setEditingCommunity(null);
        }}
        onSaved={() => {
          setCommunityDialogOpen(false);
          setEditingCommunity(null);
        }}
      />

      <AlertDialog
        open={!!communityToDelete}
        onOpenChange={(open) => !open && setCommunityToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette communauté ?</AlertDialogTitle>
            <AlertDialogDescription>
              La communauté <strong>{communityToDelete?.name}</strong> sera retirée de Riiverse.
              Cette action est définitive. Les publications existantes ne seront pas supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteCommunityMutation.isPending}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteCommunityMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (communityToDelete) deleteCommunityMutation.mutate(communityToDelete.id);
              }}
            >
              {deleteCommunityMutation.isPending ? "Suppression…" : "Supprimer définitivement"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
}
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getTrailerPlatformGroup, type ManagedTrailer, type TrailerPlatform, type TrailerPlatformFilter } from "@shared/trailers";

const emptyForm = {
  title: "",
  youtubeId: "",
  publisher: "Nintendo",
  platform: "Nintendo Switch",
  year: "",
  duration: "",
  tag: "Nintendo",
};
const syncPlatforms: TrailerPlatform[] = ["Nintendo", "Xbox", "PlayStation"];

export function AdminTrailersManager() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState<TrailerPlatformFilter>("all");
  const trailersQuery = useQuery<ManagedTrailer[]>({ queryKey: ["/api/tvii/trailers"] });
  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/tvii/trailers", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(form) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Ajout impossible");
      return body;
    },
    onSuccess: () => {
      setForm(emptyForm);
      queryClient.invalidateQueries({ queryKey: ["/api/tvii/trailers"] });
      toast({ title: "Trailer ajouté", description: "Il est maintenant visible dans TVii+." });
    },
    onError: (error: Error) => toast({ title: "Ajout impossible", description: error.message, variant: "destructive" }),
  });
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/tvii/trailers/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Suppression impossible");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tvii/trailers"] });
      toast({ title: "Trailer supprimé", description: "Le catalogue a été mis à jour." });
    },
    onError: (error: Error) => toast({ title: "Suppression impossible", description: error.message, variant: "destructive" }),
  });
  const refreshMutation = useMutation({
    mutationFn: async (platform: TrailerPlatform) => {
      const response = await fetch("/api/admin/tvii/trailers/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ platform }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Synchronisation impossible");
      return body;
    },
    onSuccess: (body, platform) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tvii/trailers"] });
      toast({
        title: `Flux ${platform} synchronisé`,
        description: `${body.imported} nouveau(x) trailer(s), ${body.duplicates} doublon(s) ignoré(s).`,
      });
    },
    onError: (error: Error) => toast({ title: "Synchronisation impossible", description: error.message, variant: "destructive" }),
  });
  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "platform") {
        const group = getTrailerPlatformGroup({ platform: value });
        if (group !== "Autres") next.tag = group;
      }
      return next;
    });
  };
  const filteredTrailers = (trailersQuery.data || []).filter((trailer) =>
    filter === "all" || getTrailerPlatformGroup(trailer) === filter,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trailers TVii+</CardTitle>
        <CardDescription>
          Ajoutez ou supprimez des vidéos manuellement, ou récupérez les dernières publications YouTube Nintendo, Xbox et PlayStation. Les flux peuvent aussi contenir des vidéos qui ne sont pas des trailers.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-2 sm:grid-cols-2">
          <Input placeholder="Titre" value={form.title} onChange={update("title")} />
          <Input placeholder="ID ou URL YouTube" value={form.youtubeId} onChange={update("youtubeId")} />
          <Input placeholder="Éditeur" value={form.publisher} onChange={update("publisher")} />
          <Input placeholder="Plateforme" value={form.platform} onChange={update("platform")} />
          <Input placeholder="Année" value={form.year} onChange={update("year")} />
          <Input placeholder="Durée (ex. 3:20)" value={form.duration} onChange={update("duration")} />
          <Input placeholder="Tag" value={form.tag} onChange={update("tag")} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
            <Plus className="h-4 w-4" /> {saveMutation.isPending ? "Ajout…" : "Ajouter manuellement"}
          </Button>
          {syncPlatforms.map((platform) => (
            <Button
              key={platform}
              variant="outline"
              onClick={() => refreshMutation.mutate(platform)}
              disabled={refreshMutation.isPending}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshMutation.isPending && refreshMutation.variables === platform ? "animate-spin" : ""}`} />
              {refreshMutation.isPending && refreshMutation.variables === platform
                ? `Synchronisation ${platform}…`
                : `Synchroniser ${platform}`}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">Vidéos administrées : {trailersQuery.data?.length || 0}</p>
          <select
            aria-label="Filtrer les trailers par plateforme"
            value={filter}
            onChange={(event) => setFilter(event.target.value as TrailerPlatformFilter)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="all">Toutes les plateformes</option>
            <option value="Nintendo">Nintendo</option>
            <option value="Xbox">Xbox</option>
            <option value="PlayStation">PlayStation</option>
            <option value="Autres">Autres</option>
          </select>
        </div>
        {trailersQuery.isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        ) : trailersQuery.isError ? (
          <p className="text-sm text-destructive">Impossible de charger le catalogue. Actualisez la page puis réessayez.</p>
        ) : (
          <div className="space-y-2">
            {filteredTrailers.map((trailer) => (
              <div key={trailer.id} className="flex items-center gap-3 rounded-lg border p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{trailer.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {trailer.platform} · {trailer.youtubeId} · {trailer.source === "automatic" ? "automatique" : "manuel"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => deleteMutation.mutate(trailer.id)}
                  disabled={deleteMutation.isPending}
                  aria-label={`Supprimer ${trailer.title}`}
                >
                  {deleteMutation.isPending && deleteMutation.variables === trailer.id
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Trash2 className="h-4 w-4" />}
                </Button>
              </div>
            ))}
            {trailersQuery.data?.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun trailer administré pour le moment.</p>
            )}
            {trailersQuery.data?.length && filteredTrailers.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun trailer pour cette plateforme.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
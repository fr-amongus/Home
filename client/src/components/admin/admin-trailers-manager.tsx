import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type ManagedTrailer = {
  id: string;
  youtubeId: string;
  title: string;
  publisher: string;
  platform: string;
  year: string;
  duration: string;
  tag?: string;
  source?: string;
};

const emptyForm = { title: "", youtubeId: "", publisher: "Nintendo", platform: "Nintendo Switch", year: "", duration: "", tag: "Nintendo" };

export function AdminTrailersManager() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState(emptyForm);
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
  const refreshMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/tvii/trailers/refresh", { method: "POST", credentials: "include" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Synchronisation impossible");
      return body;
    },
    onSuccess: (body) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tvii/trailers"] });
      toast({ title: "Catalogue synchronisé", description: `${body.imported} trailer(s) importé(s) depuis le flux Nintendo.` });
    },
    onError: (error: Error) => toast({ title: "Synchronisation impossible", description: error.message, variant: "destructive" }),
  });
  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trailers TVii+</CardTitle>
        <CardDescription>Ajoutez les bandes-annonces manquantes ou synchronisez le flux Nintendo.</CardDescription>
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
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2"><Plus className="h-4 w-4" /> Ajouter manuellement</Button>
          <Button variant="outline" onClick={() => refreshMutation.mutate()} disabled={refreshMutation.isPending} className="gap-2"><RefreshCw className={`h-4 w-4 ${refreshMutation.isPending ? "animate-spin" : ""}`} /> Synchroniser Nintendo</Button>
        </div>
        {trailersQuery.isLoading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : (
          <div className="space-y-2">
            {(trailersQuery.data || []).map((trailer) => (
              <div key={trailer.id} className="flex items-center gap-3 rounded-lg border p-3">
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{trailer.title}</p><p className="text-xs text-muted-foreground">{trailer.youtubeId} · {trailer.source === "automatic" ? "automatique" : "manuel"}</p></div>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={async () => { await fetch(`/api/admin/tvii/trailers/${trailer.id}`, { method: "DELETE", credentials: "include" }); queryClient.invalidateQueries({ queryKey: ["/api/tvii/trailers"] }); }}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {!trailersQuery.data?.length && <p className="text-sm text-muted-foreground">Aucun trailer administré pour le moment.</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileArchive, FileUp, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import teamFrCompilatorLogo from "../../../../attached_assets/Team_Fr_compilator_1795876996015.png";

type PublishedDownload = {
  name: string;
  version: string;
  fileName: string;
  fileSize: number;
  releaseNotes: string;
  publishedAt: string;
  downloadUrl: string;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}

export function AdminDownloadManager() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const downloadQuery = useQuery<PublishedDownload | null>({
    queryKey: ["/api/admin/downloads/current"],
    queryFn: async () => {
      const response = await fetch("/api/admin/downloads/current", { credentials: "include" });
      if (!response.ok) throw new Error("Impossible de charger la publication.");
      return response.json();
    },
  });

  useEffect(() => {
    if (!downloadQuery.data) return;
    setName(downloadQuery.data.name);
    setVersion(downloadQuery.data.version);
    setReleaseNotes(downloadQuery.data.releaseNotes);
  }, [downloadQuery.data?.name, downloadQuery.data?.version, downloadQuery.data?.releaseNotes]);

  const publishMutation = useMutation({
    mutationFn: async () => {
      const body = new FormData();
      body.append("name", name);
      body.append("version", version);
      body.append("releaseNotes", releaseNotes);
      if (file) body.append("file", file);

      const response = await fetch("/api/admin/downloads/current", {
        method: "POST",
        credentials: "include",
        body,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Publication impossible.");
      return result as PublishedDownload;
    },
    onSuccess: (published) => {
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/downloads/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/downloads/current"] });
      toast({
        title: "Publication enregistrée",
        description: `${published.name} ${published.version} est disponible sur la page Téléchargements.`,
      });
    },
    onError: (error: Error) => {
      toast({ title: "Publication impossible", description: error.message, variant: "destructive" });
    },
  });

  const current = downloadQuery.data;

  return (
    <div className="space-y-5">
      {current && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <img
              src={teamFrCompilatorLogo}
              alt={`Logo de ${current.name}`}
              className="h-12 w-12 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{current.name}</p>
                <Badge variant="secondary">Version {current.version}</Badge>
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">{current.fileName} · {formatFileSize(current.fileSize)}</p>
            </div>
            <Button variant="outline" asChild>
              <a href="/downloads" target="_blank" rel="noreferrer">Voir la page publique</a>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileArchive className="h-5 w-5 text-primary" />Gérer le téléchargement</CardTitle>
          <CardDescription>
            Publie l’installateur de Team Fr Compilator. Tu peux remplacer le fichier ou modifier le nom, la version et les notes sans renvoyer le fichier.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {downloadQuery.isError ? (
            <div className="mb-5 flex items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <p className="text-sm text-destructive">{downloadQuery.error.message}</p>
              <Button variant="outline" size="sm" onClick={() => downloadQuery.refetch()}>Réessayer</Button>
            </div>
          ) : null}

          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              publishMutation.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                Nom de l’application
                <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required placeholder="Team Fr Compilator" />
              </label>
              <label className="space-y-2 text-sm font-medium">
                Version
                <Input value={version} onChange={(event) => setVersion(event.target.value)} maxLength={40} required placeholder="1.0.3" />
              </label>
            </div>

            <label className="block space-y-2 text-sm font-medium">
              Notes de version
              <Textarea value={releaseNotes} onChange={(event) => setReleaseNotes(event.target.value)} maxLength={4000} rows={4} placeholder="Nouveautés, corrections et informations utiles…" />
            </label>

            <label className="block space-y-2 text-sm font-medium">
              {current ? "Remplacer le fichier (facultatif)" : "Fichier à publier"}
              <Input
                type="file"
                accept=".exe,.msi,.zip,.7z"
                required={!current}
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
              <span className="block text-xs font-normal text-muted-foreground">
                EXE, MSI, ZIP ou 7Z · limite de 256 Mo
                {file ? ` · ${file.name} (${formatFileSize(file.size)})` : ""}
              </span>
            </label>

            <Button type="submit" className="gap-2" disabled={publishMutation.isPending || downloadQuery.isLoading}>
              {publishMutation.isPending
                ? <><RefreshCw className="h-4 w-4 animate-spin" /> Envoi en cours…</>
                : <><FileUp className="h-4 w-4" /> {current ? "Enregistrer la mise à jour" : "Publier l’application"}</>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

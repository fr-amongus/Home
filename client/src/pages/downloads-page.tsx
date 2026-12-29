import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Download, FileArchive, RefreshCw } from "lucide-react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import teamFrCompilatorLogo from "../../../attached_assets/Team_Fr_compilator_1795876996015.png";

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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(value));
}

export default function DownloadsPage() {
  const downloadQuery = useQuery<PublishedDownload | null>({
    queryKey: ["/api/downloads/current"],
    queryFn: async () => {
      const response = await fetch("/api/downloads/current", { cache: "no-store" });
      if (!response.ok) throw new Error("Le téléchargement est momentanément indisponible.");
      return response.json();
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const release = downloadQuery.data;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavigationBar />
      <main className="container mx-auto max-w-4xl px-4 py-10 sm:py-14">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-primary">Applications pour Windows</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Téléchargements</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Télécharge la dernière version publiée de Team Fr Compilator. Les fichiers et les informations de version sont mis à jour depuis le compte administrateur.
          </p>
        </div>

        {downloadQuery.isLoading ? (
          <Card><CardContent className="flex items-center gap-3 py-10 text-muted-foreground"><RefreshCw className="h-5 w-5 animate-spin" /> Chargement du téléchargement…</CardContent></Card>
        ) : downloadQuery.isError ? (
          <Card className="border-destructive/30">
            <CardContent className="flex flex-col items-start gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-sm text-destructive"><AlertCircle className="h-5 w-5 shrink-0" />{downloadQuery.error.message}</p>
              <Button variant="outline" onClick={() => downloadQuery.refetch()}>Réessayer</Button>
            </CardContent>
          </Card>
        ) : release ? (
          <Card className="overflow-hidden">
            <CardHeader className="bg-primary/5 p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <img
                  src={teamFrCompilatorLogo}
                  alt={`Logo de ${release.name}`}
                  className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-2xl sm:text-3xl">{release.name}</CardTitle>
                  <CardDescription className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span>Version {release.version}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatFileSize(release.fileSize)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Publiée le {formatDate(release.publishedAt)}</span>
                  </CardDescription>
                </div>
                <Button size="lg" className="gap-2" asChild>
                  <a href={release.downloadUrl}><Download className="h-5 w-5" /> Télécharger</a>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-medium">Fichier prêt à télécharger</p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">{release.fileName}</p>
                </div>
              </div>
              {release.releaseNotes && (
                <section>
                  <h2 className="font-semibold">Notes de version</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{release.releaseNotes}</p>
                </section>
              )}
              <p className="text-xs text-muted-foreground">
                Seuls les fichiers publiés par l’administration apparaissent sur cette page.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-10 text-center">
              <FileArchive className="mx-auto mb-3 h-9 w-9 text-muted-foreground" />
              <h2 className="font-semibold">Aucun téléchargement publié</h2>
              <p className="mt-2 text-sm text-muted-foreground">La prochaine version apparaîtra ici dès qu’elle sera publiée.</p>
            </CardContent>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}

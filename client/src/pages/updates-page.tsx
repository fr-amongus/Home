import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WEB_RELEASES } from "@shared/home-web-releases";

type VersionInfo = {
  product: string;
  version: string;
  releaseNotes: string;
  updateManifestUrl: string;
};

type WindowsUpdateStatus = {
  status: "checking" | "available" | "downloading" | "downloaded" | "up-to-date" | "opening" | "error";
  detail?: string;
};

declare global {
  interface Window {
    homeWindows?: {
      onUpdateStatus?: (callback: (update: WindowsUpdateStatus) => void) => () => void;
    };
  }
}

export default function UpdatesPage() {
  const [windowsUpdate, setWindowsUpdate] = useState<WindowsUpdateStatus | null>(null);
  const selectedVersion = new URLSearchParams(window.location.search).get("version");
  const knownVersion = !selectedVersion || WEB_RELEASES.some((release) => release.version === selectedVersion);
  const versionQuery = useQuery<VersionInfo>({
    queryKey: ["/api/version"],
    queryFn: async () => {
      const response = await fetch("/api/version", { cache: "no-store" });
      if (!response.ok) throw new Error("Vérification indisponible.");
      return response.json();
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  useEffect(() => window.homeWindows?.onUpdateStatus?.(setWindowsUpdate), []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavigationBar />
      <main className="container mx-auto max-w-3xl px-4 py-12">
        <Card className="overflow-hidden">
          <CardHeader className="bg-primary/5">
            <CardTitle className="flex items-center gap-3 text-2xl">
              <ShieldCheck className="h-7 w-7 text-primary" /> Vérification des mises à jour
            </CardTitle>
            <p className="text-muted-foreground">Home vérifie la version publiée avant de charger les nouveautés.</p>
          </CardHeader>
          <CardContent className="space-y-5 py-8">
            {versionQuery.isLoading ? (
              <div className="flex items-center gap-3 text-muted-foreground"><RefreshCw className="h-5 w-5 animate-spin" /> Vérification en cours…</div>
            ) : versionQuery.isError ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive">{versionQuery.error.message}</div>
            ) : versionQuery.data ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  <div><p className="font-semibold">Home est à jour</p><p className="text-sm text-muted-foreground">Version publiée : {versionQuery.data.version}</p></div>
                </div>
                <p className="text-sm text-muted-foreground">{versionQuery.data.releaseNotes}</p>
              </>
            ) : null}
            {windowsUpdate && (
              <div
                className="rounded-xl border border-primary/20 bg-primary/5 p-4"
                role="status"
                aria-live="polite"
              >
                <p className="font-semibold">
                  {windowsUpdate.status === "checking" && "Vérification de Home Windows…"}
                  {windowsUpdate.status === "available" && "Mise à jour Windows trouvée"}
                  {windowsUpdate.status === "downloading" && "Téléchargement de la mise à jour Windows…"}
                  {windowsUpdate.status === "downloaded" && "Mise à jour Windows prête"}
                  {windowsUpdate.status === "up-to-date" && "Home Windows est à jour"}
                  {windowsUpdate.status === "opening" && "Ouverture de Home…"}
                  {windowsUpdate.status === "error" && "État de la mise à jour Windows"}
                </p>
                {windowsUpdate.detail && (
                  <p className="text-sm text-muted-foreground">{windowsUpdate.detail}</p>
                )}
              </div>
            )}
            <Button variant="outline" className="gap-2" onClick={() => versionQuery.refetch()} disabled={versionQuery.isFetching}>
              <RefreshCw className={`h-4 w-4 ${versionQuery.isFetching ? "animate-spin" : ""}`} /> Vérifier à nouveau
            </Button>
          </CardContent>
        </Card>
        <section className="mt-8 space-y-4" aria-label="Historique des versions Web">
          <h2 className="text-2xl font-semibold">Changelog Home Web</h2>
          {!knownVersion && versionQuery.data?.version === selectedVersion && (
            <Card>
              <CardHeader><CardTitle>Home Web {selectedVersion}</CardTitle></CardHeader>
              <CardContent>{versionQuery.data.releaseNotes}</CardContent>
            </Card>
          )}
          {WEB_RELEASES
            .filter((release) => !selectedVersion || release.version === selectedVersion)
            .map((release) => (
              <Card key={release.version}>
                <CardHeader>
                  <CardTitle>Home Web {release.version}</CardTitle>
                  {release.date && <p className="text-sm text-muted-foreground">{release.date}</p>}
                </CardHeader>
                <CardContent className="space-y-3">
                  <p>{release.notes}</p>
                  {!!release.changes?.length && (
                    <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                      {release.changes.map((change) => <li key={change}>{change}</li>)}
                    </ul>
                  )}
                </CardContent>
              </Card>
            ))}
          {selectedVersion && <a className="text-sm text-primary underline" href="/updates">Voir toutes les versions</a>}
        </section>
      </main>
      <Footer />
    </div>
  );
}

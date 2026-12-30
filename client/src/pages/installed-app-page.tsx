import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { AppWindow, ArrowLeft, ExternalLink, Loader2 } from "lucide-react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type InstalledApp = {
  name: string;
  description: string | null;
  iconUrl: string | null;
  launchUrl?: string | null;
  version: number;
};

export default function InstalledAppPage() {
  const [, params] = useRoute("/apps/:slug");
  const slug = params?.slug || "";
  const appQuery = useQuery<InstalledApp>({
    queryKey: ["/api/apps", slug],
    queryFn: async () => {
      const response = await fetch("/api/apps", { credentials: "include" });
      if (!response.ok) throw new Error("Impossible de charger les applications.");
      const apps = await response.json() as Array<InstalledApp & { slug: string }>;
      const app = apps.find((item) => item.slug === slug);
      if (!app) throw new Error("Application introuvable.");
      return app;
    },
    enabled: Boolean(slug),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavigationBar />
      <main className="container mx-auto max-w-7xl px-4 py-6">
        <Button variant="ghost" className="mb-4 gap-2" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4" /> Retour
        </Button>
        {appQuery.isLoading ? (
          <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : appQuery.isError ? (
          <Card><CardContent className="py-12 text-center text-destructive">{appQuery.error.message}</CardContent></Card>
        ) : appQuery.data ? (
          <>
            <div className="mb-4 flex items-center gap-3">
              {appQuery.data.iconUrl ? (
                <img src={appQuery.data.iconUrl} alt="" className="h-12 w-12 rounded-xl object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"><AppWindow className="h-6 w-6" /></div>
              )}
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold">{appQuery.data.name}</h1>
                <p className="text-sm text-muted-foreground">{appQuery.data.description || "Application intégrée"} · v{appQuery.data.version}</p>
              </div>
              <a className="ml-auto hidden sm:block" href={appQuery.data.launchUrl || `/apps/${encodeURIComponent(slug)}/`} target="_blank" rel="noreferrer">
                <Button variant="outline" className="gap-2"><ExternalLink className="h-4 w-4" /> Ouvrir</Button>
              </a>
            </div>
            {appQuery.data.launchUrl ? (
              <Card><CardContent className="space-y-3 py-8 text-center">
                <p className="text-sm text-muted-foreground">Cette application est hébergée séparément.</p>
                <a href={appQuery.data.launchUrl} target="_blank" rel="noreferrer">
                  <Button className="gap-2"><ExternalLink className="h-4 w-4" /> Ouvrir l’application</Button>
                </a>
              </CardContent></Card>
            ) : <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <iframe
                title={appQuery.data.name}
                src={`/apps/${encodeURIComponent(slug)}/?v=${appQuery.data.version}`}
                className="h-[calc(100vh-14rem)] min-h-[520px] w-full"
                sandbox="allow-scripts allow-forms allow-popups"
              />
            </div>}
          </>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}

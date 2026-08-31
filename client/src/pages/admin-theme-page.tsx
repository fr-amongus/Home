import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { applyTheme, getTheme } from "@/lib/themes";
import { CheckCircle2, Palette, ShieldAlert, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function AdminThemePage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { currentTheme, applyThemeById, setGlobalTheme, themes } = useTheme();
  const { toast } = useToast();
  const [applying, setApplying] = useState<string | null>(null);

  // Admin guard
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

  const handleSelect = async (id: string) => {
    if (applying) return;
    setApplying(id);
    try {
      await setGlobalTheme(id);
      toast({
        title: "✅ Thème appliqué pour tous !",
        description: `"${getTheme(id).name}" est maintenant actif sur tout le site pour tous les utilisateurs.`,
      });
    } catch (e: any) {
      toast({ title: "Erreur", description: e.message, variant: "destructive" });
    } finally {
      setApplying(null);
    }
  };

  return (
    <div className="bg-background min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-10 px-4 max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <Palette className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold text-foreground">Gestionnaire de thèmes</h1>
              <Badge variant="secondary" className="text-xs">Admin</Badge>
            </div>
            <p className="text-muted-foreground flex items-center gap-1.5">
              <Globe className="w-4 h-4" />
              Le thème choisi s'applique <strong>en temps réel pour tous les utilisateurs</strong> du site.
            </p>
          </div>
        </div>

        {/* Active theme banner */}
        <div
          className="rounded-2xl p-5 mb-8 flex items-center gap-4 border-2 border-primary/30 shadow-sm"
          style={{ background: `hsl(${currentTheme.vars["--card"]})` }}
        >
          <span className="text-4xl">{currentTheme.emoji}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-foreground">{currentTheme.name}</span>
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <Badge className="bg-primary text-primary-foreground text-xs">Actif</Badge>
            </div>
            <p className="text-muted-foreground text-sm">{currentTheme.description}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Visible par</p>
            <p className="font-bold text-foreground text-sm">Tous les utilisateurs</p>
          </div>
        </div>

        {/* Theme grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {themes.map((theme) => {
            const isActive = theme.id === currentTheme.id;
            const isApplying = applying === theme.id;
            return (
              <div
                key={theme.id}
                className={cn(
                  "group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-200",
                  applying ? "cursor-not-allowed opacity-80" : "hover:scale-[1.03] hover:shadow-xl",
                  isActive
                    ? "border-primary shadow-lg ring-2 ring-primary/30"
                    : "border-border hover:border-primary/50"
                )}
                onMouseEnter={() => !applying && applyThemeById(theme.id)}
                onMouseLeave={() => !applying && applyThemeById(currentTheme.id)}
                onClick={() => !applying && handleSelect(theme.id)}
              >
                {/* Color preview strip */}
                <div className="h-28 w-full relative" style={{ background: theme.preview }}>
                  {isApplying && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4 bg-card">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-xl">{theme.emoji}</span>
                        <span className="font-bold text-sm text-card-foreground">{theme.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-snug">{theme.description}</p>
                    </div>
                    {isActive && <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />}
                  </div>

                  <div className="mt-3">
                    <Button
                      size="sm"
                      className="w-full text-xs h-8"
                      variant={isActive ? "default" : "outline"}
                      disabled={!!applying}
                      onClick={(e) => { e.stopPropagation(); handleSelect(theme.id); }}
                    >
                      {isApplying ? (
                        <><Loader2 className="w-3 h-3 mr-1 animate-spin" />Application…</>
                      ) : isActive ? (
                        "✓ Thème actif"
                      ) : (
                        "Appliquer pour tous"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Survolez une carte pour un aperçu instantané. Cliquez pour appliquer <strong>globalement</strong> — tous les utilisateurs verront le nouveau thème dès leur prochain chargement de page.
        </p>
      </main>

      <Footer />
    </div>
  );
}

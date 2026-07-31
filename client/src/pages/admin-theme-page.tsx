import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { applyTheme, getTheme } from "@/lib/themes";
import { CheckCircle2, Palette, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function AdminThemePage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { currentTheme, setTheme, themes } = useTheme();
  const { toast } = useToast();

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

  const handlePreview = (id: string) => {
    applyTheme(getTheme(id));
  };

  const handleSelect = (id: string) => {
    setTheme(id);
    toast({
      title: "Thème appliqué !",
      description: `Le thème "${getTheme(id).name}" est actif sur tout le site.`,
    });
  };

  const handleMouseLeave = () => {
    // restore current on mouse leave if not applying
    applyTheme(currentTheme);
  };

  return (
    <div className="bg-background min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-10 px-4 max-w-5xl">
        {/* Header */}
        <div className="mb-10 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <Palette className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold text-foreground">Gestionnaire de thèmes</h1>
              <Badge variant="secondary" className="text-xs">Admin</Badge>
            </div>
            <p className="text-muted-foreground">
              Survolez un thème pour le prévisualiser, cliquez pour l'appliquer en temps réel sur tout le site.
            </p>
          </div>
        </div>

        {/* Active theme banner */}
        <div
          className="rounded-2xl p-5 mb-8 flex items-center gap-4 border-2 border-primary/30 shadow-sm"
          style={{ background: `hsl(${currentTheme.vars["--card"]})` }}
        >
          <span className="text-4xl">{currentTheme.emoji}</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-foreground">{currentTheme.name}</span>
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <Badge className="bg-primary text-primary-foreground text-xs">Actif</Badge>
            </div>
            <p className="text-muted-foreground text-sm">{currentTheme.description}</p>
          </div>
        </div>

        {/* Theme grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {themes.map((theme) => {
            const isActive = theme.id === currentTheme.id;
            return (
              <div
                key={theme.id}
                className={cn(
                  "group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:shadow-xl",
                  isActive
                    ? "border-primary shadow-lg ring-2 ring-primary/30"
                    : "border-border hover:border-primary/50"
                )}
                onMouseEnter={() => handlePreview(theme.id)}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleSelect(theme.id)}
              >
                {/* Color preview strip */}
                <div
                  className="h-28 w-full"
                  style={{ background: theme.preview }}
                />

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
                    {isActive && (
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="mt-3">
                    <Button
                      size="sm"
                      className={cn(
                        "w-full text-xs h-8",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "variant-outline"
                      )}
                      variant={isActive ? "default" : "outline"}
                      onClick={(e) => { e.stopPropagation(); handleSelect(theme.id); }}
                    >
                      {isActive ? "✓ Thème actif" : "Appliquer"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info note */}
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Le thème est appliqué en temps réel sur <strong>toutes les pages</strong> et sauvegardé automatiquement.
          Survolez une carte pour un aperçu instantané.
        </p>
      </main>

      <Footer />
    </div>
  );
}

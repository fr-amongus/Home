
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLanguage } from "@/hooks/use-language";

export function UserProfile({ username, stats, posts }) {
  const { t } = useLanguage();
  
  return (
    <div className="nintendo-card p-6 space-y-6">
      {/* Contenu existant du profil */}
      
      {/* Section des conditions en bas */}
      <div className="pt-6 mt-6 border-t border-gray-200">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="link" className="text-gray-500 hover:text-gray-700">
              {t("footer.termsOfService", "Conditions d'utilisation")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("footer.termsOfService", "Conditions d'utilisation")}</DialogTitle>
              <DialogDescription>
                {t("footer.lastUpdated", "Dernière mise à jour")}: 06/05/2025
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* Même contenu que dans le footer */}
              <h4 className="font-bold">{t("tos.introduction", "Introduction")}</h4>
              <p>{t("tos.introText", "Bienvenue sur Riiverse, un projet open-source non affilié à Nintendo.")}</p>
              
              <h4 className="font-bold">{t("guidelines.contentTitle", "Contenu")}</h4>
              <p>{t("guidelines.contentText", "Ne partagez que du contenu adapté à tous les publics.")}</p>
              
              <h4 className="font-bold">{t("guidelines.moderationTitle", "Modération")}</h4>
              <p>{t("guidelines.moderationText", "Riiverse utilise un système de modération automatique (ModBot) qui peut émettre des avertissements ou suspendre temporairement des comptes.")}</p>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

import { Link } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";

export function Footer() {
  const { t, language, setLanguage } = useLanguage();
  
  // Langues disponibles
  const languages = [
    { code: "fr", name: "Français" },
    { code: "en", name: "English" },
    { code: "es", name: "Español" },
    { code: "de", name: "Deutsch" },
    { code: "ja", name: "日本語" }
  ];

  return (
    <footer className="bg-[#333333] text-white py-8 px-4 mt-12">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">home.wiiu.com</h3>
            <p className="text-gray-300">{t("footer.description", "Votre plateforme inspirée de Nintendo pour la connexion sociale et le divertissement.")}</p>
            
            <div className="mt-4">
              <label className="block text-sm text-gray-400 mb-2">{t("footer.language", "Changer de langue")}:</label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-full sm:w-[180px] bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder={t("footer.selectLanguage", "Sélectionner")} />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600 text-white">
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-4">{t("footer.quickLinks", "Liens rapides")}</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-300 hover:text-white transition-colors">{t("nav.home", "Accueil")}</Link></li>
              <li><Link href="/riiverse" className="text-gray-300 hover:text-white transition-colors">Riiverse</Link></li>
              <li><Link href="/tvii" className="text-gray-300 hover:text-white transition-colors">TVii+</Link></li>
              <li><Link href="/settings" className="text-gray-300 hover:text-white transition-colors">{t("nav.settings", "Paramètres")}</Link></li>
              <li><Link href="/updates" className="text-gray-300 hover:text-white transition-colors">Mises à jour</Link></li>
              <li><Link href="/downloads" className="text-gray-300 hover:text-white transition-colors">Téléchargements</Link></li>
              <li><Link href="/discord" className="text-gray-300 hover:text-white transition-colors">Discord</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-4">{t("footer.legal", "Informations légales")}</h3>
            <ul className="space-y-2">
              <li>
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="text-gray-300 hover:text-white transition-colors text-left">
                      {t("footer.termsOfService", "Conditions d'utilisation")}
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{t("footer.termsOfService", "Conditions d'utilisation")}</DialogTitle>
                      <DialogDescription>
                        {t("footer.lastUpdated", "Dernière mise à jour")}: 06/05/2025
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <h4 className="font-bold">{t("tos.introduction", "Introduction")}</h4>
                      <p>{t("tos.introText", "Bienvenue sur home.wiiu.com, un projet open-source non affilié à Nintendo. Ce projet comprend Riiverse, TVii+ et une version compatible de Discord. En utilisant ce service, vous acceptez les conditions suivantes.")}</p>
                      
                      <h4 className="font-bold">{t("tos.accounts", "Comptes utilisateurs")}</h4>
                      <p>{t("tos.accountsText", "Chaque service (Riiverse, TVii+) utilise des systèmes d'authentification différents. Cela signifie que vous devrez créer des comptes séparés pour chaque service. Pour votre sécurité, nous vous recommandons d'utiliser des mots de passe différents pour chaque compte.")}</p>
                      
                      <h4 className="font-bold">{t("tos.userContent", "Contenu utilisateur")}</h4>
                      <p>{t("tos.userContentText", "Vous êtes responsable de tout contenu que vous publiez sur Riiverse. Le contenu inapproprié, offensant, illégal ou portant atteinte aux droits d'autrui sera supprimé. Notre système ModBot est en place pour aider à maintenir un environnement sûr et convivial.")}</p>
                      
                      <h4 className="font-bold">{t("tos.tviiContent", "Contenu TVii+")}</h4>
                      <p>{t("tos.tviiContentText", "TVii+ fournit l'accès à du contenu streaming légal et gratuit. Nous ne stockons pas de contenu protégé par copyright. TVii+ sert uniquement de plateforme d'agrégation pour le contenu disponible légalement.")}</p>
                      
                      <h4 className="font-bold">{t("tos.compatibility", "Compatibilité")}</h4>
                      <p>{t("tos.compatibilityText", "Nos services sont conçus pour être compatibles avec la Wii U et la Nintendo 3DS via nos applications dédiées, ainsi qu'avec les navigateurs web sur PC, smartphones et tablettes.")}</p>
                      
                      <h4 className="font-bold">{t("tos.disclaimer", "Avertissement")}</h4>
                      <p>{t("tos.disclaimerText", "Ce projet n'est pas affilié, autorisé, soutenu ou approuvé par Nintendo. Les noms des consoles et les références similaires sont utilisés uniquement à des fins descriptives pour indiquer la compatibilité et le style inspiré.")}</p>
                    </div>
                  </DialogContent>
                </Dialog>
              </li>
              <li>
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="text-gray-300 hover:text-white transition-colors text-left">
                      {t("footer.privacyPolicy", "Politique de confidentialité")}
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{t("footer.privacyPolicy", "Politique de confidentialité")}</DialogTitle>
                      <DialogDescription>
                        {t("footer.lastUpdated", "Dernière mise à jour")}: 06/05/2025
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <h4 className="font-bold">{t("privacy.information", "Informations collectées")}</h4>
                      <p>{t("privacy.informationText", "Nous collectons uniquement les informations que vous fournissez volontairement lors de l'inscription : nom d'utilisateur, adresse e-mail et mot de passe (stocké de manière sécurisée). Nous ne collectons pas d'informations personnelles sensibles.")}</p>
                      
                      <h4 className="font-bold">{t("privacy.usage", "Utilisation des données")}</h4>
                      <p>{t("privacy.usageText", "Vos données sont utilisées uniquement pour authentifier votre compte, personnaliser votre expérience et permettre le fonctionnement de nos services. Nous ne vendons ni ne partageons vos données avec des tiers.")}</p>
                      
                      <h4 className="font-bold">{t("privacy.content", "Contenu utilisateur")}</h4>
                      <p>{t("privacy.contentText", "Les publications, commentaires et dessins que vous partagez sur Riiverse sont visibles par les autres utilisateurs. Vous pouvez supprimer votre contenu à tout moment.")}</p>
                      
                      <h4 className="font-bold">{t("privacy.cookies", "Cookies")}</h4>
                      <p>{t("privacy.cookiesText", "Nous utilisons des cookies uniquement pour maintenir votre session de connexion et vos préférences. Vous pouvez configurer votre navigateur pour refuser les cookies, mais cela pourrait limiter certaines fonctionnalités.")}</p>
                      
                      <h4 className="font-bold">{t("privacy.children", "Protection des mineurs")}</h4>
                      <p>{t("privacy.childrenText", "Nos services sont conçus pour être adaptés aux familles. Le système ModBot aide à garantir un environnement sûr pour tous les utilisateurs, y compris les enfants.")}</p>
                      
                      <h4 className="font-bold">{t("privacy.changes", "Modifications")}</h4>
                      <p>{t("privacy.changesText", "Nous nous réservons le droit de modifier cette politique de confidentialité à tout moment. Les modifications seront publiées sur cette page.")}</p>
                    </div>
                  </DialogContent>
                </Dialog>
              </li>
              <li>
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="text-gray-300 hover:text-white transition-colors text-left">
                      {t("footer.communityGuidelines", "Règles de la communauté")}
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{t("footer.communityGuidelines", "Règles de la communauté")}</DialogTitle>
                      <DialogDescription>
                        {t("footer.lastUpdated", "Dernière mise à jour")}: 06/05/2025
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <p>{t("guidelines.intro", "Pour maintenir un environnement accueillant et positif sur Riiverse, veuillez respecter les règles suivantes :")}</p>
                      
                      <h4 className="font-bold">{t("guidelines.respectTitle", "Respect mutuel")}</h4>
                      <p>{t("guidelines.respectText", "Traitez les autres utilisateurs avec respect. Le harcèlement, l'intimidation et les attaques personnelles ne sont pas tolérés.")}</p>
                      
                      <h4 className="font-bold">{t("guidelines.languageTitle", "Langage approprié")}</h4>
                      <p>{t("guidelines.languageText", "Utilisez un langage adapté à tous les âges. Les propos grossiers, les insultes et les contenus inappropriés seront automatiquement modérés par notre système ModBot.")}</p>
                      
                      <h4 className="font-bold">{t("guidelines.contentTitle", "Contenu partagé")}</h4>
                      <p>{t("guidelines.contentText", "Ne partagez que du contenu adapté à tous les publics. Les images, dessins ou messages à caractère violent, sexuel ou choquant sont interdits.")}</p>
                      
                      <h4 className="font-bold">{t("guidelines.spoilersTitle", "Spoilers")}</h4>
                      <p>{t("guidelines.spoilersText", "Si vous partagez des informations sur l'intrigue d'un jeu récent, indiquez clairement qu'il s'agit d'un spoiler pour prévenir les autres utilisateurs.")}</p>
                      
                      <h4 className="font-bold">{t("guidelines.moderationTitle", "Modération")}</h4>
                      <p>{t("guidelines.moderationText", "Riiverse utilise un système de modération automatique (ModBot) qui peut émettre des avertissements ou suspendre temporairement des comptes. Les infractions répétées peuvent entraîner un bannissement permanent.")}</p>
                    </div>
                  </DialogContent>
                </Dialog>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-4 border-t border-gray-700 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} home.wiiu.com | Home 1.1.5.0 | {t("footer.copyright", "Un concept inspiré de Nintendo. Non affilié à Nintendo.")}</p>
        </div>
      </div>
    </footer>
  );
}

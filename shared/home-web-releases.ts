export type WebRelease = {
  version: string;
  notes: string;
  date?: string;
  changes?: string[];
};

// Add each Web release at the top. Home News and the updates page share this list.
export const WEB_RELEASES: WebRelease[] = [
  {
    version: "1.1.8.0",
    date: "2026-12-30",
    notes: "La gestion des applications ajoute les aperçus, l’historique, la programmation et les fiches de configuration.",
    changes: [
      "Import d’un fichier HTML autonome depuis l’administration.",
      "Ajout d’une application full stack déjà hébergée par son adresse.",
      "Correction du chargement des fichiers relatifs et de certains fichiers compilés Vite.",
      "Actualisation des fichiers après une mise à jour d’application.",
      "Aperçu des brouillons avant publication.",
      "Historique des versions avec restauration d’une version publiée.",
      "Publication immédiate ou programmée et annulation de la programmation.",
      "Fiche de configuration pour les applications hébergées.",
    ],
  },
  {
    version: "1.1.7.0",
    date: "2026-12-30",
    notes: "Home Web est disponible sur Render et Home News propose la sauvegarde et le partage.",
    changes: [
      "Les articles Home News peuvent être sauvegardés sur l’appareil et partagés.",
      "Le bandeau de développement Replit a été retiré.",
      "Home Web est hébergé sur Render.",
    ],
  },
  {
    version: "1.1.6.0",
    date: "2026-12-30",
    notes: "Home Web 1.1.6.0 améliore le stockage, les actualités et le client Windows.",
    changes: [
      "Les nouveaux fichiers Home sont conservés dans PostgreSQL.",
      "Home News rassemble les versions Web et les publications GitHub.",
      "Le client Windows peut configurer l’adresse du serveur Home.",
      "Le client Windows affiche la progression des mises à jour au démarrage.",
      "Le script de publication prépare les versions Windows dans GitHub Actions.",
    ],
  },
  {
    version: "1.1.5.0",
    notes: "Home Web 1.1.5.0 et le client Home Windows utilisent le site publié et la base PostgreSQL de Home.",
  },
];

# Home en web full stack

Le client React et le serveur Express fonctionnent ensemble. Le projet utilise déjà Vite, avec son fichier d’entrée existant. Aucun fichier HTML à écrire à la main pour lancer Home.

## Démarrage en développement

Avec Node.js 20.11 ou plus récent et la base PostgreSQL disponible, ouvrir un terminal dans ce dossier puis lancer

```powershell
npm.cmd ci
npm.cmd run dev
```

Le serveur écoute par défaut sur `http://localhost:5000`. La variable `PORT` permet de choisir un autre port.

## Build web de production

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd start
```

Le build produit le client et le serveur dans `dist`. Les deux modes utilisent la même sélection de base, avec `SUPABASE_DATABASE_URL` en priorité puis `DATABASE_URL`. Pour partager les données, le PC et le futur hébergement doivent viser la même base. Les modifications locales toucheront alors aussi les données partagées.

## Stockage des fichiers

Les nouveaux fichiers sont conservés dans PostgreSQL. Une fois la base choisie et avant le premier envoi de fichier, la commande suivante crée la table dédiée si elle manque

```powershell
npm.cmd run db:storage:init
```

Les anciens fichiers du stockage Replit ne sont pas transférés automatiquement. Le stockage actuel charge les fichiers en mémoire lors des transferts, ce qui peut limiter les gros téléchargements.

## Vérification de la base existante

Quand la connexion à la base choisie est disponible, `npm.cmd run db:check` compare les noms des tables publiques avec ceux attendus par Home. Cette commande ne modifie aucune donnée et ne vérifie pas les colonnes ni le contenu des tables.

Home-GPT dépend également du service Groq. Certaines fonctions de stockage utilisent encore le service de stockage Replit et peuvent nécessiter une adaptation pour fonctionner entièrement hors de Replit.

Le compilateur Team Fr fourni traite principalement les interfaces web. Le serveur Express doit aussi fonctionner pour que les données et les API de Home soient disponibles. Un export de l’interface seul ne remplace pas le serveur.

Le client Windows reste facultatif et utilise l’adresse du site publié définie dans son code. Aucun installeur n’est produit par ces commandes.

## Actualités des versions Home

Home News affiche la version Web courante, l’historique de `server/home-release-news.ts` et les publications publiques du dépôt GitHub `fr-amongus/Home`. Les brouillons GitHub sont ignorés. Les publications sont mises en cache pendant dix minutes. En cas d’indisponibilité de GitHub, le dernier résultat connu reste affiché.

Pour une publication Web, renseigner la version et ses notes dans le code ou via `HOME_VERSION` et `HOME_RELEASE_NOTES`. `HOME_RELEASE_DATE` est facultatif. Avant de remplacer une version Web, ajouter son entrée à `WEB_RELEASE_HISTORY` pour conserver son historique. Les publications GitHub restent récupérées automatiquement.

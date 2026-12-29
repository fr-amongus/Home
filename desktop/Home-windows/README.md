# Home Windows

Le client Windows ouvre le site Home publié. Au démarrage, il affiche un écran local, vérifie la dernière version GitHub et télécharge la mise à jour si elle existe. Après téléchargement, il installe la mise à jour et redémarre. Sans mise à jour, ou si la vérification échoue, Home ouvre le site normalement. Si le site est inaccessible, l’écran local propose de réessayer.

## Vérifications locales

```powershell
npm.cmd test
```

Les tests simulent les événements de mise à jour et vérifient le changelog. Ils ne produisent aucun EXE.

Le lancement manuel de **Build Home Windows** dans GitHub Actions produit un artefact de vérification. Il ne crée aucune GitHub Release.

## Publication après confirmation

Le changelog de chaque version se trouve dans `CHANGELOG.md`, sous un titre `## 1.1.6.0` correspondant au tag `v1.1.6.0`. Le workflow GitHub Actions vérifie ce changelog, exécute les tests et construit l’installeur Windows. Il publie ensuite l’installeur, `latest.yml` et les notes dans GitHub Releases.

Une nouvelle version doit incrémenter au moins un des trois premiers nombres pour être détectée par electron-updater. Le quatrième nombre distingue le build Windows.

Le lancement du workflow de publication attend la confirmation du propriétaire avant l’envoi du tag. Aucun EXE n’est généré dans ce dossier par les tests.

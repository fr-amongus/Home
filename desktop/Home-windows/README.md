# Home Windows

Ce dossier contient uniquement le code source du client Windows. Aucun exécutable
ou artefact de release ne doit être enregistré dans le projet principal.

## Fonctionnement

- Le client charge toujours l'instance de production de Home (`HOME_REMOTE_URL`
  permet de fournir une autre instance au développement).
- Il ouvre `/updates` au démarrage, vérifie `desktop/update.json`, puis ouvre
  l'accueil.
- Le premier démarrage demande l'autorisation des notifications Windows.
- `electron-builder --win nsis` produit `Home-Windows-setup-1.1.0.0.exe`.
- Pour l'auto-updater Electron, définir `HOME_WINDOWS_FEED_URL` vers le dossier
  HTTPS qui contient les fichiers `latest.yml` et l'installeur publiés.

La release doit être publiée dans GitHub Releases ou un autre stockage HTTPS,
pas dans ce dépôt Replit.
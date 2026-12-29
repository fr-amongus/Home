# Publier Home Windows

La compilation de l’installeur se fait dans GitHub Actions sur Windows. Aucun EXE n’est compilé sur le PC pendant cette procédure.

## Préparer la publication

1. Ouvrir le dépôt Git local de publication. Pour la réparation 1.1.6.0, il se trouve dans `C:\Users\Gamer\Documents\projet\RiiverseNetwork\.home-publish-1.1.6.0`.
2. Vérifier que la branche est `home-repair-1.1.6.0` et que les changements voulus sont enregistrés dans un commit.
3. Vérifier la liste de la version et les notes de `desktop/Home-windows/CHANGELOG.md`. La version de compilation se trouve dans `desktop/Home-windows/package.json`.
4. Utiliser une installation de Git et de GitHub CLI connectée au compte qui peut publier dans `fr-amongus/Home` et modifier les fichiers GitHub Actions.

## Lancer le script

Dans PowerShell, depuis le dépôt de publication

```powershell
./scripts/publish-windows.ps1 -Version 1.1.6.0
```

Le script demande de saisir la version pour confirmer. Il envoie la branche, attend la compilation Windows dans Actions, puis envoie le tag `v1.1.6.0` si la compilation a réussi. Le tag déclenche la publication finale dans Releases. Suivre la dernière exécution dans GitHub Actions et vérifier les fichiers de la publication.

Le fichier `Home-Windows-setup-1.1.6.0.exe` est l’installeur. Les fichiers `latest.yml` et les fichiers associés doivent rester joints à la publication pour les mises à jour automatiques.

Si GitHub refuse la modification du workflow, ouvrir le dépôt dans GitHub Desktop, vérifier la branche et se connecter avec le compte autorisé à modifier les workflows. Reprendre le script après résolution du refus. Aucun mot de passe ou jeton ne doit être envoyé dans une conversation.

Si le tag a déjà été créé localement après un échec d’envoi, consulter Actions et les tags avant toute nouvelle tentative. Le script s’arrête lorsqu’un tag existe déjà.

## Utiliser le client

Home Windows ouvre par défaut `http://localhost:5000`. Le serveur Web doit être démarré séparément sur le PC. Pour utiliser un hébergement Web, choisir « Configurer le serveur » dans le menu Home et saisir son adresse. Le client Windows ne contient pas le serveur Web.

## Versions suivantes

Préparer un nouveau dossier de version, mettre à jour le numéro et le changelog, puis enregistrer les changements sur la branche `home-repair-<version>` du dépôt de publication. Le script utilise le numéro fourni et refuse un tag existant. Les modifications du dossier de version doivent être reportées dans le dépôt Git de publication avant de lancer le script.

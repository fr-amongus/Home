---
name: Installed app security
description: Administrator-installed applications are published as isolated static web assets, not arbitrary server processes.
---

Les applications importées doivent être publiées comme fichiers web compilés et servies dans un document sandboxé ; un serveur arbitraire provenant d’un autre projet ne doit pas être lancé dans le processus principal.

**Why:** Un projet importé peut exécuter du code avec les privilèges du serveur et accéder aux données ou aux sessions de la plateforme.

**How to apply:** Accepter les sorties `index.html`, `dist`, `build`, `client/dist` ou `client/build`, conserver les fichiers par version, et demander une isolation dédiée pour les projets nécessitant leur propre backend.
---
name: Connexion Discord du projet
description: Limites et usage sûr de la connexion Discord Replit dans Home.
---

La connexion Discord Replit est une identité OAuth attachée à l’environnement du projet. Elle peut être utilisée côté serveur pour identifier ce compte via `/users/@me`, mais elle ne constitue pas un flux « Se connecter avec Discord » propre à chaque visiteur de Home.

**Pourquoi:** le jeton de la connexion est partagé par le runtime du projet et possède des scopes d’identité ; les opérations de salons et de messages nécessitent un bot Discord distinct.

**Comment l’appliquer:** réserver l’affichage de cette identité aux administrateurs et ne jamais la présenter comme l’identité Discord de l’utilisateur local. Pour un vrai login Discord par utilisateur, prévoir une application Discord dédiée, son OAuth redirect et une gestion de comptes/liaisons distincte.
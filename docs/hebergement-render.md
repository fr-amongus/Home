# Hébergement Web sur Render

Home peut fonctionner comme service Web Node.js avec React et Express. Le fichier `render.yaml` prépare un service gratuit et utilise la base Supabase existante.

## Déployer

1. Reporter les changements de cette version sur la branche GitHub `home`.
2. Dans Render, choisir **New**, puis **Blueprint** et sélectionner le dépôt `fr-amongus/Home` et la branche `home`.
3. Vérifier le service proposé et renseigner les variables d’environnement de Home dans Render. `SUPABASE_DATABASE_URL` et `GROQ_API_KEY` sont demandées par le fichier. Ajouter les autres variables déjà utilisées par le serveur si nécessaire.
4. Lancer le déploiement. Render fournit une adresse `onrender.com` après compilation.
5. Dans Home Windows, choisir **Configurer le serveur** et saisir cette adresse.

Ne pas enregistrer les valeurs des variables dans le dépôt. Les données restent dans Supabase lorsque la même base est utilisée.

## Limites du plan gratuit

Render met les services gratuits en veille après 15 minutes sans trafic. Le réveil peut prendre environ une minute. Le système de fichiers du service est temporaire. Render réserve ce plan aux essais et projets personnels et déconseille son usage en production.

Documentation officielle

- [Services gratuits](https://render.com/docs/free)
- [Déploiement Node et Express](https://render.com/docs/deploy-node-express-app)
- [Blueprints](https://render.com/docs/infrastructure-as-code)

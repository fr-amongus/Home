---
name: Groq model configuration
description: Home GPT uses a configurable Groq model because provider model identifiers can be retired.
---

Le modèle utilisé par Home GPT doit rester configurable via une variable d’environnement, avec un modèle Groq actuellement supporté comme valeur par défaut.

**Why:** Les fournisseurs peuvent retirer ou renommer des modèles sans changement dans l’application ; un identifiant retiré provoque un `404 model_not_found` et rend l’assistant silencieux.

**How to apply:** Lors d’un changement de modèle Groq, modifier la variable d’environnement en priorité et vérifier le endpoint Home GPT après redémarrage.
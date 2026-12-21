# Lot F — NEKRA API, intégration sur v141
Candidat sans données client, à tester localement et déployer seulement dans le projet existant. Ne pas exécuter les anciennes fonctions de test/installation inscrites dans Code.gs. Aucune modification du registre, des classeurs, du consentement stocké ou du journal Training. Aucun nouveau droit.

1. Ajouter le code de premium-v3-community-core.gs et premium-v3-community-grade.gs au projet avant publication.
2. Dans Code.gs, modifier la liste COMM_CHAMPS_ : retirer la clé pseudo, conserver instagram, ville, salle, bio et l'extension playlist.
3. Dans commExtra_, remplacer l'appel scResume_(donnees,reg,client.id) par nkFResumeServeur_(donnees,reg,client.id). Ne pas modifier le calcul des succès privé.
4. Dans communaute_, appeler nkFRoute_(client,req,PropertiesService.getScriptProperties(),registre_) plutôt que commTraitement_.
5. Contrôler que la projection des profils historiques ne contient plus l'ancien pseudo libre ni nom/prénom ; les anciennes valeurs ne sont pas supprimées du stockage, mais ne sont plus renvoyées. Ne pas transmettre Code.gs ni données réelles au dépôt.
6. Contrôler le nouveau déploiement sur la même URL, les permissions inchangées. Sans jeton client, aucune lecture de données authentifiées. Le journal serveur est l'état synchronisé existant : ce n'est pas un système anti-triche indépendant.

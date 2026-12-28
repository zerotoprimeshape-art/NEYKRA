# Transfert des activités vers le Tracking

## Intégration dans une copie de test

1. Ajouter ActivitesLot.gs dans la copie Apps Script qui dispose déjà du service Sheets et des fonctions du Tracking.
2. Insérer cette ligne au début de la fonction existante `tracking17Ecrire_(id, req)`, avant le traitement de `req.direct`.

```js
if (req.c === 'SPORTS_LOT') return nkSportsLot_(id, req);
```

3. Conserver le routage authentifié de `tracking_ecrire` et le verrou client existant. L'identifiant du classeur provient du routeur. Le navigateur envoie la semaine, le jour, la date de Paris et les couples nom et durée.
4. Sur deux comptes fictifs, vérifier les métadonnées de date, les listes autorisées et les champs protégés. Essayer deux activités, couper la réponse après écriture, puis reprendre. Vérifier les deux paires, les pas inchangés, les formules intermédiaires et la confirmation de non-cumul. Vérifier aussi un jour validé, une semaine clôturée et deux écritures concurrentes.
5. Valider le serveur avant la diffusion du client. L'ancien serveur refuse la colonne spéciale. La nouvelle interface garde alors un brouillon sans retomber sur des écritures successives. En cas de retour arrière, restaurer le client avant de retirer le gestionnaire.

## Limites des tests locaux

Les tests simulent les services Google. Le verrou coordonne les écritures applicatives qui l'utilisent. Une édition manuelle de la feuille reste possible pendant la préparation du lot. Les tests de navigateur utilisent des données fictives et une enveloppe statique locale. Le préchargement YouTube est indicatif, sans lecture automatique.

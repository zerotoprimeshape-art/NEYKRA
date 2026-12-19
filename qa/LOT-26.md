# NEYKRA V2 — Lot 26 : sauvegarde et reprise exacte

Candidat basé sur Coach 12 (48b1293). Aucun changement de Google Sheets ni d'Apps Script.

- Sauvegarde locale de saisies avant validation : Training (répétitions, charges, remarques), Tracking, aliment/quantité/note, formulaire de recette, mensurations S0 et jalons. Les réponses et le dernier champ du bilan conservent le mécanisme de brouillon existant. Les files de synchronisation du lot 25 demeurent la référence des écritures effectivement engagées.
- Compte et semaine isolés, reprise depuis l'accueil, dernier écran, séance/exercice/série et position quand pertinente. Les brouillons ne sont jamais renvoyés automatiquement lors de leur restauration. Vérifier la référence distante avant de reprendre, conserver les divergences au lieu d'écraser une valeur distante. En cas de quota local, avertissement.
- Accès : un refus d'opération secondaire reste un refus, et déclenche une vérification `tout` avant de conclure que le compte est invalide. Un refus de `tout` verrouille l'accès et efface les principaux caches de lecture ; les brouillons/file d'attente restent protégés par le compte. Réessai et saisie masquée de lien/code personnel disponibles. L'accueil pseudo ne peut apparaître qu'après confirmation d'accès principal ; aucun compte ni pseudo créé par le correctif. Aucune permission modifiée.

## Vérification
- 59 tests Node sans erreur (incluant les tests de version et de non-régression des lots antérieurs).
- 7 scénarios navigateur de reprise à 390 × 844 : fermeture/réouverture, Training, Tracking, Repas, recette, mesures S0/S24, isolation Alpha/Bravo. Validation explicite, aucun envoi à la restauration.
- 4 scénarios d'accès : refus secondaire avec compte valide, refus effectif de la lecture principale, réessai valide sans perte de brouillon, refus d'un lien externe. Données fictives exclusivement.
- Régressions lot 25 (8), hors ligne (10), reprise (7), autonomie (7), mensuel (5), maladie (7), Coach 12 (1366 × 768).

## Limites
Le stockage navigateur reste local, non chiffré par l'application et susceptible d'éviction ; ne pas effacer les données du navigateur. Les brouillons sont associés au jeton exact et à la semaine : pas de transfert automatique entre liens, appareils ou semaines. La position après rendu asynchrone n'est pas garantie pour tous les écrans. Les brouillons de fichiers photo/vidéo, de modales accessoires et des formulaires hors parcours principal ne sont pas persistés. Pas de test sur iPhone physique ni lecture/écriture des données client réelles. Le correctif UI ne réactive pas un jeton véritablement révoqué ; la fiche client Coach permet de vérifier le lien autorisé et le classeur lié. L'accès personnel de Jérôme doit être confirmé par lui via son lien, séparément des résultats sandbox.

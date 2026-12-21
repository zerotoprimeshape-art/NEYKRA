# NEYKRA Premium V3 — Contrat indicateurs v1 (lot 03)
Module indépendant, aucune écriture ni modification de l'interface en production. Toutes les valeurs de test sont fictives.

## Contrat et calcul
Entrée `calculer(tracking, semaine)` : réponse de lecture authentifiée et à jour, `ok:true`, semaine exacte (`sem` ou `semaine`), `champs[].c` codes colonnes, `v[j][i]` valeurs brutes, `validations[j] === true`. Sept jours maximum dans l'ordre du serveur. Aucun usage des valeurs formatées, aucun remplissage automatique. Si une colonne manque/est ambiguë, elle est indisponible. Les validations de Tracking sont distinctes de la validation des repas.

Sortie quatre objets `{valeur, brut, jours, total:7, unite, source, etat, exclusions, raison}`. Valeur null = tiret et état indisponible. Couverture spécifique à chaque métrique ; moyenne de chaque série disponible uniquement, arrondi final. Afficher X/7 jours ; aucune couronne calculée ici.

- **Sommeil :** AI (10 points/heure), vérifié avec AJ ou AK/AL si présents (horaires Sheets fractions de journée ou HH:mm[:ss]). Nuit franchissant minuit, durée >0 et <=18h (borne cohérente avec tendance existante) ; AI et durée doivent concorder à une minute près. Score de durée uniquement, aucune mesure clinique de la qualité. Brut conservé ; valeur affichée bornée à 100. 
- **Récupération :** AM énergie, AR sommeil ressenti, AS stress inverse. Trois valeurs 1–5 entières. 9*AM + 7*AR + 4*(6-AS) = formule maître non arrondie ×20. Minimum 20, maximum 100. Moyenne journalière, sans arrondi intermédiaire. Différence voulue : l'ancienne cellule hebdomadaire utilisait seulement le premier jour et arrondissait sur 5.
- **Activité :** P (pas renseignés), BO (estimation kcal pas avec poids de référence hebdomadaire), S/W/Z/AC (activité structurée) et paires Q/R, U/V, X/Y, AA/AB. AE/BP/BQ sont contrôles de cohérence si exposés ; ne pas multiplier ou sommer les agrégats hebdomadaires. Zéro explicite accepté, cellule vide pas égale à zéro, et BO=0 avec pas positifs refusé (poids éventuellement absent). Marche à plat = pas seulement. Si pas et sport sont positifs, le total n'est accepté que sur preuve serveur d'exclusion des pas du sport dans le compteur, jamais sur une supposition. Les jours sans recouvrement peuvent être calculés indépendamment. Si preuve absente, état indisponible pour le jour ; le détail devra mentionner les exclusions.
- **Dépense énergétique journalière estimée (programme, non mesure réelle) :** F31 (MB × coefficient NEAT + activités hebdomadaires planifiées /7) + F52 (cardio prévu) + BX (TEF des macros réellement renseignées ; BW doit être vrai, BJ >0, BK/BL/BM numériques non négatifs et BX cohérent avec 25% Prot, 7% Gluc, 2% Lip). Aucun ajout de F32, F33, activité journalisée, apport calorique, déficit, BY/BZ/CC/CD. Le plan est un instantané de la semaine et sa construction doit être attestée côté serveur (pas de réutilisation du CALCU courant pour une semaine historique). Une distinction pas/exercice réellement dépensés dans la DEJ n'est pas calculable à partir de ces agrégats ; ne pas l'annoncer comme dépense réelle mesurée. Nutrition et balance restent distinctes.

## Extension de lecture à confirmer / implémenter côté serveur
Optionnelle et additive sur la réponse tracking authentifiée, sans nouvel endpoint public :
```js
indicateursV3: {
  version: 1, semaine: 1,
  plan: {modele: 'CALCU_F31_F52_BX_V1', snapshotSemaine: true, composantsSansRecouvrement: true, f31: 2000, f52: 200},
  jours: [{pasHorsActivitesConfirmes: true}, /* autres jours, même ordre */]
}
```
Exemple fictif, pas un payload actuellement garanti. Les attributs de preuve ne doivent jamais être activés par défaut : le serveur doit établir un plan sans doublons pour cette semaine et, par jour, que le comptage des pas n'inclut pas les activités comptées. Si impossible, omettre la preuve. Aucune source actuelle n'établit cette exclusion. Vérifier la disponibilité réelle des champs BO, BW, BX et autres colonnes dans l'API ; les champs masqués de Google Sheets peuvent ne pas être exposés. Pas d'assurance de disponibilité sans validation du script propriétaire. L'accès aux semaines historiques exige un endpoint prenant en charge cette semaine ; le lecteur courant n'en invente pas. Un mismatch de semaine retourne indisponible.
 
`createReader().read({api,scope,semaine,isCurrent})` appelle la lecture tracking existante, dédoublonne seulement en vol pour le même scope+semaine+fonction, ignore les réponses tardives après changement ; appeler `invalidate()` sur modification Tracking, changement d'entité/semaine et déconnexion. Aucune persistance et aucune nouvelle requête au chargement du module. Intégration DOM, cycle de vie, chargement/rafraîchissement et éventuel nouveau contrat serveur à traiter avant activation lot04.

## Contrôles
`node qa/premium-v3-indicateurs.test.cjs` : cas zéro/1/3/7, valeurs manquantes et zéros, bornes, moyennes, incohérences, validation stricte, changement compte/semaine, requête en vol, invalidation et erreur réseau. Aucun appel au vrai serveur. Ne pas fusionner sans validation propriétaire. Tant que le script propriétaire et la preuve de non-recouvrement n'ont pas été vérifiés, ne pas annoncer les quatre indicateurs comme opérationnels en production.

## Compatibilité du contrat serveur natif (audit lecture seule)
Le handler Tracking du projet Apps Script propriétaire inspecté renvoie les validations et pasActivites par jour sur la semaine active. La confirmation native est acceptée uniquement avec requis et confirme strictement vrais et la signature exacte reconstruite à partir des pas, types, activités et durées courants. Aucun clic ni écriture de confirmation automatique. BO reste indispensable pour des pas positifs. Les colonnes masquées et la projection historique du plan ne sont pas garanties ; le serveur inspecté ne produit pas indicateursV3. La dépense demeure indisponible sans extension attestée. Inspection du code éditeur, non preuve du déploiement ni d'un payload authentifié.

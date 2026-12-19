# Lot 7 — Moteur des accomplissements

Source : feuille ÉVOLUTION TRAINING du template, cellules B15/B25/etc., score Epley = kg × (1 + reps / 30), charge positive, 5–15 répétitions incluses. Le record est une amélioration stricte du meilleur score de toutes les semaines précédentes ; les égalités, même départagées par une charge plus élevée dans le tableur, ne sont pas un record. La première mesure comparable constitue une référence. Une seule distinction record par exercice et séance.

| Type | Condition |
|---|---|
| Séance terminée | Toutes les séries renseignées, au moins une répétition réelle |
| Séance clôturée | Clôture volontaire confirmée par le serveur et au moins une série non vide avec répétitions positives |
| Record personnel | Score strictement supérieur à l'historique comparable |
| Charge améliorée | S-1, même position de série, charge supérieure et répétitions au moins égales ; sans PR sur cet exercice |
| Répétitions améliorées | S-1, même position de série, charge égale, plus de répétitions ; sans PR ni amélioration de charge sur cet exercice |
| Volume comparable amélioré | Séance complète, mêmes exercices comparables, même nombre de séries, charges et reps positives sur toutes les paires, somme kg × reps supérieure |

Les rapprochements nominaux ambigus et exercices assistés/délestés/élastiques sont exclus des calculs de progression. Pas de comparaison sur des séries absentes ou des semaines non comparables. Le volume porte sur les exercices appariés, pas sur les exercices éventuellement retirés du programme.

La notification locale attend la confirmation de la file d'écriture puis une nouvelle lecture authentifiée du logbook et de l'historique. Identifiants déterministes semaine/séance/type/exercice, registre local par compte ; aucune attribution de points, ni écriture côté serveur. Les notifications ne sont pas garanties uniques entre deux appareils, après effacement du stockage ou changement de jeton. L'interface récapitule les accomplissements ; les animations spécifiques sont réservées au lot 8.

Sandbox : qa/client.html?lot=7 (compte fictif A, semaine 8). Finir le deuxième exercice avec 12 répétitions à 45 kg ; deux records et une amélioration du volume comparable sont attendus. Tests : node qa/accomplissements.test.cjs puis node qa/test.cjs et les autres *.test.cjs.

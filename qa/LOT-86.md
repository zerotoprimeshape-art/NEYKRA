# NEYKRA — lot ergonomie, suivi et autonomie

## Première tranche (branche de préparation, pas de déploiement)
- Logbook : précédent/suivant à proximité des illustrations ; aucune substitution ; revenir sur les exercices non terminés sans modifier leur ordre programmé.
- Historique : dernière semaine exacte et écarts de répétitions/charge indépendants, non affichés si la correspondance est ambiguë.
- Écran : Wake Lock seulement pendant le Logbook visible et ouvert, libération à la sortie ; prise en charge selon navigateur.
- Disques : calcul du poids total par côté, barre libre olympique 20 kg incluse ; Smith/machine poids des disques seulement ; un seul support possible. Détection provisoire par libellé, type modifiable.
- Repas : copier le repas/jour de la veille ou plan du jour/7 jours ; même jour du plan par nom, repas vides seulement, pas de validation automatique ; file persistante existante, erreurs explicites. Le dimanche, veille de la semaine précédente non disponible via API actuelle. Copie séquentielle des aliments, pas de transaction serveur atomique ni du titre de recette. Une nouvelle API en lot serait préférable pour la rapidité et l'atomicité.
- Recette : partage en portions selon poids cuit, équivalence crue facultative, sans modifier la recette.
- Récapitulatif mensuel : blocs de quatre semaines réellement clôturées, animation existante réutilisée, pas de photo privée ni de statistiques inventées.
- 53 scénarios automatisés simulés : client A/B, coach, protections d'accès, données invalides, maintien des fonctions existantes.

## Suite spécifiée (non implémentée dans cette tranche)
1. Reprendre le script original du carnet : paliers réels dans EXERCICE, règles 5/7,5 % de progression et baisse de charge, répétitions cibles, montée en gamme et prise en compte des groupes déjà échauffés. Ne pas deviner les pourcentages, arrondis, RIR, calculs de série ou règles exactes ; récupérer les scripts liés au modèle, établir les cas de référence puis exposer les recommandations via l'API du Logbook. Aucune modification automatique des charges.
2. Actualisation du programme : diff entre deux versions validées par le coach, note d'explication et animation laboratoire/potion facultative, courte, sans flash, puis changements en texte clair. Le coach définit les objectifs, y compris horaires de sommeil personnalisés ; aucune adaptation nutritionnelle automatique.
3. Journée compliquée : signalement explicite et confirmation de réception, sans motif obligatoire ; notification dans « À traiter » coach avec statut à traiter/traité, respect de l'isolation des comptes et idempotence. Réponse empathique ; prochaines actions facultatives, aucune compensation et aucun programme modifié. Nécessite stockage/API serveur.
4. Biofeedback : tendances dans Progression et signal discret côté coach après plusieurs relevés comparables, pas sur une donnée isolée ; méthode et seuils à valider avec le coach, pas de diagnostic ni de recommandation automatique. Horaires de coucher/lever adaptés au rythme du client.
5. Photos : différer l'assistance au cadrage jusqu'au choix du parcours prise autonome (support téléphone, compte à rebours, vidéo) ou aidée ; références privées, pas d'envoi involontaire, aucune retouche morphologique.
6. Reprise après interruption : proposition à valider avant réalisation, sans perte de points ni rattrapage.
7. Pas d'agrandissement général des commandes sans validation ; conserver l'interface actuelle.
8. Assistant IA coach : projet ultérieur, base documentaire des formations autorisées, réponses avec sources, brouillons envoyés seulement après validation du coach au départ, confidentialité et transparence sur le rôle de l'IA. Aucun envoi autonome par défaut.
9. Principes UX transverses : divulgation progressive, contrôle/annulation, prévention des erreurs, reconnaissance plutôt que mémorisation, état système, effort minimal, priorisation Pareto, déclencheurs contextuels non coercitifs. Audit par parcours ; ne pas ajouter d'onglet fixe.

## Deuxième tranche
- Chargement : deux choix uniquement — machine/Smith (poids des disques) ou barre libre olympique 20 kg ; menu facultatif replié.
- Recette : photo locale de balance, lecture facultative uniquement si le navigateur expose le détecteur de texte, unité explicite et confirmation requise. Sinon transcription manuelle avec aperçu. Aucune photo envoyée ni stockée.
- Récapitulatif : compte des séances dont le volume est renseigné, volume enregistré, phases, semaines terminées. Aucun service d'IA ni génération distante. Export dépend des capacités du navigateur.
- Programme actualisé : comparaison de cibles explicites de deux semaines adjacentes, note automatique sans prétendre être un texte personnel du coach, petite animation de fiole, respect du mouvement réduit. Pas d'historique de versions ni de modification des objectifs.
- Récupération : comparaison du temps entre coucher et lever, début/fin de semaine, seulement avec au moins deux jours validés par période. Pas une mesure de sommeil ; pas encore d'alerte coach ni historique intersemaines.
- Retour : message après 72 heures sans ouverture de l'accueil sur cet appareil, compte vérifié et empreinte locale. Ne pénalise pas, n'infère pas une absence d'entraînement. 
- Photos : protocole existant vidéo et captures, cadrage du corps entier, distance, hauteur du nombril et éclairage stables ; pas d'assistant supplémentaire.
- Reste à réaliser avec le véritable backend : signalement journée compliquée dans À traiter côté coach, journal des versions du programme, objectifs horaires, tendances biofeedback historiques ; règles originales de progression et montée en gamme à récupérer sans les réinventer.
- Prototype du signalement explicite « Une journée compliquée ? » : UI client/coach et contrat mock, idempotence quotidienne et isolation des rôles testés. Uniquement dans la sandbox ; stockage en mémoire de la session de test (pas de partage entre onglets ni notification réelle). Ne pas activer en production avant adaptation de l'API authentifiée.

## Troisième tranche — progression / montée en gamme
- Règles retrouvées en lecture seule dans le code du modèle maître et dans TRAINING, colonnes AN/AP ; paramètres EXERCICE D/K/L/N/O.
- Confidentialité : aucun extrait du catalogue privé n'est publié. Le client lit uniquement les paramètres de l'exercice courant fournis par la réponse authentifiée du Logbook (ex.progression : pct, step, family, threshold). Contrat simulé uniquement à ce stade. Sans ces données, aucun calcul chiffré ni montée en gamme n'est affiché ; la direction de progression reste disponible quand les données de série sont valides. Une extension authentifiée du serveur est requise.
- Charge indicative immédiatement sous la série : moins que le minimum, baisse de 5 % ; dans la fourchette, répétitions ; haut de la fourchette, taux de l'exercice et au minimum un palier. On conserve le taux principal comme le script de clôture et on n'écrit jamais la charge conseillée dans les performances.
- Montée en gamme sur la charge maximale renseignée des six séries, avec seuil et famille du catalogue : 50 % × 6, 70 % × 3–5, 90 % × 1–2. Les séries approximatives hors seuil ou avec arrondis incohérents ne sont pas proposées. Si un exercice admissible précédent de la même famille a été effectivement renseigné, bloc replié et indication contextuelle ; possibilité de rouvrir. Aucun effet sur le chrono ou le tonnage.
- 67 scénarios simulés automatisés réussis. Aucun fichier client réel ni Apps Script modifié. Les nouvelles fonctions exigeant un backend réel ne sont pas activées en production. La suggestion de direction de progression sans chiffre est indépendante du backend.

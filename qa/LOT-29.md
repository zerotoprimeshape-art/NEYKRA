# Lot 29 — audit client et retouches
- Logbook : titre sur une ligne, priorité et état sur ligne distincte ; contours bleu, vert et orange ; récapitulatif compact.
- Activité : jauge visible et centrée ; bilan : huit cases compactes et précision ; bouton envoi désactivé pendant la lecture du bilan.
- Courses : nom neutre, case seule valide, retrait séparé, listes et catalogues repliables, rayon espacé.
- Chimie : sélecteurs accessibles, texte ajustable, réponses de fiches obsolètes ignorées ; caches physio, protocole, santé et outils propres au compte, pas de réutilisation des caches historiques non attribués. Contenus et formules inchangés.
- Tests : node --test qa/*.test.cjs ; node qa/test.cjs ; QA_CHROMIUM=... node qa/lot29.browser.cjs. Profils Alpha/Bravo fictifs, sept jours, 24 semaines, statut séances, restrictions et alertes ; autres tests de non-régression (accès, hors ligne, brouillons, reprise, synchronisation, autonomie, mensuel, bilan, maladie, UX28).
- Aucun test n'utilise la véritable API ou de véritables données. Le simulateur vérifie les contrats applicatifs, pas une écriture réelle dans Google Sheets. Aucun changement de code serveur ni de jetons.

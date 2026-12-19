# Vérification en deux étapes de NEYKRA Coach

Le module ajoute un code à six chiffres d’une application d’authentification après le jeton coach. La session dure au maximum six heures. Le portail client conserve son parcours actuel.

## Monter le pilote privé

1. Installer `CoachMfa.gs` dans une **copie privée** d’Apps Script. Appliquer le raccord indiqué dans `CoachMfa.patch` après la validation du jeton et du rôle. Utiliser uniquement des comptes et des fichiers fictifs.
2. Enregistrer une clé Base32 aléatoire de 32 caractères dans les propriétés privées du script, sous `COACH_MFA_FACTOR_` suivi de l’empreinte existante du jeton coach pilote. Appairer la même clé, en mode temporel, dans l’application d’authentification. Ne pas inscrire cette clé dans le dépôt, une URL, le journal ou un message.
3. Vérifier depuis le candidat Coach que le jeton pilote affiche le champ à six chiffres. Tester la connexion, la déconnexion et le retour après expiration. Vérifier qu’un client fictif garde son parcours et qu’un accès coach sans facteur ne peut ouvrir les routes coach lorsque le mode obligatoire est actif.
4. Laisser `COACH_MFA_OBLIGATOIRE` absent pendant le pilote. Pour passer au mode obligatoire, inventorier les accès coach, appairer les accès à garder, puis mettre la valeur `1`. Une valeur `1` impose la protection à tous les coachs. Un coach sans appairage ne peut plus accéder aux données.

En cas de téléphone perdu pendant le pilote, régénérer la clé depuis le compte Google propriétaire habilité et l’appairer sur le nouvel appareil. Un changement de clé rend les sessions émises avec la précédente inutilisables. Les sessions ne sont pas sauvegardées dans les copies Drive.

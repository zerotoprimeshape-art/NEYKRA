(function () {
  'use strict';
  var depot = 'https://github.com/zerotoprimeshape-art/NEYKRA';
  var chat = 'https://chatgpt.com/';
  var bibliotheque = 'https://chatgpt.com/library';
  var regles = 'https://api.github.com/repos/zerotoprimeshape-art/NEYKRA/rules/branches/main';

  var cleReprise = 'nk_securite_reprise';
  var coachLocal=window.NK_COACH_VAULT?.local||localStorage;
  var brouillonIncident = { zone: 'À identifier', description: '' };
  var references = [
    { cle: 'api', titre: 'Projet Apps Script', hote: 'script.google.com', chemin: /^\/(?:u\/\d+\/)?home\/projects\/[\w-]+(?:\/edit)?$/ },
    { cle: 'principal', titre: 'Sauvegardes du Drive principal', hote: 'drive.google.com', chemin: /^\/drive\/(?:u\/\d+\/)?folders\/[\w-]+$/ },
    { cle: 'secours', titre: 'Sauvegardes du Drive de secours', hote: 'drive.google.com', chemin: /^\/drive\/(?:u\/\d+\/)?folders\/[\w-]+$/ },
    { cle: 'carnet', titre: 'Carnet privé des accès (PDF)', hote: 'drive.google.com', chemin: /^\/file\/d\/[-\w]+\/view$/ },
    { cle: 'conversation', titre: 'Conversation Work de secours', hote: 'chatgpt.com', chemin: /^\/(?:g\/[\w-]+\/)?c\/[\w-]+$/ }
  ];

  function adresse(valeur, reference) {
    try {
      var u = new URL(valeur);
      if (u.origin === 'https://' + reference.hote && reference.chemin.test(u.pathname) && !u.username && !u.password) {
        return u.origin + u.pathname;
      }
    } catch (e) {}
    return '';
  }

  function lireReprise() {
    try { return JSON.parse(coachLocal.getItem(cleReprise)) || {}; }
    catch (e) { return {}; }
  }

  function blocReprise() {
    return '<section class="card nk-sec"><form class="nk-sec" data-rec-incident>' +
      '<h2>Signaler un incident</h2>' +
      '<label>Où est le problème ? <select class="md-champ" name="zone">' +
      '<option>À identifier</option><option>Espace coach</option><option>Espace client</option>' +
      '<option>Les deux espaces</option><option>Sauvegarde ou publication</option></select></label>' +
      '<label>Qu’est-ce qui s’est passé ? <textarea class="md-champ" name="description" rows="3" maxlength="1500" placeholder="Indique l’écran, ton action et le message affiché."></textarea></label>' +
      '<button class="p" type="submit">Copier le message et ouvrir ChatGPT</button>' +
      '<details><summary>Préparer une conversation Work de secours</summary>' +
      '<p class="lib">Ouvre un nouveau chat, choisis Work et colle le dossier préparé. Ensuite, enregistre le lien de la conversation dans « Mes liens privés ».</p>' +
      '<button class="s" type="submit" value="initialiser">Copier le dossier et ouvrir un nouveau chat</button></details></form>' +
      lien(chat, 'Ouvrir un nouveau chat') +
      '<p class="lib" data-rec-statut role="status"></p>' +
      '<textarea class="md-champ" data-rec-texte aria-label="Message de reprise à copier" readonly hidden></textarea>' +
      aide('Le message reprend ce que tu as saisi, l’heure et les liens déjà enregistrés. Dans le nouveau chat, choisis Work puis colle-le.') +
      '<details><summary>Ouvrir les liens et PDF de reprise</summary><div class="nk-sec">' +
      lien(depot, 'Ouvrir le dépôt GitHub') +
      lien(depot + '/deployments', 'Voir les publications') +
      '<a class="s" download href="Guide-reprise-NEYKRA.pdf">Télécharger le guide de reprise (PDF)</a>' +
      '<a class="s" download="Fiche-incident-NEYKRA.pdf" href="Fiche-incident-NEYKRA.pdf?v=2">Télécharger la fiche incident (PDF)</a>' +
      '<div class="nk-sec" data-rec-liens></div></div></details>' +
      '<details><summary>Mes liens privés sur cet appareil</summary><form class="nk-sec" data-rec-form>' +
      '<p class="lib">Ces liens sont enregistrés uniquement dans ce navigateur.</p>' +
      references.map(function (r) {
        return '<label>' + r.titre + '<input class="md-champ" type="url" name="' + r.cle + '" autocomplete="off"></label>';
      }).join('') +
      '<button class="s" type="submit">Enregistrer mes liens</button><p class="lib" data-rec-form-statut role="status"></p></form></details></section>';
  }

  function lierReprise(vue) {
    var form = vue.querySelector('[data-rec-form]');
    var incident = vue.querySelector('[data-rec-incident]');
    var liens = vue.querySelector('[data-rec-liens]');
    var texte = vue.querySelector('[data-rec-texte]');
    var statut = vue.querySelector('[data-rec-statut]');
    var configuration = lireReprise();
    var champZone = incident.elements.namedItem('zone');
    var champDescription = incident.elements.namedItem('description');
    champZone.value = brouillonIncident.zone;
    champDescription.value = brouillonIncident.description;
    incident.oninput = function () {
      brouillonIncident.zone = champZone.value;
      brouillonIncident.description = champDescription.value;
    };
    function actualiser() {
      var acces = references.map(function (r) {
        var url = adresse(configuration[r.cle], r);
        return url ? lien(url, r.titre) : '';
      }).join('');
      var carnet = references.find(function (r) { return r.cle === 'carnet'; });
      if (!adresse(configuration.carnet, carnet)) {
        acces += '<p class="lib">Dans la bibliothèque ChatGPT, cherche « Acces-prives-NEYKRA.pdf ».</p>' +
          lien(bibliotheque, 'Retrouver le carnet privé dans ma bibliothèque');
      }
      liens.innerHTML = acces;
    }
    references.forEach(function (r) { form.elements.namedItem(r.cle).value = adresse(configuration[r.cle], r); });
    actualiser();
    form.onsubmit = async function (event) {
      event.preventDefault();
      var resultat = form.querySelector('[data-rec-form-statut]');
      var nouvelle = {};
      for (var r of references) {
        var valeur = form.elements.namedItem(r.cle).value.trim();
        var url = adresse(valeur, r);
        if (valeur && !url) {
          resultat.textContent = 'Vérifie le lien « ' + r.titre + ' ».';
          return;
        }
        if (url) nouvelle[r.cle] = url;
      }
      try {
        await coachLocal.setItem(cleReprise, JSON.stringify(nouvelle));
        configuration = nouvelle;
        actualiser();
        resultat.textContent = 'Liens privés enregistrés sur cet appareil.';
      } catch (e) {
        resultat.textContent = 'Ce navigateur ne permet pas de garder les liens.';
      }
    };
    incident.onsubmit = async function (event) {
      event.preventDefault();
      var bouton = event.submitter || incident.querySelector('button');
      var initialiser = bouton.value === 'initialiser';
      var referenceChat = references.find(function (r) { return r.cle === 'conversation'; });
      var conversation = !initialiser && adresse(configuration.conversation, referenceChat);
      var destination = conversation || chat;
      var zone = champZone.value;
      var description = champDescription.value.trim().replace(/https?:\/\/[^\s]+/gi, function (url) {
        return url.split(/[?#]/)[0];
      });
      var date = new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Paris'
      }).format(new Date());
      var acces = references.map(function (r) {
        var url = adresse(configuration[r.cle], r);
        return url ? r.titre + ' - ' + url : '';
      }).filter(Boolean);
      var contexte = [
        'NEYKRA comprend un portail client et un espace coach, publiés sur GitHub Pages depuis le dépôt ci-dessous. Le serveur NEKRA API est un déploiement Google Apps Script distinct du script lié au template. Les données sont dans Google Sheets et Drive.',
        'Les deux dossiers de sauvegarde ont reçu une copie du code publié, de l’API, du classeur Intelligence centrale, du sandbox et du template maître. La copie du Drive de secours appartient au second compte. Vérifie la date et le contenu du dernier point avant de restaurer. Les déclencheurs, les autorisations, les propriétés du serveur et les fichiers clients doivent être vérifiés séparément.'
      ];
      var introduction = initialiser ? [
        'Dossier permanent de secours NEYKRA - à garder pour un futur incident',
        'Je veux utiliser cette conversation quand NEYKRA rencontre un incident. Pour l’instant, confirme que le dossier de référence est disponible dans ce fil. Attends un signalement précis avant d’effectuer une intervention.',
        ...contexte
      ] : [
        'Incident NEYKRA - intervention avec Work',
        'Signalé le ' + date + ' (heure de Paris)',
        'Zone concernée - ' + zone,
        'Ce que je constate - ' + (description || 'Je n’ai pas encore précisé les symptômes.'),
        ...contexte
      ];
      texte.value = [
        ...introduction,
        'Lors d’un incident, vérifie le portail, les derniers déploiements et le serveur Google. Identifie la cause et la dernière version fonctionnelle. Préserve les données et teste en sandbox avant toute restauration ou republication.',
        'Si les accès de ce chat suffisent, fais le diagnostic directement. Demande-moi uniquement une autorisation précise si elle est indispensable. Ne me demande pas de transmettre une clé ni un code de connexion.',
        '',
        'Dépôt GitHub - ' + depot,
        'Publications - ' + depot + '/deployments',
        'Application coach - ' + new URL('coach.html', location.href).href,
        'Guide de reprise - ' + new URL('Guide-reprise-NEYKRA.pdf', location.href).href,
        ...acces,
        'Si les liens privés manquent, retrouve Acces-prives-NEYKRA.pdf dans ma bibliothèque ChatGPT.'
      ].join('\n');
      bouton.disabled = true;
      try {
        await navigator.clipboard.writeText(texte.value);
        texte.hidden = true;
        statut.textContent = conversation ? 'Message copié. Colle-le dans la conversation de secours.' : 'Message copié. Dans le nouveau chat, choisis Work et colle-le.';
      } catch (e) {
        texte.hidden = false;
        texte.focus();
        texte.select();
        statut.textContent = 'Copie le texte sélectionné, puis utilise « Ouvrir un nouveau chat ».';
        return;
      } finally {
        bouton.disabled = false;
      }
      window.open(destination, '_blank', 'noopener,noreferrer');
    };
  }

  function lien(url, titre) {
    return '<a class="s" target="_blank" rel="noopener noreferrer" href="' + url + '">' + titre + '</a>';
  }

  function aide(texte) {
    return '<details><summary>À quoi ça sert ?</summary><p class="lib">' + texte + '</p></details>';
  }

  function afficher(autorise) {
    if (!autorise) return '<h1>Sécurité</h1><p class="lib">Validation de l’accès coach en cours ou indisponible.</p>';
    return '<h1>Sécurité</h1>' + blocReprise() +
      '<section class="card nk-sec"><button class="p" type="button" data-sec="regles">Vérifier la protection du code</button>' +
      '<p class="lib" data-sec-etat="regles" role="status"></p>' +
      aide('Vérifie que GitHub bloque la suppression et l’écrasement de la branche principale.') + '</section>' +
      '<section class="card nk-sec">' + lien(depot + '/archive/refs/heads/main.zip', 'Télécharger une copie du code') +
      aide('Télécharge la version actuelle du code. Cette copie contient uniquement le code actuel.') + '</section>' +
      '<section class="card nk-sec">' + lien(depot + '/security', 'Voir les alertes de sécurité') +
      aide('Ouvre les alertes GitHub concernant le code, les dépendances et les clés exposées.') + '</section>' +
      '<section class="card nk-sec"><button class="s" type="button" data-sec="sortie">Se déconnecter de cet appareil</button>' +
      aide('Retire l’accès coach de ce navigateur et vide son cache vidéo. Les autres appareils restent connectés.') + '</section>';
  }

  async function verifier() {
    var controle = new AbortController();
    var limite = setTimeout(function () { controle.abort(); }, 8000);
    try {
      var reponse = await fetch(regles, { cache: 'no-store', credentials: 'omit', signal: controle.signal });
      if (!reponse.ok) throw new Error('GitHub indisponible');
      var liste = await reponse.json();
      if (!Array.isArray(liste)) throw new Error('Réponse GitHub inattendue');
      var actives = new Set(liste.map(function (regle) { return regle.type; }));
      if (actives.has('deletion') && actives.has('non_fast_forward')) {
        return 'Protections actives. GitHub bloque la suppression et l’écrasement de la branche principale.';
      }
      return 'Protection incomplète. Vérifie les règles dans GitHub.';
    } finally {
      clearTimeout(limite);
    }
  }

  function lier(vue, deconnecter) {
    var statut = vue.querySelector('[data-sec-etat="regles"]');
    var bouton = vue.querySelector('[data-sec="regles"]');
    if (!bouton) return;
    lierReprise(vue);
    bouton.onclick = async function () {
      bouton.disabled = true;
      statut.textContent = 'Vérification en cours…';
      try {
        statut.textContent = await verifier();
      } catch (e) {
        statut.textContent = 'GitHub n’a pas pu être vérifié. Réessaie dans un instant.';
      } finally {
        bouton.disabled = false;
      }
    };
    vue.querySelector('[data-sec="sortie"]').onclick = deconnecter;
  }

  window.NK_SECURITE_COACH = { afficher: afficher, lier: lier };
})();

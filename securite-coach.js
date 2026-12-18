(function () {
  'use strict';
  var depot = 'https://github.com/zerotoprimeshape-art/NEYKRA';
  var regles = 'https://api.github.com/repos/zerotoprimeshape-art/NEYKRA/rules/branches/main';

  var cleReprise = 'nk_securite_reprise';
  var references = [
    { cle: 'api', titre: 'Projet Apps Script', hote: 'script.google.com', chemin: /^\/(?:u\/\d+\/)?home\/projects\/[\w-]+(?:\/edit)?$/ },
    { cle: 'principal', titre: 'Sauvegardes du Drive principal', hote: 'drive.google.com', chemin: /^\/drive\/(?:u\/\d+\/)?folders\/[\w-]+$/ },
    { cle: 'secours', titre: 'Sauvegardes du Drive de secours', hote: 'drive.google.com', chemin: /^\/drive\/(?:u\/\d+\/)?folders\/[\w-]+$/ },
    { cle: 'carnet', titre: 'Carnet privé des accès (PDF)', hote: 'drive.google.com', chemin: /^\/file\/d\/[-\w]+\/view$/ }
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
    try { return JSON.parse(localStorage.getItem(cleReprise)) || {}; }
    catch (e) { return {}; }
  }

  function blocReprise() {
    return '<section class="card nk-sec"><button class="p" type="button" data-rec-copier>Copier les infos de dépannage</button>' +
      '<p class="lib" data-rec-statut role="status"></p>' +
      '<textarea class="md-champ" data-rec-texte aria-label="Infos de dépannage à copier" readonly hidden></textarea>' +
      aide('Prépare les liens à envoyer dans ta conversation avec Work, sans inclure ton code coach.') +
      '<details><summary>Ouvrir les liens et PDF de reprise</summary><div class="nk-sec">' +
      lien(depot, 'Ouvrir le dépôt GitHub') +
      lien(depot + '/deployments', 'Voir les publications') +
      '<a class="s" download href="Guide-reprise-NEYKRA.pdf">Télécharger le guide de reprise (PDF)</a>' +
      '<a class="s" download href="Fiche-incident-NEYKRA.pdf">Télécharger la fiche incident (PDF)</a>' +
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
    var liens = vue.querySelector('[data-rec-liens]');
    var texte = vue.querySelector('[data-rec-texte]');
    var statut = vue.querySelector('[data-rec-statut]');
    var configuration = lireReprise();
    function actualiser() {
      liens.innerHTML = references.map(function (r) {
        var url = adresse(configuration[r.cle], r);
        return url ? lien(url, r.titre) : '';
      }).join('') || '<p class="lib">Les accès privés se renseignent dans « Mes liens privés sur cet appareil ».</p>';
    }
    references.forEach(function (r) { form.elements.namedItem(r.cle).value = adresse(configuration[r.cle], r); });
    actualiser();
    form.onsubmit = function (event) {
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
        localStorage.setItem(cleReprise, JSON.stringify(nouvelle));
        configuration = nouvelle;
        actualiser();
        resultat.textContent = 'Liens privés enregistrés sur cet appareil.';
      } catch (e) {
        resultat.textContent = 'Ce navigateur ne permet pas de garder les liens.';
      }
    };
    vue.querySelector('[data-rec-copier]').onclick = async function () {
      var acces = references.map(function (r) {
        var url = adresse(configuration[r.cle], r);
        return url ? r.titre + ' - ' + url : '';
      }).filter(Boolean);
      texte.value = [
        'Incident NEYKRA - à transmettre à Work',
        'Vérifie la panne, retrouve la dernière version fonctionnelle et prépare une reprise testée.',
        'Dépôt GitHub - ' + depot,
        'Publications - ' + depot + '/deployments',
        'Application coach - ' + new URL('coach.html', location.href).origin + location.pathname,
        'Guide de reprise - ' + new URL('Guide-reprise-NEYKRA.pdf', location.href).href,
        ...acces,
        'Incident observé - à compléter'
      ].join('\n');
      try {
        await navigator.clipboard.writeText(texte.value);
        texte.hidden = true;
        statut.textContent = 'Infos copiées. Colle-les dans la conversation avec Work.';
      } catch (e) {
        texte.hidden = false;
        texte.focus();
        texte.select();
        statut.textContent = 'Copie le texte sélectionné et colle-le dans la conversation avec Work.';
      }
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

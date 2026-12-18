(function () {
  'use strict';
  var depot = 'https://github.com/zerotoprimeshape-art/NEYKRA';
  var regles = 'https://api.github.com/repos/zerotoprimeshape-art/NEYKRA/rules/branches/main';

  function lien(url, titre) {
    return '<a class="s" target="_blank" rel="noopener noreferrer" href="' + url + '">' + titre + '</a>';
  }

  function aide(texte) {
    return '<details><summary>À quoi ça sert ?</summary><p class="lib">' + texte + '</p></details>';
  }

  function afficher(autorise) {
    if (!autorise) return '<h1>Sécurité</h1><p class="lib">Validation de l’accès coach en cours ou indisponible.</p>';
    return '<h1>Sécurité</h1>' +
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

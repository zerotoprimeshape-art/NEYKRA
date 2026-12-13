(function () {
  'use strict';

  var modes = [
    ['tous', 'Tous les aliments'], ['favoris', 'Favoris'],
    ['utilises', 'Aliments récemment utilisés'], ['recherches', 'Recherches récentes']
  ];
  var normaliser = function (valeur) {
    return valeur.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  };
  var options = modes.map(function (mode) { return '<option value="' + mode[0] + '">' + mode[1] + '</option>'; }).join('');
  var erreurs = {
    DOUBLON: 'Un aliment portant ce nom existe déjà.',
    NOM: 'Indique un nom valide, de 2 à 120 caractères.',
    QUANTITE: 'Indique une quantité de référence supérieure à zéro.',
    NUTRITION: 'Vérifie les valeurs nutritionnelles et la quantité de référence.'
  };

  function ouvrir(config) {
    var focusPrecedent = document.activeElement;
    var dialogue = document.createElement('dialog');
    dialogue.className = 'nk-aliments';
    dialogue.setAttribute('aria-label', 'Choisir un aliment');
    dialogue.innerHTML =
      '<div class="nk-aliments-entete"><h2>Choisir un aliment</h2><button class="s" data-fermer type="button">Fermer</button></div>' +
      '<div data-liste><label>Afficher<select>' + options + '</select></label>' +
      '<label>Rechercher un aliment<input placeholder="Ex. pomme, poulet, autoroute" data-recherche maxlength="100" type="search" autocomplete="off"></label>' +
      '<button class="s" data-creer type="button">＋ Créer un aliment</button><div data-resultats></div></div>' +
      '<form hidden><label>Nom<input name="nom" required maxlength="120"></label>' +
      '<label>Quantité de référence (g ou ml)<input name="reference" inputmode="decimal" value="100" required></label>' +
      '<p class="lib">Saisis les valeurs correspondant à cette quantité, comme sur l’étiquette.</p>' +
      '<div class="nk-aliments-champs"><label>Calories (kcal)<input name="kcal" inputmode="decimal" required></label>' +
      '<label>Protéines (g)<input name="proteines" inputmode="decimal" required></label>' +
      '<label>Glucides (g)<input name="glucides" inputmode="decimal" required></label>' +
      '<label>Lipides (g)<input name="lipides" inputmode="decimal" required></label>' +
      '<label>Fibres (g, facultatif)<input name="fibres" inputmode="decimal"></label></div>' +
      '<div class="nk-aliments-entete"><button class="s" data-retour type="button">Retour</button>' +
      '<button class="p" type="submit">Créer et sélectionner</button></div></form>' +
      '<p class="lib" data-message role="status"></p>';
    document.body.append(dialogue);

    var input = dialogue.querySelector('[data-recherche]');
    var select = dialogue.querySelector('select');
    var liste = dialogue.querySelector('[data-liste]');
    var resultats = dialogue.querySelector('[data-resultats]');
    var message = dialogue.querySelector('[data-message]');
    var formulaire = dialogue.querySelector('form');
    var profil = { favoris: [], utilises: [], recherches: [] };
    var pret = false, chargement = false, minuterie, revision = 0, enregistrement = false, recherches = Promise.resolve();
    var api = function (operation, parametres) {
      return config.api(Object.assign({ a: 'aliments_perso', operation: operation }, parametres));
    };

    function basculerFormulaire(ouvrirFormulaire) {
      liste.hidden = ouvrirFormulaire;
      formulaire.hidden = !ouvrirFormulaire;
      if (ouvrirFormulaire) {
        clearTimeout(minuterie);
        revision++;
        formulaire.elements.nom.value = input.value.trim();
        formulaire.elements.nom.focus();
      } else {
        actualiser();
        input.focus();
      }
      message.textContent = '';
    }

    function choisir(nom) {
      dialogue.close();
      config.choisir(nom);
    }

    function afficher(noms, navigation) {
      resultats.replaceChildren();
      var terme = normaliser(input.value);
      var filtres = terme ? noms.filter(function (nom) {
        return terme.split(/\s+/).every(function (mot) { return normaliser(nom).includes(mot); });
      }) : noms;
      if (select.value === 'tous') filtres = noms;
      if (!filtres.length) {
        var vide = document.createElement('p');
        vide.className = 'lib';
        vide.textContent = { favoris: 'Aucun favori à afficher.', utilises: 'Aucun aliment utilisé à afficher.',
          recherches: 'Aucune recherche récente.', tous: 'Aucun résultat.' }[select.value];
        resultats.append(vide);
        return;
      }
      filtres.forEach(function (nom) {
        var ligne = document.createElement('div');
        ligne.className = 'nk-aliments-ligne';
        var bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.textContent = nom;
        bouton.onclick = function () {
          if (!navigation) { choisir(nom); return; }
          select.value = 'tous';
          input.value = nom;
          actualiser();
        };
        ligne.append(bouton);
        if (!navigation) {
          var coeur = document.createElement('button');
          coeur.type = 'button';
          coeur.className = 'nk-aliments-coeur';
          function peindre() {
            var estFavori = profil.favoris.includes(nom);
            coeur.textContent = estFavori ? '♥' : '♡';
            coeur.setAttribute('aria-pressed', String(estFavori));
            coeur.setAttribute('aria-label', (estFavori ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + nom);
          }
          peindre();
          coeur.disabled = !pret;
          coeur.onclick = async function () {
            if (chargement) return;
            chargement = true;
            coeur.disabled = true;
            var actif = !profil.favoris.includes(nom);
            try {
              profil.favoris = (await api('favori', { aliment: nom, actif: actif })).profil.favoris;
              message.textContent = '';
              if (select.value === 'favoris') afficher(profil.favoris, false);
              else peindre();
            } catch (e) {
              message.textContent = 'Le favori n’a pas pu être enregistré.';
            } finally { chargement = false; coeur.disabled = false; }
          };
          ligne.append(coeur);
        }
        resultats.append(ligne);
      });
    }

    function actualiser() {
      clearTimeout(minuterie);
      var courant = ++revision;
      var mode = select.value;
      var q = input.value.trim();
      message.textContent = '';
      if (mode !== 'tous') {
        afficher(profil[mode], mode === 'recherches');
        return;
      }
      resultats.replaceChildren();
      if (q.length === 1) {
        message.textContent = 'Saisis au moins deux caractères.';
        return;
      }
      minuterie = setTimeout(async function () {
        try {
          var r = await api('chercher', { q: q });
          if (courant !== revision || !dialogue.open) return;
          afficher(r.res || [], false);
          if (r.plus) message.textContent = 'Affine ta recherche pour voir d’autres résultats.';
          if (q) recherches = recherches.then(function () { return api('recherche', { q: q }); })
            .then(function (rep) {
              profil.recherches = rep.profil.recherches;
              if (dialogue.open && select.value === 'recherches') afficher(profil.recherches, true);
            }).catch(function () {});
        } catch (e) {
          if (courant === revision) message.textContent = 'Recherche indisponible. Réessaie dans un instant.';
        }
      }, q ? 500 : 0);
    }

    dialogue.querySelector('[data-fermer]').onclick = function () { if (!enregistrement) dialogue.close(); };
    dialogue.querySelector('[data-creer]').onclick = function () { basculerFormulaire(true); };
    dialogue.querySelector('[data-retour]').onclick = function () { if (!enregistrement) basculerFormulaire(false); };
    dialogue.addEventListener('cancel', function (e) { if (enregistrement) e.preventDefault(); });
    dialogue.addEventListener('close', function () {
      clearTimeout(minuterie);
      dialogue.remove();
      if (focusPrecedent && document.contains(focusPrecedent) && !document.activeElement?.matches('input')) focusPrecedent.focus();
    });
    input.oninput = actualiser;
    select.onchange = function () {
      input.value = '';
      actualiser();
    };
    formulaire.onsubmit = async function (e) {
      e.preventDefault();
      if (enregistrement) return;
      var bouton = formulaire.querySelector('[type=submit]');
      var donnees = Object.fromEntries(new FormData(formulaire));
      enregistrement = true;
      bouton.disabled = true;
      message.textContent = 'Enregistrement…';
      try {
        var r = await api('creer', donnees);
        choisir(r.nom);
      } catch (err) {
        message.textContent = erreurs[String(err.err || err.message || err)] || 'Création impossible. Réessaie dans un instant.';
      } finally {
        enregistrement = false;
        bouton.disabled = false;
      }
    };
    dialogue.showModal();
    input.focus();
    actualiser();
    api('lire').then(function (r) {
      profil.favoris = r.profil.favoris;
      profil.utilises = r.profil.utilises;
      if (!profil.recherches.length) profil.recherches = r.profil.recherches;
      pret = true;
      if (dialogue.open && !liste.hidden) {
        if (select.value === 'tous') {
          resultats.querySelectorAll('.nk-aliments-coeur').forEach(function (coeur) {
            var nom = coeur.previousElementSibling.textContent;
            var estFavori = profil.favoris.includes(nom);
            coeur.textContent = estFavori ? '♥' : '♡';
            coeur.setAttribute('aria-pressed', String(estFavori));
            coeur.setAttribute('aria-label', (estFavori ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + nom);
            coeur.disabled = false;
          });
        } else afficher(profil[select.value], select.value === 'recherches');
      }
    }).catch(function () { if (dialogue.open && !message.textContent) message.textContent = 'Favoris et historiques indisponibles pour le moment.'; });
  }

  var style = document.createElement('style');
  style.textContent =
    '.nk-aliments{box-sizing:border-box;width:min(100%,520px);max-width:100%;margin:auto auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:88dvh;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0;font:inherit}' +
    '.nk-aliments::backdrop{background:rgba(0,0,0,.68)}.nk-aliments [hidden]{display:none!important}.nk-aliments h2{margin:0;font-size:1.15rem}' +
    '.nk-aliments-entete{display:flex;align-items:center;justify-content:space-between;gap:12px}.nk-aliments label{display:block;margin:10px 0;font-size:.92em}' +
    '.nk-aliments label input,.nk-aliments label select{box-sizing:border-box;width:100%;min-height:44px;margin:4px 0 0;padding:8px 10px;background:var(--card2);border:1px solid var(--line);border-radius:10px;color:var(--txt);font:inherit;font-size:16px}' +
    '.nk-aliments-champs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.nk-aliments [data-resultats]{margin-top:10px}' +
    '.nk-aliments-ligne{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin-bottom:6px}.nk-aliments-ligne button{padding:9px 10px;text-align:left;overflow-wrap:anywhere;min-height:44px;background:var(--card2);border:1px solid var(--line);border-radius:10px;color:var(--txt);font:inherit}' +
    '.nk-aliments-ligne .nk-aliments-coeur{min-width:44px;text-align:center;font-size:1.3em}.nk-aliments-coeur[aria-pressed=true]{color:#ff8792}.nk-aliments [data-message]:empty{display:none}';
  document.head.append(style);
  window.NK_ALIMENTS = { ouvrir: ouvrir };
})();

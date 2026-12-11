(function () {
  'use strict';
  var CLE = 'nk_coach_gestion_v1';
  var offres = {
    ligne: { nom: 'Accompagnement en ligne', mode: 'mensuel', duree: 6 },
    p1: { nom: 'Présentiel · séance à l’unité', mode: 'unique', duree: 1, seances: 1, prix: 70 },
    p2: { nom: 'Présentiel · 2 séances par mois', mode: 'mensuel', duree: 1, seances: 2, prix: 120 },
    p4: { nom: 'Présentiel · 4 séances par mois', mode: 'mensuel', duree: 1, seances: 4, prix: 200 },
    training: { nom: 'Programmation d’entraînement seule', mode: 'unique', duree: 1, prix: 119 },
    repas: { nom: 'Plan alimentaire sur 7 jours', mode: 'unique', duree: 1, prix: 100 }
  };
  var moyens = ['Espèces', 'GoCardless', 'Stripe', 'Carte cadeau Carrefour', 'Carte cadeau TotalEnergies', 'Virement', 'Autre'];
  var formulaires = {
    trois: { nom: 'Bilan de satisfaction à 3 mois', questions: ['Depuis le début, qu’est-ce qui a le plus changé pour toi ?', 'Qu’est-ce qui t’a le plus aidé et pourquoi ?', 'Qu’est-ce qui pourrait être plus simple pour la suite ?'] },
    presentiel: { nom: 'Retour sur les séances en présentiel', questions: ['Qu’est-ce que les séances t’ont aidé à comprendre ou à faire différemment ?', 'Quel exercice ou conseil t’a le plus marqué ?', 'Qu’aimerais-tu travailler la prochaine fois ?'] },
    fin: { nom: 'Bilan de fin de coaching', questions: ['Quel était ton point de départ ?', 'Quels résultats ou habitudes retiens-tu ?', 'Qu’est-ce que tu améliorerais dans l’accompagnement ?'] }
  };
  var etat, erreur = '';

  function lire() {
    try {
      return JSON.parse(localStorage.getItem(CLE) || 'null') || { dossiers: [], liens: {}, envois: {} };
    } catch (e) {
      erreur = 'Les données locales sont illisibles ou le stockage est indisponible.';
      return { dossiers: [], liens: {}, envois: {} };
    }
  }

  function enregistrer(changer) {
    var suivant = JSON.parse(JSON.stringify(etat));
    changer(suivant);
    try {
      localStorage.setItem(CLE, JSON.stringify(suivant));
      etat = suivant;
      erreur = '';
    } catch (e) { erreur = 'Enregistrement impossible sur cet appareil.'; }
  }

  function dateLocale() {
    var d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function apresMois(iso, n) {
    var elements = iso.split('-').map(Number);
    var fin = new Date(Date.UTC(elements[0], elements[1] + n, 0));
    return new Date(Date.UTC(fin.getUTCFullYear(), fin.getUTCMonth(), Math.min(elements[2], fin.getUTCDate()))).toISOString().slice(0, 10);
  }

  function dateFr(iso) { return iso.split('-').reverse().join('/'); }
  function euros(c) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(c / 100); }
  function presentiel(d) { return Boolean(offres[d.offre].seances); }
  function nom(d) { return d.prenom + (d.nom ? ' ' + d.nom : ''); }
  function cleClient(d) { return d.ref || d.id; }
  function cleRappel(client, type, cycle) { return [client, type, cycle || 'manuel'].join('|'); }
  function statutEnvoi(cle) { return etat.envois[cle] || ''; }

  function echeances(d, aujourd) {
    if (d.mode === 'unique') return [d.debut];
    var dates = [];
    var limite = d.renouvelable ? 1200 : d.duree;
    for (var i = 1; i <= limite; i++) {
      var date = apresMois(d.debut, i);
      dates.push(date);
      if (date > aujourd && (d.renouvelable || i === d.duree)) break;
    }
    return dates;
  }

  function rappels(aujourd) {
    var dates = [];
    var seances = {};
    etat.dossiers.forEach(function (d) {
      var client = cleClient(d);
      if (presentiel(d)) {
        if (!seances[client]) seances[client] = { d: d, dates: [] };
        seances[client].dates = seances[client].dates.concat(d.seances.filter(function (s) { return s.date <= aujourd; }).map(function (s) { return s.date; }));
      }
      if (d.offre !== 'ligne') return;
      var trois = apresMois(d.debut, 3);
      if ((d.duree >= 3 || d.renouvelable) && trois <= aujourd) dates.push({ d: d, type: 'trois', date: trois, cle: cleRappel(client, 'trois', d.id) });
      var fin = apresMois(d.debut, d.duree);
      if (!d.renouvelable && fin <= aujourd) dates.push({ d: d, type: 'fin', date: fin, cle: cleRappel(client, 'fin', d.id) });
    });
    Object.keys(seances).forEach(function (client) {
      var item = seances[client], date = item.dates.sort()[2];
      if (date) dates.push({ d: item.d, type: 'presentiel', date: date, cle: cleRappel(client, 'presentiel', '3-seances') });
    });
    return dates.filter(function (r) { return !statutEnvoi(r.cle); }).sort(function (a, b) { return a.date.localeCompare(b.date); });
  }

  function titre(s) { return '<h1>' + s + '</h1><p class="lib">Données enregistrées dans ce navigateur sur cet appareil.</p>'; }
  function options(liste, valeur, esc) {
    return liste.map(function (item) { return '<option value="' + esc(item[0]) + '"' + (item[0] === valeur ? ' selected' : '') + '>' + esc(item[1]) + '</option>'; }).join('');
  }

  function paiements(clients, esc) {
    var aujourd = dateLocale();
    var h = titre('Paiements') + '<div data-g-erreur class="lib" role="status">' + esc(erreur) + '</div>';
    h += '<details class="card"><summary>Ajouter un suivi</summary><form data-g-form="dossier">' +
      '<label>Associer une fiche client<select name="ref">' + options([['', 'Saisie manuelle']].concat(clients.map(function (x) { return [x.ref, x.nom]; })), '', esc) + '</select></label>' +
      '<label>Prénom<input name="prenom" required maxlength="80"></label><label>Nom (facultatif)<input name="nom" maxlength="80"></label>' +
      '<label>Formule<select name="offre">' + options(Object.keys(offres).map(function (k) { return [k, offres[k].nom]; }), 'ligne', esc) + '</select></label>' +
      '<label>Date de début<input name="debut" type="date" value="' + aujourd + '" required></label>' +
      '<label>Durée en mois<input name="duree" type="number" min="1" max="120" value="6" required></label>' +
      '<label>Fréquence<select name="mode"><option value="mensuel">Mensuel</option><option value="unique">Paiement unique</option></select></label>' +
      '<label>Montant par échéance (€)<input name="montant" type="number" min="0" max="999999" step="0.01" required></label><p class="lib" data-g-prix></p>' +
      '<label class="g-check"><input name="renouvelable" type="checkbox"> Renouvelable chaque mois</label>' +
      '<button class="p">Ajouter le suivi</button></form></details>';

    [['Présentiel', function (d) { return presentiel(d); }], ['Accompagnements en ligne', function (d) { return d.offre === 'ligne'; }], ['Prestations seules', function (d) { return !presentiel(d) && d.offre !== 'ligne'; }]].forEach(function (g) {
      var dossiers = etat.dossiers.filter(g[1]);
      h += '<h2>' + g[0] + '</h2>';
      if (!dossiers.length) h += '<p class="lib">Aucun suivi.</p>';
      dossiers.forEach(function (d) {
        var dates = echeances(d, aujourd);
        var du = dates.filter(function (date) { return date <= aujourd && !d.paye[date]; }).length * d.montant;
        h += '<details class="card"><summary><b>' + esc(nom(d)) + '</b> · ' + euros(du) + ' à encaisser</summary><p>' + esc(offres[d.offre].nom) + ' · ' + euros(d.montant) + (d.mode === 'mensuel' ? ' / mois' : ' · unique') + '</p><p class="lib">Début ' + dateFr(d.debut) + ' · ' + d.duree + ' mois' + (d.renouvelable ? ' · Renouvelable' : '') + '</p>';
        h += '<details><summary>Modifier les conditions</summary><form data-g-form="conditions" data-id="' + esc(d.id) + '"><label>Montant des échéances à pointer (€)<input name="montant" type="number" min="0" max="999999" step="0.01" value="' + (d.montant / 100) + '" required></label>' +
          (d.mode === 'mensuel' ? '<label class="g-check"><input name="renouvelable" type="checkbox"' + (d.renouvelable ? ' checked' : '') + '> Renouvelable chaque mois</label>' : '') + '<button class="s">Enregistrer les conditions</button></form></details>';
        dates = Array.from(new Set(dates.concat(Object.keys(d.paye)))).sort();
        dates.forEach(function (date) {
          var p = d.paye[date];
          h += '<form class="g-ligne" data-g-form="paiement" data-id="' + esc(d.id) + '" data-date="' + date + '"><strong>' + dateFr(date) + ' · ' + (p ? 'Payé' : date <= aujourd ? 'À encaisser' : 'À venir') + '</strong>';
          if (p) h += '<span>' + euros(p.montant == null ? d.montant : p.montant) + ' · ' + esc(p.moyen) + ' · reçu le ' + dateFr(p.date) + '</span><button type="submit" class="s">Annuler le pointage</button>';
          else h += '<label>Moyen<select name="moyen" required>' + options([['', 'Choisir']].concat(moyens.map(function (m) { return [m, m]; })), '', esc) + '</select></label><label>Reçu le<input name="recu" type="date" value="' + aujourd + '" required></label><label class="g-check"><input type="checkbox" name="paye" required> Paiement reçu</label><button class="s">Enregistrer</button>';
          h += '</form>';
        });
        if (presentiel(d)) {
          h += '<h3>Séances réalisées (' + d.seances.length + ')</h3><form data-g-form="seance" data-id="' + esc(d.id) + '"><label>Date de séance<input type="date" max="' + aujourd + '" name="date" value="' + aujourd + '" required></label><label class="g-check"><input type="checkbox" required> Séance réalisée</label><button class="s">Enregistrer la séance</button></form>';
          d.seances.forEach(function (s) { h += '<form class="g-ligne" data-g-form="annuler-seance" data-id="' + esc(d.id) + '" data-seance="' + esc(s.id) + '"><span>' + dateFr(s.date) + '</span><button class="s">Annuler la séance du suivi</button></form>'; });
        }
        h += '</details>';
      });
    });
    return h;
  }

  function questionnaire(client, esc) {
    if (!client) return '';
    return '<details class="card"><summary>Envoyer un questionnaire</summary><form data-g-form="questionnaire" data-client="' + esc(client.ref) + '" data-nom="' + esc(client.nom) + '">' +
      '<label>Questionnaire<select name="type">' + options(Object.keys(formulaires).map(function (k) { return [k, formulaires[k].nom]; }), '', esc) + '</select></label><button class="p">Préparer le message</button><div data-g-message></div></form></details>';
  }

  function messages(esc) {
    var a = rappels(dateLocale());
    return titre('Messages et rappels') + '<div data-g-erreur class="lib" role="status">' + esc(erreur) + '</div><h2>Questionnaires à envoyer</h2>' +
      (a.length ? a.map(function (r) {
        return '<form class="card" data-g-form="questionnaire" data-client="' + esc(cleClient(r.d)) + '" data-nom="' + esc(nom(r.d)) + '" data-cle="' + esc(r.cle) + '"><b>' + esc(nom(r.d)) + '</b><p>' + formulaires[r.type].nom + ' · ' + dateFr(r.date) + '</p><input type="hidden" name="type" value="' + r.type + '"><button class="p">Préparer le message</button><div data-g-message></div></form>';
      }).join('') : '<p class="lib">Aucun rappel à traiter.</p>') +
      '<details class="card"><summary>Configurer les formulaires</summary><form data-g-form="liens">' +
      Object.keys(formulaires).map(function (k) {
        var f = formulaires[k];
        return '<label>' + f.nom + '<input name="' + k + '" type="url" placeholder="https://…" value="' + esc(etat.liens[k] || '') + '"></label><ul class="lib">' +
          f.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '<li>Acceptes-tu qu’un extrait de tes réponses soit utilisé comme témoignage ? Oui / Non.</li></ul>';
      }).join('') + '<button class="p">Enregistrer les liens</button></form></details>';
  }

  function lier(vue, clients, dessiner, esc) {
    var nouveau = vue.querySelector('[data-g-form="dossier"]');
    if (nouveau) {
      var champs = nouveau.elements;
      champs.ref.onchange = function () {
        var selection = clients.find(function (x) { return x.ref === champs.ref.value; });
        if (selection) { var parts = selection.nom.trim().split(/\s+/); champs.prenom.value = parts.shift(); champs.nom.value = parts.join(' '); }
      };
      champs.offre.onchange = function () {
        var o = offres[champs.offre.value];
        champs.mode.value = o.mode; champs.duree.value = o.duree; champs.montant.value = o.prix || ''; champs.renouvelable.checked = false;
        nouveau.querySelector('[data-g-prix]').textContent = o.seances ? 'Tarif proposé : ' + (o.prix / o.seances) + ' € par séance. Montant modifiable avant enregistrement.' : '';
      };
    }
    vue.querySelectorAll('[data-g-form]').forEach(function (f) {
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var data = new FormData(f), a = f.dataset.gForm, id = f.dataset.id, date = f.dataset.date;
        function val(k) { return String(data.get(k) || '').trim(); }
        if (a === 'questionnaire') {
          var type = val('type'), url = etat.liens[type], box = f.querySelector('[data-g-message]');
          if (!url) { box.textContent = 'Renseigne le lien dans Messages → Configurer les formulaires.'; return; }
          var rappel = rappels(dateLocale()).find(function (r) { return r.type === type && cleClient(r.d) === f.dataset.client; });
          var cle = f.dataset.cle || (rappel && rappel.cle) || cleRappel(f.dataset.client, type);
          var msg = 'Bonjour ' + f.dataset.nom.split(' ')[0] + ', j’aimerais avoir ton retour sur ton expérience NEYKRA. Tu peux répondre ici : ' + url + ' Merci !';
          box.innerHTML = '<label>Message à transmettre<textarea rows="4" readonly>' + esc(msg) + '</textarea></label><button type="button" class="s" data-g-copier>Copier</button> <button type="button" class="s" data-g-envoye>Marquer envoyé</button><p class="lib" role="status">' + (statutEnvoi(cle) ? 'Dernier envoi noté le ' + dateFr(statutEnvoi(cle)) : '') + '</p>';
          box.querySelector('[data-g-copier]').onclick = function () {
            var input = box.querySelector('textarea'); input.focus(); input.select();
            if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { box.querySelector('[role="status"]').textContent = 'Message copié.'; }).catch(function () {});
          };
          box.querySelector('[data-g-envoye]').onclick = function () { enregistrer(function (s) { s.envois[cle] = dateLocale(); }); dessiner(); };
          return;
        }
        if (a === 'liens' && Object.keys(formulaires).some(function (k) { return val(k) && !/^https:\/\//i.test(val(k)); })) {
          vue.querySelector('[data-g-erreur]').textContent = 'Utilise les liens HTTPS des formulaires à remplir.'; return;
        }
        if (a === 'dossier' && !val('prenom')) { f.elements.prenom.reportValidity(); return; }
        enregistrer(function (s) {
          if (a === 'liens') { Object.keys(formulaires).forEach(function (k) { s.liens[k] = val(k); }); return; }
          if (a === 'dossier') {
            s.dossiers.push({ id: crypto.randomUUID(), ref: val('ref'), prenom: val('prenom'), nom: val('nom'), offre: val('offre'), debut: val('debut'), duree: Number(val('duree')), mode: val('mode'), montant: Math.round(Number(val('montant')) * 100), renouvelable: val('mode') === 'mensuel' && data.has('renouvelable'), seances: [], paye: {} });
            return;
          }
          var d = s.dossiers.find(function (item) { return item.id === id; });
          if (a === 'conditions') {
            d.montant = Math.round(Number(val('montant')) * 100);
            d.renouvelable = d.mode === 'mensuel' && data.has('renouvelable');
          } else if (a === 'paiement') {
            if (d.paye[date]) delete d.paye[date];
            else d.paye[date] = { moyen: val('moyen'), date: val('recu'), montant: d.montant };
          } else if (a === 'seance') {
            d.seances.push({ id: crypto.randomUUID(), date: val('date') });
          } else if (a === 'annuler-seance') {
            d.seances = d.seances.filter(function (item) { return item.id !== f.dataset.seance; });
          }
        });
        dessiner();
        var suivi = vue.querySelector('[data-id="' + id + '"]');
        if (suivi) suivi.closest('details').open = true;
      };
    });
  }

  etat = lire();
  window.neykraGestionCoach = { paiements: paiements, messages: messages, questionnaire: questionnaire, lier: lier, nbRappels: function () { return rappels(dateLocale()).length; } };
}());

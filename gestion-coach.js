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
  var Finance = window.NK_FINANCE_COACH;
  var formulaires = {
    trois: { nom: 'Bilan de satisfaction à 3 mois', questions: ['Depuis le début, qu’est-ce qui a le plus changé pour toi ?', 'Qu’est-ce qui t’a le plus aidé et pourquoi ?', 'Qu’est-ce qui pourrait être plus simple pour la suite ?'] },
    presentiel: { nom: 'Retour sur les séances en présentiel', questions: ['Qu’est-ce que les séances t’ont aidé à comprendre ou à faire différemment ?', 'Quel exercice ou conseil t’a le plus marqué ?', 'Qu’aimerais-tu travailler la prochaine fois ?'] },
    fin: { nom: 'Bilan de fin de coaching', questions: ['Quel était ton point de départ ?', 'Quels résultats ou habitudes retiens-tu ?', 'Qu’est-ce que tu améliorerais dans l’accompagnement ?'] }
  };
  var etat, erreur = '', apiServeur, revision, enCours, charge, liensGoogle = {}, editeursGoogle = {};

  function lire() {
    try {
      return JSON.parse(localStorage.getItem(CLE) || 'null') || { dossiers: [], liens: {}, envois: {} };
    } catch (e) {
      erreur = 'Les données locales sont illisibles ou le stockage est indisponible.';
      return { dossiers: [], liens: {}, envois: {} };
    }
  }

  function vide(etat) {
    return !etat.dossiers.length && !Object.keys(etat.liens).length && !Object.keys(etat.envois).length;
  }

  function connecter(api, dessiner) {
    apiServeur = api;
    if (charge) return;
    charge = true;
    Promise.all([
      api({ a: 'coach_gestion_lire' }),
      api({ a: 'coach_formulaires' }).catch(function () { return {}; })
    ]).then(async function (r) {
      revision = r[0].revision;
      var local = etat, distant = r[0].etat;
      if (distant) etat = distant;
      else if (!vide(local)) await sauvegarder(local);
      Object.keys(r[1].formulaires || {}).forEach(function (k) {
        liensGoogle[k] = r[1].formulaires[k].url;
        editeursGoogle[k] = r[1].formulaires[k].edition;
      });
      if (distant) {
        var ids = new Set(distant.dossiers.map(function (d) { return d.id; }));
        var aImporter = local.dossiers.filter(function (d) { return !ids.has(d.id); });
        var fusion = Object.assign({}, distant, {
          dossiers: distant.dossiers.concat(aImporter),
          liens: Object.assign({}, local.liens, distant.liens),
          envois: Object.assign({}, local.envois, distant.envois)
        });
        if (JSON.stringify(fusion) !== JSON.stringify(distant)) await sauvegarder(fusion);
      }
    }).catch(function () {
      erreur = 'Synchronisation indisponible. Recharge la page pour réessayer.';
      revision = undefined;
    }).finally(dessiner);
  }

  async function sauvegarder(suivant) {
    var finance = JSON.stringify(suivant.finance) !== JSON.stringify(etat.finance);
    var ecrire = function (valeur) {
      return apiServeur({ a: 'coach_gestion_ecrire', revision: revision, etat: valeur });
    };
    async function relire() {
      var lecture = await apiServeur({ a: 'coach_gestion_lire' });
      if (!lecture.etat) throw Error('Relis le suivi avant de réessayer.');
      revision = lecture.revision;
      etat = lecture.etat;
      return lecture;
    }
    if (finance && !etat.finance) {
      // Vérifier la prise en charge du journal sans toucher à un encaissement.
      var amorce = await ecrire(Object.assign({}, etat, { finance: Finance.vide() }));
      var courant = await relire();
      if (courant.revision !== amorce.revision) throw { err:'CONFLIT' };
      if (etat.finance?.version !== 1) throw Error('Le stockage de l’historique financier doit être activé sur le serveur.');
    }
    if (finance) {
      var echec;
      try { await ecrire(suivant); } catch (e) { echec=e; }
      await relire();
      if (JSON.stringify(etat.finance) !== JSON.stringify(suivant.finance)) {
        throw echec || Error('L’historique financier n’a pas été confirmé par le serveur.');
      }
    } else {
      var r = await ecrire(suivant);
      revision = r.revision;
      etat = suivant;
    }
    try { localStorage.removeItem(CLE); } catch (e) {}
  }

  async function enregistrer(changer) {
    if (revision === undefined || enCours) {
      erreur = enCours ? 'Enregistrement en cours.' : 'Connexion au suivi indisponible.';
      return false;
    }
    enCours = true;
    var suivant = JSON.parse(JSON.stringify(etat));
    try {
      changer(suivant);
      await sauvegarder(suivant);
      erreur = '';
      return true;
    } catch (e) {
      erreur = e && e.err === 'CONFLIT' ? 'Le suivi a changé sur un autre appareil. Recharge la page avant de réessayer.' : e && e.err === 'PRESENTIEL' ? 'Vérifie la date, le prix ou le crédit de cette séance.' : e.message || 'Enregistrement impossible sur le serveur.';
      return false;
    } finally { enCours = false; }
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
  /* Chaque entrée d’envois garde le format client|type|cycle → date ISO. */
  function cleSuiviRappel(cle, action) { return cle + '-rappel-' + action; }

  function paiementsDus(clients) {
    if (revision === undefined) return null;
    return Finance.paiementsDus(etat, Finance.aujourd(), true).map(function (p) {
      var c = clients.find(function (x) { return x.ref === p.ref; });
      return { id:p.id, ref:p.ref, nom:c?.nom||p.nom||'Séance en présentiel', date:p.date, montant:p.reste, session:p.session };
    });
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
    dates.forEach(function (r) {
      r.envoye = statutEnvoi(r.cle);
      r.termine = statutEnvoi(cleSuiviRappel(r.cle, 'fait')) || r.envoye;
      r.report = statutEnvoi(cleSuiviRappel(r.cle, 'report'));
      r.statut = r.termine ? 'termine' : r.report > aujourd ? 'reporte' : 'actif';
    });
    return dates.sort(function (a, b) { return (a.report || a.date).localeCompare(b.report || b.date); });
  }

  function titre(s) { return '<h1>' + s + '</h1><p class="lib">' + (revision === undefined ? 'Chargement du suivi synchronisé…' : 'Suivi synchronisé sur ton compte coach.') + '</p>'; }
  function options(liste, valeur, esc) {
    return liste.map(function (item) { return '<option value="' + esc(item[0]) + '"' + (item[0] === valeur ? ' selected' : '') + '>' + esc(item[1]) + '</option>'; }).join('');
  }

  function paiements(clients, esc) {
    var aujourd = Finance.aujourd();
    var h = titre('Paiements') + '<div data-g-erreur class="lib" role="status">' + esc(erreur) + '</div>';
    h += '<section class="nk-fin-tableau" data-fin-tableau></section><section class="card ad" data-admin-finance></section>';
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
        var dates = Finance.datesDossier(etat,d,Finance.aujourd());
        var du = dates.filter(function (date) { return date <= aujourd; }).reduce(function (n,date) {
          return n+Finance.paiementsDossier(etat,d,date).reste;
        },0);
        h += '<details class="card"><summary><b>' + esc(nom(d)) + '</b> · ' + euros(du) + ' à encaisser</summary><p>' + esc(offres[d.offre].nom) + ' · ' + euros(d.montant) + (d.mode === 'mensuel' ? ' / mois' : ' · unique') + '</p><p class="lib">Début ' + dateFr(d.debut) + ' · ' + d.duree + ' mois' + (d.renouvelable ? ' · Renouvelable' : '') + '</p>';
        h += '<details><summary>Modifier les conditions</summary><form data-g-form="conditions" data-id="' + esc(d.id) + '"><label>Montant des échéances à pointer (€)<input name="montant" type="number" min="0" max="999999" step="0.01" value="' + (d.montant / 100) + '" required></label>' +
          (d.mode === 'mensuel' ? '<label class="g-check"><input name="renouvelable" type="checkbox"' + (d.renouvelable ? ' checked' : '') + '> Renouvelable chaque mois</label>' : '') + '<button class="s">Enregistrer les conditions</button></form></details>';
        dates.forEach(function (date) {
          var p = Finance.paiementsDossier(etat,d,date);
          var statut = p.reste===0?'Réglé':p.recu?'Paiement partiel':date<=aujourd?'À encaisser':'À venir';
          h += '<div class="g-ligne" data-g-form="paiement" data-id="' + esc(d.id) + '" data-date="' + esc(date) +
            '"><strong>' + dateFr(date) + ' · ' + statut + '</strong>' +
            (p.reste>0?'<span class="lib">'+euros(p.reste)+' à recevoir</span>':'')+Finance.lignesVersements(p,esc)+'</div>';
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

  function carteRappel(r, esc, aujourd) {
    var titre = '<article class="card"><strong>' + esc(nom(r.d)) + '</strong><p>' + formulaires[r.type].nom + '</p>';
    if (r.termine) {
      return titre + '<p class="lib">' + (r.envoye ? 'Envoyé' : 'Terminé') + ' le ' + dateFr(r.termine) + '</p></article>';
    }
    var info = r.report ? 'Reporté au ' + dateFr(r.report) : 'Échéance du ' + dateFr(r.date);
    if (r.report && r.report < aujourd) info += ' · En retard';
    var questionnaire = r.statut === 'actif' ? '<form data-g-form="questionnaire" data-client="' + esc(cleClient(r.d)) +
      '" data-nom="' + esc(nom(r.d)) + '" data-cle="' + esc(r.cle) + '"><input type="hidden" name="type" value="' +
      r.type + '"><button class="p">Préparer le message</button><div data-g-message></div></form>' : '';
    return titre + '<p class="lib">' + info + '</p>' + questionnaire +
      '<form data-g-form="rappel" data-cle="' + esc(r.cle) + '"><div class="g-rappel-actions">' +
      '<button class="s" type="button" data-g-fait>Fait</button>' +
      '<button class="s" type="button" data-g-report aria-expanded="false">Reporter</button></div>' +
      '<div data-g-date hidden><label>Nouvelle échéance<input name="echeance" type="date" min="' + aujourd +
      '" value="' + (r.report > aujourd ? r.report : '') + '" required disabled></label>' +
      '<button class="p" type="submit">Enregistrer le report</button></div><p class="lib" role="status"></p></form></article>';
  }

  function messages(esc) {
    var aujourd = dateLocale(), a = rappels(aujourd);
    var actifs = a.filter(function (r) { return r.statut === 'actif'; });
    var reportes = a.filter(function (r) { return r.statut === 'reporte'; });
    var termines = a.filter(function (r) { return r.statut === 'termine'; }).sort(function (x, y) { return y.termine.localeCompare(x.termine); });
    function cartes(liste) { return liste.map(function (r) { return carteRappel(r, esc, aujourd); }).join(''); }
    return titre('Messages et rappels') + '<div data-g-erreur class="lib" role="status">' + esc(erreur) + '</div>' +
      '<h2>Rappels actifs</h2>' + (actifs.length ? cartes(actifs) : '<p class="lib">Aucun rappel à traiter.</p>') +
      '<h2>Rappels reportés</h2>' + (reportes.length ? cartes(reportes) : '<p class="lib">Aucun rappel reporté.</p>') +
      '<details class="card"><summary>Rappels terminés (' + termines.length + ')</summary>' +
      (termines.length ? cartes(termines) : '<p class="lib">Aucun rappel terminé.</p>') + '</details>' +
      '<details class="card"><summary>Configurer les formulaires</summary><form data-g-form="liens">' +
      Object.keys(formulaires).map(function (k) {
        var f = formulaires[k];
        return '<label>' + f.nom + '<input name="' + k + '" type="url" placeholder="https://…" value="' + esc(etat.liens[k] || liensGoogle[k] || '') + '"></label><ul class="lib">' +
          f.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '<li>Autorisation facultative d’utiliser un extrait anonymisé comme témoignage.</li></ul>' +
          (editeursGoogle[k] ? '<p><a href="' + esc(editeursGoogle[k]) + '" target="_blank" rel="noopener noreferrer">Ouvrir les réponses dans Google Forms</a></p>' : '');
      }).join('') + '<button class="p">Enregistrer les liens</button></form></details>';
  }

  function lier(vue, clients, dessiner, esc) {
    lierEntrainement(vue, esc);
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
    vue.querySelectorAll('[data-g-form="rappel"]').forEach(function (f) {
      var date = f.elements.echeance, zone = f.querySelector('[data-g-date]');
      var report = f.querySelector('[data-g-report]'), fait = f.querySelector('[data-g-fait]');
      var statut = f.querySelector('[role="status"]');
      report.onclick = function () {
        zone.hidden = !zone.hidden;
        date.disabled = zone.hidden;
        report.setAttribute('aria-expanded', String(!zone.hidden));
        if (!zone.hidden) date.focus();
      };
      async function appliquer(action, valeur) {
        var boutons = f.querySelectorAll('button');
        boutons.forEach(function (b) { b.disabled = true; });
        var ok = await enregistrer(function (s) { s.envois[cleSuiviRappel(f.dataset.cle, action)] = valeur; });
        if (ok) { dessiner(); return; }
        statut.textContent = erreur;
        boutons.forEach(function (b) { b.disabled = false; });
      }
      fait.onclick = function () { appliquer('fait', dateLocale()); };
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var aujourd = dateLocale();
        date.min = aujourd;
        if (!zone.hidden && date.reportValidity()) appliquer('report', date.value);
      };
    });
    vue.querySelectorAll('[data-g-form="paiement"]').forEach(function (zone) {
      var id=zone.dataset.id, date=zone.dataset.date;
      var dossier=etat.dossiers.find(function (x) { return x.id===id; });
      Finance.lierVersements(zone,Finance.paiementsDossier(etat,dossier,date),esc,async function (fn) {
        if (!await enregistrer(fn)) throw Error(erreur);
        dessiner();
        var ligne = vue.querySelector('[data-g-form="paiement"][data-id="'+CSS.escape(id)+'"][data-date="'+CSS.escape(date)+'"]');
        if (ligne) ligne.closest('details').open=true;
      },function(m) { vue.querySelector('[data-g-erreur]').textContent=m; });
    });
    vue.querySelectorAll('form[data-g-form]:not([data-g-form="rappel"])').forEach(function (f) {
      f.onsubmit = async function (ev) {
        ev.preventDefault();
        var data = new FormData(f), a = f.dataset.gForm, id = f.dataset.id;
        function val(k) { return String(data.get(k) || '').trim(); }
        if (a === 'questionnaire') {
          var type = val('type'), url = etat.liens[type] || liensGoogle[type], box = f.querySelector('[data-g-message]');
          if (!url) { box.textContent = 'Renseigne le lien dans Messages → Configurer les formulaires.'; return; }
          var rappel = rappels(dateLocale()).find(function (r) { return r.statut === 'actif' && r.type === type && cleClient(r.d) === f.dataset.client; });
          var cle = f.dataset.cle || (rappel && rappel.cle) || cleRappel(f.dataset.client, type);
          var msg = 'Bonjour ' + f.dataset.nom.split(' ')[0] + ', j’aimerais avoir ton retour sur ton expérience NEYKRA. Tu peux répondre ici : ' + url + ' Merci !';
          box.innerHTML = '<label>Message à transmettre<textarea rows="4" readonly>' + esc(msg) + '</textarea></label><button type="button" class="s" data-g-copier>Copier</button> <button type="button" class="s" data-g-envoye>Marquer envoyé</button><p class="lib" role="status">' + (statutEnvoi(cle) ? 'Dernier envoi noté le ' + dateFr(statutEnvoi(cle)) : '') + '</p>';
          box.querySelector('[data-g-copier]').onclick = function () {
            var input = box.querySelector('textarea'); input.focus(); input.select();
            if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { box.querySelector('[role="status"]').textContent = 'Message copié.'; }).catch(function () {});
          };
          box.querySelector('[data-g-envoye]').onclick = async function () { await enregistrer(function (s) { s.envois[cle] = dateLocale(); }); dessiner(); };
          return;
        }
        if (a === 'liens' && Object.keys(formulaires).some(function (k) { return val(k) && !/^https:\/\//i.test(val(k)); })) {
          vue.querySelector('[data-g-erreur]').textContent = 'Utilise les liens HTTPS des formulaires à remplir.'; return;
        }
        if (a === 'dossier' && !val('prenom')) { f.elements.prenom.reportValidity(); return; }
        await enregistrer(function (s) {
          if (a === 'liens') { Object.keys(formulaires).forEach(function (k) { s.liens[k] = val(k); }); return; }
          if (a === 'dossier') {
            s.dossiers.push({ id: crypto.randomUUID(), ref: val('ref'), prenom: val('prenom'), nom: val('nom'), offre: val('offre'), debut: val('debut'), duree: Number(val('duree')), mode: val('mode'), montant: Math.round(Number(val('montant')) * 100), renouvelable: val('mode') === 'mensuel' && data.has('renouvelable'), seances: [], paye: {} });
            return;
          }
          var d = s.dossiers.find(function (item) { return item.id === id; });
          if (a === 'conditions') {
            d.montant = Math.round(Number(val('montant')) * 100);
            d.renouvelable = d.mode === 'mensuel' && data.has('renouvelable');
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

  function entrainement(client, esc) {
    return '<details class="card" data-g-training="' + esc(client.ref) + '"><summary>Saisir une séance</summary><div data-tr-scope></div></details>';
  }

  function lierEntrainement(vue, esc) {
    var bloc = vue.querySelector('[data-g-training]');
    if (!bloc) return;
    var ref = bloc.dataset.gTraining, cible = bloc.querySelector('[data-tr-scope]'), charge = false;
    bloc.ontoggle = async function () {
      if (!bloc.open || charge) return;
      charge = true;
      cible.textContent = 'Chargement des semaines…';
      try {
        var r = await apiServeur({ a: 'coach_training_semaines', ref: ref });
        if (!r.semaines.length) { cible.textContent = 'Aucune semaine disponible.'; return; }
        var seances = Array.from({length:7}, function (_, i) {
          var s = r.seances.find(function (x) { return x.i === i; });
          return [String(i), s && s.titre ? s.titre : 'Séance ' + (i + 1)];
        });
        cible.innerHTML = '<form data-g-form="training"><label>Semaine<select name="w">' +
          options(r.semaines.map(function (w) { return [String(w), 'Semaine ' + w + (w === r.active ? ' · en cours' : '')]; }), String(r.active || r.semaines[0]), esc) +
          '</select></label><label>Séance<select name="s">' + options(seances, '', esc) + '</select></label><div data-tr-exos></div></form>';
        var f = cible.querySelector('form'), out = f.querySelector('[data-tr-exos]'), numero = 0, lecture;
        async function chargerSeance(garderMessage) {
          var id = ++numero;
          var w = Number(f.elements.w.value), s = Number(f.elements.s.value);
          out.textContent = garderMessage || 'Chargement de la séance…';
          try {
            var seance = await apiServeur({ a: 'coach_training_lire', ref: ref, w: w, s: s });
            if (id !== numero) return;
            lecture = { w: w, s: s, seance: seance };
            if (!seance.exos.length) { out.textContent = 'Aucun exercice enregistré pour cette séance et cette semaine.'; return; }
            out.innerHTML = '<p class="lib" data-tr-msg role="status">' + esc(garderMessage || '') + '</p>' + seance.exos.map(function (x) {
              return '<details><summary>' + esc(x.nom) + '</summary>' + x.series.map(function (serie, n) {
                return '<div class="g-ligne"><strong>Série ' + (n + 1) + '</strong>' + ['reps', 'kg'].map(function (k) {
                  return '<label>' + (k === 'reps' ? 'Répétitions' : 'Charge (kg)') + '<input data-e="' + x.e + '" data-n="' + n + '" data-c="' + k + '" type="number" min="0" max="' + (k === 'reps' ? 200 : 1000) + '" step="' + (k === 'reps' ? 1 : 'any') + '" value="' + esc(serie[k]) + '"></label>';
                }).join('') + '</div>';
              }).join('') + '</details>';
            }).join('') + '<button type="submit" class="p">Enregistrer les performances</button>';
          } catch (e) { if (id === numero) out.textContent = 'Séance indisponible pour cette semaine.'; }
        }
        f.elements.w.onchange = f.elements.s.onchange = function () { chargerSeance(); };
        f.onsubmit = async function (ev) {
          ev.preventDefault();
          var message = out.querySelector('[data-tr-msg]'), bouton = out.querySelector('button');
          if (!message || !lecture || bouton.disabled) return;
          var cells = Array.from(out.querySelectorAll('input[data-e]')).filter(function (x) { return x.value !== x.defaultValue; }).map(function (x) {
            var e = Number(x.dataset.e);
            return { e:e, n:Number(x.dataset.n), c:x.dataset.c, v:x.value, nom:lecture.seance.exos.find(function (ex) { return ex.e === e; }).nom };
          });
          if (!cells.length) { message.textContent = 'Aucune modification.'; return; }
          bouton.disabled = f.elements.w.disabled = f.elements.s.disabled = true;
          try {
            var result = await apiServeur({ a: 'coach_training_ecrire', ref: ref, w: lecture.w, s: lecture.s, cells: cells });
            await chargerSeance(result.ecrit ? 'Performances enregistrées dans le classeur du client.' : 'Aucune valeur enregistrée.');
          } catch (e) { message.textContent = 'Enregistrement impossible. Vérifie la semaine et réessaie.'; }
          finally { bouton.disabled = f.elements.w.disabled = f.elements.s.disabled = false; }
        };
        await chargerSeance();
      } catch (e) { charge = false; cible.textContent = 'Suivi des séances indisponible.'; }
    };
  }

  etat = lire();
  function presentielV2() { return revision === undefined ? null : etat.presentiel || {seances:[],avances:[]}; }
  async function modifierPresentiel(fn) {
    const ok=await enregistrer(function(e){if(!e.presentiel)e.presentiel={seances:[],avances:[]};fn(e.presentiel,e);});
    if(!ok)throw Error(erreur);
  }
  function encaisseHistorique(){
    return Finance.encaissements(etat).filter(p=>p.portee==='echeance'&&!p.annule).reduce((total,p)=>total+p.montant,0);
  }
  window.neykraGestionCoach = { etatFinancier:function(){return revision===undefined?null:etat;}, paiementsDus:paiementsDus, erreurSuivi:function(){return revision===undefined&&!!erreur;}, recharger:function(api,dessiner){if(!enCours){charge=false;connecter(api,dessiner);}}, presentiel:presentielV2, modifierPresentiel:modifierPresentiel, encaisseHistorique:encaisseHistorique, connecter: connecter, entrainement: entrainement, paiements: paiements, messages: messages, questionnaire: questionnaire, lier: lier, nbRappels: function () { return rappels(dateLocale()).filter(function (r) { return r.statut === 'actif'; }).length; } };
}());

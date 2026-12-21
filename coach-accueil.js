/* Coach V4 — briques communes (fenêtre, message), accueil et liste des clients. */
(function () {
  'use strict';
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
  const esc0 = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

  /* ---------- Fenêtre du bas ---------- */
  function feuille(o) {
    document.querySelector('dialog.v4-feuille')?.close();
    const d = document.createElement('dialog');
    d.className = 'v4-feuille'; d.dataset.famille = o.famille || 'accueil'; d.setAttribute('aria-labelledby','v4-f-titre');
    d.innerHTML = '<form novalidate><header><div><h2 id="v4-f-titre">' + esc0(o.titre) + '</h2>' + (o.sous ? '<p>' + esc0(o.sous) + '</p>' : '') + '</div><button type="button" class="v4-x" aria-label="Fermer">✕</button></header>' +
      '<div class="v4-f-corps">' + (o.corps || '') + (o.liste ? (o.liste.length > 8 ? '<input type="search" placeholder="Rechercher" aria-label="Rechercher">' : '') + '<div class="v4-choix">' + o.liste.map((x,i) => '<button type="button" data-i="' + i + '"' + (x.danger ? ' class="danger"' : '') + '><span>' + esc0(x.nom) + '</span>' + (x.aide ? '<b>' + esc0(x.aide) + '</b>' : '') + '</button>').join('') + '</div>' : '') +
      (o.pied ? '<button type="button" class="v4-ajout" data-pied>' + esc0(o.pied.nom) + '</button>' : '') + '</div>' +
      '<p class="v4-erreur" role="alert"></p>' + (o.action ? '<button type="submit" class="v4-b plein">' + esc0(o.action) + '</button>' : '') + (o.danger ? '<button type="button" class="v4-lien danger" data-danger>' + esc0(o.danger.nom) + '</button>' : '') + '</form>';
    const f = d.querySelector('form'), err = d.querySelector('.v4-erreur');
    let occupe = false;
    const fermer = () => { if (!occupe) d.close(); };
    async function lancer(fn) {
      if (occupe) return;
      occupe = true; err.textContent = ''; d.classList.add('attente');
      try { const ok = await fn(); occupe = false; d.classList.remove('attente'); if (ok !== false) d.close(); }
      catch (e) { occupe = false; d.classList.remove('attente'); err.textContent = e?.message || 'Enregistrement impossible. Réessaie.'; }
    }
    d.querySelector('.v4-x').onclick = fermer;
    d.onclick = e => { if (e.target === d) fermer(); };
    d.addEventListener('cancel',e => { if (occupe) e.preventDefault(); });
    d.addEventListener('close',() => d.remove(),{ once:true });
    f.onsubmit = e => { e.preventDefault(); if (o.valider && f.reportValidity()) lancer(() => o.valider(f.elements)); };
    d.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { fermer(); o.liste[Number(b.dataset.i)].faire(); }; });
    const pied = d.querySelector('[data-pied]'); if (pied) pied.onclick = () => { fermer(); o.pied.faire(); };
    const dg = d.querySelector('[data-danger]');
    if (dg) dg.onclick = () => { if (dg.dataset.sur) lancer(o.danger.faire); else { dg.dataset.sur = '1'; dg.textContent = 'Toucher encore pour confirmer'; } };
    const q = d.querySelector('input[type=search]');
    if (q) q.oninput = () => d.querySelectorAll('.v4-choix button').forEach(b => { b.hidden = !norm(b.textContent).includes(norm(q.value)); });
    document.body.append(d); d.showModal(); window.NK_AMBIANCE?.jouer('feuille');
    if (o.ouvert) o.ouvert(Object.assign(f.elements,{ querySelector:s => f.querySelector(s) }));
    return d;
  }

  let minuteur;
  function toast(texte, annuler) {
    let t = document.querySelector('.v4-toast');
    if (!t) { t = document.createElement('div'); t.className = 'v4-toast'; t.setAttribute('role','status'); document.body.append(t); }
    t.innerHTML = '<span>' + esc0(texte) + '</span>' + (annuler ? '<button type="button">Annuler</button>' : '');
    if (annuler) t.querySelector('button').onclick = () => { t.hidden = true; annuler(); };
    t.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(() => { t.hidden = true; },annuler ? 8000 : 4000);
  }

  /* ---------- Accueil ---------- */
  const FAMILLES = [
    ['bilans','📋','Bilans à faire','clients'],['corr','🎥','Vidéos à corriger','corr'],['paiements','💶','À encaisser','argent'],
    ['photos','📸','Photos à recevoir','clients'],['alertes','⚠️','Alertes à lire','accueil'],['messages','✉️','Rappels à envoyer','accueil']
  ];
  const ouvertes = new Set();
  function accueil(esc, modele, o) {
    const date = new Date(), jour = window.neykraGestionCoach.aujourdRappels();
    const lib = new Intl.DateTimeFormat('fr-FR',{ timeZone:'Europe/Paris', weekday:'long', day:'numeric', month:'long' }).format(date);
    const heure = Number(new Intl.DateTimeFormat('en-GB',{ timeZone:'Europe/Paris', hour:'2-digit' }).format(date));
    const etat = window.neykraGestionCoach.etatComplet(), M = etat ? window.NK_ARGENT.modele(etat,modele.clients,jour) : null;
    // Seules les actions dues comptent : l’accueil ne montre pas ce qui est encore à venir.
    const par = t => modele.lignes.filter(l => l.type === t && !(l.echeance && l.echeance > jour));
    const attente = modele.fichiers.some(s => s.etat === 'Chargement');
    const du = M ? M.dus.reduce((n,x) => n + x.montant,0) : null;
    const ronds = [['📋',par('bilans').length,'Bilans','bilans','clients'],['🎥',par('corr').length,'Vidéos','corr','corr'],['💶',du == null ? '…' : window.NK_ARGENT.euros(du),'À encaisser','argent','argent']];
    let h = '<div class="v4-tete"><div><h1>' + (heure >= 18 || heure < 5 ? 'Bonsoir' : 'Bonjour') + ', Jérôme</h1><p>' + esc(lib[0].toUpperCase() + lib.slice(1)) + '</p></div></div>';
    h += '<div class="v4-ronds">' + ronds.map(r => '<button type="button" data-ac-route="' + r[3] + '" data-famille="' + r[4] + '"><i aria-hidden="true">' + r[0] + '</i><b' + (String(r[1]).length > 4 ? ' class="long"' : '') + '>' + esc(r[1]) + '</b><span>' + r[2] + '</span></button>').join('') + '</div>';
    h += '<div class="v4-actions"><button type="button" class="v4-b" data-famille="argent" data-ac="seance">Séance faite</button><button type="button" class="v4-b" data-famille="argent" data-ac="paiement">Paiement reçu</button></div>';
    const total = FAMILLES.reduce((n,f) => n + par(f[0]).length,0);
    h += '<div class="v4-titre"><h2>À faire</h2><span>' + (total ? total + (total > 1 ? ' actions' : ' action') : attente ? 'Chargement…' : 'Rien en attente') + '</span></div>';
    FAMILLES.forEach(([t,ic,nom,fam]) => {
      const l = par(t); if (!l.length) return;
      const noms = [...new Set(l.map(x => x.nom).filter(Boolean))];
      h += '<details class="v4-tuile" data-famille="' + fam + '" data-ac-groupe="' + t + '"' + (ouvertes.has(t) ? ' open' : '') + '><summary><i aria-hidden="true">' + ic + '</i><span><b>' + nom + '</b><small>' + esc(noms.slice(0,3).join(', ') + (noms.length > 3 ? ' et ' + (noms.length - 3) + ' autres' : '')) + '</small></span><em>' + l.length + '</em></summary><div>' +
        l.map(x => '<button type="button" data-ac-ligne="' + esc(x.cle) + '"><span><b>' + esc(x.nom || 'Client') + '</b><small>' + esc(x.action) + (x.echeance && x.echeance < jour ? ' · en retard' : '') + '</small></span>' + (x.montant ? '<strong>' + window.NK_ARGENT.euros(Math.round(x.montant * 100)) + '</strong>' : '') + '</button>').join('') + '</div></details>';
    });
    if (!total && !attente) h += '<p class="v4-vide">Tout est à jour. Belle occasion de préparer tes stories.</p>';
    const seances = M ? M.carnets.filter(c => c.prochaine && c.prochaine.date <= new Date(Date.parse(jour + 'T12:00:00Z') + 6048e5).toISOString().slice(0,10)) : [];
    if (seances.length) h += '<div class="v4-titre"><h2>Séances de la semaine</h2></div><section class="v4-bloc" data-famille="argent"><ul class="v4-liste">' + seances.sort((a,b) => a.prochaine.date.localeCompare(b.prochaine.date)).map(c => '<li><div><b>' + esc(c.nom) + '</b><small>' + window.NK_ARGENT.jourCourt(c.prochaine.date) + ' à ' + esc(c.prochaine.heure) + '</small></div>' + (c.prochaine.date <= jour ? '<button type="button" class="v4-ok" data-ac-faite="' + esc(c.ref) + '">Séance faite</button>' : '') + '</li>').join('') + '</ul></section>';
    if (window.NK_CONTENU) h += '<div class="v4-titre"><h2>Contenu du jour</h2></div>' + window.NK_CONTENU.resume(esc);
    const an = (o.anniversaires || []);
    if (an.length) h += '<div class="v4-titre"><h2>Anniversaires</h2></div><section class="v4-bloc"><ul class="v4-liste">' + an.map(x => '<li><div><b>🎂 ' + esc(x.nom) + '</b><small>' + (x.jours ? 'dans ' + x.jours + (x.jours > 1 ? ' jours' : ' jour') : 'aujourd’hui') + ', ' + x.age + ' ans</small></div></li>').join('') + '</ul></section>';
    const ko = modele.fichiers.filter(s => /Indisponible|Partiel/.test(s.etat));
    if (ko.length) h += '<p class="v4-note">Données incomplètes : ' + esc(ko.map(s => s.label.toLowerCase()).join(', ')) + '. <button type="button" class="v4-lien" data-ac="actualiser">Réessayer</button></p>';
    return h + '<button type="button" class="v4-lien" data-ac="file">Voir toute la file de suivi</button>';
  }
  function lierAccueil(vue, modele, o) {
    const tous = (s,fn) => vue.querySelectorAll(s).forEach(b => { b.onclick = () => fn(b); });
    window.NK_ARGENT.preparer({ esc:o.esc, contacts:modele.clients, redessiner:o.redessiner });
    tous('[data-ac-route]',b => o.route(b.dataset.acRoute));
    vue.querySelectorAll('[data-ac-groupe]').forEach(d => { d.ontoggle = () => { ouvertes[d.open ? 'add' : 'delete'](d.dataset.acGroupe); }; });
    tous('[data-ac-ligne]',b => { const l = modele.lignes.find(x => x.cle === b.dataset.acLigne); if (l) o.ouvrir(l,modele.lignes.filter(x => x.type === l.type && x !== l).map(x => x.cle)); });
    tous('[data-ac-faite]',b => window.NK_ARGENT.action('seance',b.dataset.acFaite));
    tous('[data-ac]',b => ({ seance:() => window.NK_ARGENT.action('seance'), paiement:() => window.NK_ARGENT.action('paiement'), file:() => o.route('suivi'), actualiser:o.actualiser })[b.dataset.ac]());
    window.NK_CONTENU?.lierResume(vue,() => o.route('contenu'));
  }

  /* ---------- Clients ---------- */
  let recherche = '';
  const initiales = n => String(n).trim().split(/\s+/).slice(0,2).map(x => x[0]).join('').toUpperCase();
  function clients(esc, contacts, modele) {
    const etat = window.neykraGestionCoach.etatComplet(), jour = window.neykraGestionCoach.aujourdRappels(), M = etat ? window.NK_ARGENT.modele(etat,contacts,jour) : null;
    let h = '<div class="v4-tete"><h1>Clients</h1><button type="button" class="v4-b court" id="cl-nouveau" aria-haspopup="dialog">＋ Client</button></div>' +
      '<input type="search" class="v4-rech" placeholder="Rechercher un client" aria-label="Rechercher un client" value="' + esc(recherche) + '">';
    if (!contacts.length) return h + '<p class="v4-vide">Aucun client pour le moment.</p>';
    return h + '<div class="v4-clients">' + contacts.slice().sort((a,b) => a.nom.localeCompare(b.nom,'fr')).map(c => {
      const du = M ? M.dus.filter(d => d.ref === c.ref).reduce((n,d) => n + d.montant,0) : 0, n = t => modele.lignes.filter(l => l.type === t && l.ref === c.ref && !(l.echeance > jour)).length;
      const p = [n('bilans') && ['Bilan à faire','clients'],n('corr') && ['Vidéo à corriger','corr'],du && [window.NK_ARGENT.euros(du) + ' à encaisser','argent'],n('alertes') && ['Alerte','accueil']].filter(Boolean);
      return '<button type="button" data-cl-ref="' + esc(c.ref) + '"><i aria-hidden="true">' + esc(initiales(c.nom)) + '</i><span><b>' + esc(c.nom) + '</b>' + (window.NK_SUIVI?.pastille(c.ref,esc) || '') + '<small>' + (c.enLigne && c.presentiel ? 'En ligne et présentiel' : c.enLigne ? 'En ligne' : 'Présentiel') + '</small></span><span class="v4-badges">' + p.map(x => '<em data-famille="' + x[1] + '">' + esc(x[0]) + '</em>').join('') + '</span></button>';
    }).join('') + '</div><p class="v4-vide" data-cl-vide hidden>Aucun client trouvé.</p><p class="v4-note" data-cl-grades></p>';
  }
  function lierClients(vue, ouvrir) {
    const q = vue.querySelector('.v4-rech'); if (!q) return;
    const l = [...vue.querySelectorAll('[data-cl-ref]')];
    const maj = () => { recherche = q.value; let n = 0; l.forEach(b => { b.hidden = !norm(b.querySelector('b').textContent).includes(norm(recherche)); if (!b.hidden) n++; }); const v = vue.querySelector('[data-cl-vide]'); if (v) v.hidden = !!n; };
    q.oninput = maj; maj();
    l.forEach(b => { b.onclick = () => ouvrir(b.dataset.clRef); });
  }
  window.NK_V4 = { feuille, toast, accueil, lierAccueil, clients, lierClients, initiales, esc:esc0, norm };
})();

/* Coach V4 — Argent : un seul écran pour les mensualités et le présentiel.
   Même stockage que l’ancien écran (état « Gestion coach »), montants en centimes. */
(function () {
  'use strict';
  const G = () => window.neykraGestionCoach, F = () => window.NK_COACH_PAIEMENTS;
  const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const nf0 = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  const nf2 = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  const euros = c => (c % 100 ? nf2 : nf0).format(c / 100);
  const MC = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  const jourCourt = iso => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(iso || ''); return m && MC[m[1] - 1] ? Number(m[2]) + ' ' + MC[m[1] - 1] : 'date inconnue'; };
  // Échappement appliqué à toute valeur enregistrée, même celles qui devraient être des dates ou des nombres.
  const sur = v => String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const plus = (iso,n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0,10); };
  const uid = () => crypto.randomUUID();
  const heure = () => new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(new Date());
  const UI = { mois:'', annee:'', occupe:false, info:'' };
  let ctx = null;

  function centimes(s) {
    const m = /^(\d{1,6})(?:[,.](\d{1,2}))?$/.exec(String(s).replace(/[\s€]/g,''));
    if (!m) throw Error('Indique un montant valide, par exemple 150.');
    const n = Number(m[1]) * 100 + Number((m[2] || '').padEnd(2,'0'));
    if (n <= 0) throw Error('Le montant doit être supérieur à zéro.');
    return n;
  }

  /* ---------- Lecture ---------- */
  function modele(etat, contacts, jour) {
    const pr = { clients:[], seances:[], avances:[], ...(etat.presentiel || {}) }, offres = G().offres, noms = new Map();
    etat.dossiers.forEach(d => noms.set(d.ref || d.id, [d.prenom,d.nom].filter(Boolean).join(' ')));
    (pr.clients || []).concat(contacts || []).forEach(c => noms.set(c.ref,c.nom));
    const nom = ref => noms.get(ref) || 'Client', limite = plus(jour,7), dus = [], prevus = [];
    etat.dossiers.forEach(d => G().echeances(d,limite).forEach(date => {
      if (d.paye[date] || date > limite || !d.montant) return;
      (date <= jour ? dus : prevus).push({ type:'echeance', ref:d.ref || d.id, dossier:d.id, echeance:date, date, montant:d.montant, nom:nom(d.ref || d.id),
        quoi:offres[d.offre]?.seances ? 'Forfait présentiel' : d.offre === 'ligne' ? 'Mensualité' : offres[d.offre]?.nom || 'Prestation' });
    }));
    pr.seances.forEach(s => { if (s.realisee && !s.paiement && s.prix > 0) dus.push({ type:'seance', ref:s.ref, seance:s.id, date:s.date, montant:s.prix, nom:nom(s.ref), quoi:'Séance' }); });
    dus.sort((a,b) => a.date.localeCompare(b.date)); prevus.sort((a,b) => a.date.localeCompare(b.date));
    const recus = [...F().mouvements(etat).values()].filter(m => m.paiement !== 'credit' && m.paiement !== 'forfait')
      .map(m => ({ ...m, nom:nom(m.ref) })).sort((a,b) => b.date.localeCompare(a.date));
    const refs = new Set([...(pr.clients || []).map(c => c.ref),...pr.seances.map(s => s.ref),...pr.avances.map(a => a.ref),...etat.dossiers.filter(d => d.ref && forfait(etat,d.ref,jour)).map(d => d.ref)]);
    const carnets = [...refs].map(ref => {
      const seances = pr.seances.filter(s => s.ref === ref), tarif = G().tarifPresentiel(ref), credit = F().disponible(pr,ref);
      return { ref, nom:nom(ref), tarif, credit, avance:tarif ? Math.floor(credit / tarif) : 0, forfait:!!forfait(etat,ref,jour),
        faites:seances.filter(s => s.realisee).length, prochaine:seances.filter(s => !s.realisee).sort((a,b) => (a.date + a.heure).localeCompare(b.date + b.heure))[0] };
    }).sort((a,b) => a.nom.localeCompare(b.nom,'fr'));
    return { dus, prevus, recus, carnets, dossiers:etat.dossiers, nom, jour };
  }
  // Un forfait présentiel mensuel actif couvre la séance : elle n’est jamais facturée deux fois.
  function forfait(etat, ref, jour) {
    return etat.dossiers.find(d => d.ref === ref && G().offres[d.offre]?.seances > 1 && d.debut <= jour && (d.renouvelable || jour <= G().apresMois(d.debut,d.duree)));
  }
  const somme = l => l.reduce((n,x) => n + x.montant,0);

  /* ---------- Écritures ---------- */
  async function ecrire(fn, message, motif, son) {
    if (UI.occupe) return false;
    UI.occupe = true;
    const extrait = e => JSON.stringify({ d:e.dossiers, p:e.presentiel ?? null }), avant = extrait(G().etatComplet());
    try {
      await G().modifierEtat(fn,motif);
      const apres = extrait(G().etatComplet());
      UI.occupe = false; ctx?.redessiner();
      window.NK_AMBIANCE?.jouer(son || 'argent');
      if (message) window.NK_V4.toast(typeof message === 'function' ? message() : message, avant === apres ? null : async () => {
        if (UI.occupe) return;
        UI.occupe = true;
        try {
          await G().modifierEtat(e => {
            if (extrait(e) !== apres) throw Error('Le suivi a changé depuis. Annulation impossible.');
            const o = JSON.parse(avant); e.dossiers = o.d; if (o.p) e.presentiel = o.p; else delete e.presentiel;
          },'Annulation de la dernière action');
          window.NK_AMBIANCE?.jouer('annule'); window.NK_V4.toast('Action annulée.');
        } catch (x) { window.NK_V4.toast(x.message); }
        UI.occupe = false; ctx?.redessiner();
      });
      return true;
    } catch (e) { UI.occupe = false; UI.info = e.message; window.NK_AMBIANCE?.jouer('erreur'); throw e; }
  }
  const pre = e => (e.presentiel ||= { seances:[], avances:[] });
  function encaisser(etat, m, moyen, date, montant) {
    if (m.type === 'echeance') {
      const d = etat.dossiers.find(x => x.id === m.dossier);
      if (!d || d.paye[m.echeance]) throw Error('Ce paiement est déjà enregistré.');
      d.paye[m.echeance] = { moyen, date, montant };
    } else {
      const s = pre(etat).seances.find(x => x.id === m.seance);
      if (!s || s.paiement) throw Error('Cette séance est déjà réglée.');
      s.paiement = 'direct'; s.encaisse = date; s.moyen = moyen;
      if (montant !== s.prix) s.encaisseMontant = montant;
    }
  }
  function ajouterAvance(etat, ref, montant, tarif, moyen, date) {
    const p = pre(etat);
    p.avances.push({ id:uid(), ref, date, montant, tarif, moyen });
    // Le paiement d’avance règle d’abord les séances déjà faites, de la plus ancienne à la plus récente.
    p.seances.filter(s => s.ref === ref && s.realisee && !s.paiement && s.prix > 0).sort((a,b) => a.date.localeCompare(b.date)).forEach(s => {
      // Une séance réglée par un pack compte pour une séance du pack, au tarif du pack.
      if (s.prix > tarif && F().disponible(p,ref) >= tarif) { s.prixInitial = s.prix; s.prix = tarif; }
      F().affecter(p,s);
    });
  }
  function regler(etat, s, jour) {
    if (s.paiement) return 'deja';
    if (forfait(etat,s.ref,jour)) { s.paiement = 'forfait'; return 'forfait'; }
    if (!s.prix) return 'gratuit';
    return F().affecter(pre(etat),s) ? 'avance' : 'du';
  }
  const issue = (r, nom, prix) => ({ forfait:'Séance de ' + nom + ' notée, comprise dans son forfait.', avance:'Séance de ' + nom + ' notée, retirée de ses séances d’avance.',
    du:'Séance de ' + nom + ' notée. ' + euros(prix) + ' à encaisser.' })[r] || 'Séance de ' + nom + ' notée.';

  /* ---------- Fenêtres ---------- */
  const moyens = () => G().moyens;
  function dernierMoyen(ref) {
    const e = G().etatComplet(), l = [];
    e.dossiers.filter(d => d.ref === ref || d.id === ref).forEach(d => Object.values(d.paye).forEach(p => l.push([p.date,p.moyen])));
    (e.presentiel?.avances || []).concat(e.presentiel?.seances || []).filter(x => x.ref === ref && x.moyen).forEach(x => l.push([x.encaisse || x.date,x.moyen]));
    return l.filter(x => x[1]).sort((a,b) => String(b[0]).localeCompare(String(a[0])))[0]?.[1] || 'Espèces';
  }
  const champMoyen = v => '<fieldset class="v4-puces"><legend>Payé comment ?</legend>' + [...new Set(moyens().concat(v))].map(m =>
    '<label><input type="radio" name="moyen" value="' + sur(m) + '"' + (m === v ? ' checked' : '') + '><span>' + sur(m.replace('Carte cadeau ','Carte ')) + '</span></label>').join('') + '</fieldset>';
  const champDate = (jour, max = jour, lib = 'Reçu le') => '<label>' + lib + '<input type="date" name="date" value="' + sur(jour) + '"' + (max ? ' max="' + sur(max) + '"' : '') + ' required></label>';
  const champMontant = (v, lib = 'Montant (€)') => '<label>' + lib + '<input name="montant" inputmode="decimal" autocomplete="off" value="' + (v ? sur(String(v / 100).replace('.',',')) : '') + '" required></label>';

  function feuillePaiement(m) {
    const jour = G().aujourdRappels();
    window.NK_V4.feuille({ titre:m.nom, sous:m.quoi + ' du ' + jourCourt(m.date), famille:'argent', action:'Paiement reçu',
      corps:champMoyen(dernierMoyen(m.ref)) + '<div class="v4-duo">' + champMontant(m.montant) + champDate(jour) + '</div>',
      valider:f => { const montant = centimes(f.montant.value); return ecrire(e => encaisser(e,m,f.moyen.value,f.date.value,montant), euros(montant) + ' reçus de ' + m.nom + '.'); } });
  }

  function choisirClient(titre, suite) {
    const M = lire(), vus = new Map();
    M.carnets.forEach(c => vus.set(c.ref,c.nom)); (ctx.contacts || []).forEach(c => vus.set(c.ref,c.nom));
    const l = [...vus].sort((a,b) => a[1].localeCompare(b[1],'fr'));
    window.NK_V4.feuille({ titre, famille:'argent', liste:l.map(([ref,nom]) => ({ nom, faire:() => suite(ref,nom) })), pied:{ nom:'＋ Nouveau client présentiel', faire:() => nouveauPresentiel(suite) } });
  }
  function nouveauPresentiel(suite) {
    window.NK_V4.feuille({ titre:'Nouveau client présentiel', famille:'argent', action:'Continuer', corps:'<label>Prénom et nom<input name="nom" maxlength="120" required autocomplete="off"></label>',
      valider:async f => {
        const nom = f.nom.value.trim(); if (!nom) throw Error('Indique un nom.');
        const ref = 'pr_' + uid();
        await ecrire(e => { const p = pre(e); (p.clients ||= []).push({ ref, nom }); });
        setTimeout(() => suite(ref,nom));
      } });
  }

  function paiementLibre(ref, nom) {
    const M = lire(), jour = M.jour, liste = M.dus.concat(M.prevus).filter(m => m.ref === ref).map(m => ({ nom:m.quoi + ' du ' + jourCourt(m.date), aide:euros(m.montant), faire:() => feuillePaiement(m) }));
    const d = M.dossiers.find(x => x.ref === ref && x.mode === 'mensuel');
    if (d && !liste.length) {
      const date = G().echeances({ ...d, renouvelable:d.renouvelable },plus(jour,400)).find(x => !d.paye[x]);
      if (date) liste.push({ nom:'Mensualité du ' + jourCourt(date) + ', en avance', aide:euros(d.montant), faire:() => feuillePaiement({ type:'echeance', ref, dossier:d.id, echeance:date, date, montant:d.montant, nom, quoi:'Mensualité' }) });
    }
    const tarif = G().tarifPresentiel(ref), t = G().offres;
    [[1,t.p1.prix * 100],[2,t.p2.prix * 100],[4,t.p4.prix * 100]].forEach(([n,p]) => liste.push({ nom:n + (n > 1 ? ' séances' : ' séance') + ' d’avance', aide:euros(p), faire:() => avance(ref,nom,n,p) }));
    liste.push({ nom:'Autre nombre de séances', faire:() => avance(ref,nom,0,0,tarif) });
    window.NK_V4.feuille({ titre:nom, sous:'Qu’est-ce qu’il ou elle te règle ?', famille:'argent', liste });
  }
  function avance(ref, nom, n, montant) {
    const jour = G().aujourdRappels();
    window.NK_V4.feuille({ titre:nom, sous:n ? n + (n > 1 ? ' séances' : ' séance') + ' d’avance' : 'Séances d’avance', famille:'argent', action:'Paiement reçu',
      corps:champMoyen(dernierMoyen(ref)) + '<div class="v4-duo"><label>Nombre de séances<input name="nb" type="number" min="1" max="60" value="' + (n || '') + '" required></label>' + champMontant(montant,'Total reçu (€)') + '</div>' + champDate(jour) +
        '<p class="v4-note">Les séances déjà faites et non réglées sont comptées en premier, au tarif de ce pack.</p>',
      valider:f => {
        const total = centimes(f.montant.value), nb = Number(f.nb.value), tarif = Math.round(total / nb);
        if (!Number.isInteger(nb) || nb < 1) throw Error('Indique un nombre de séances.');
        return ecrire(e => ajouterAvance(e,ref,total,tarif,f.moyen.value,f.date.value), euros(total) + ' reçus de ' + nom + ', ' + nb + (nb > 1 ? ' séances' : ' séance') + ' d’avance.');
      } });
  }

  function seanceFaite(ref, nom) {
    const M = lire(), c = M.carnets.find(x => x.ref === ref), jour = M.jour, p = c?.prochaine;
    if (p && p.date <= jour) return terminer(p,nom);
    let r; const tarif = c?.tarif ?? G().tarifPresentiel(ref);
    window.NK_V4.feuille({ titre:'Séance faite', sous:nom, famille:'argent', action:'Noter la séance',
      corps:'<div class="v4-duo">' + champDate(jour,jour,'Date') + '<label>Heure<input type="time" name="heure" value="' + heure() + '" required></label></div>' +
        (c?.forfait ? '<p class="v4-note">Comprise dans son forfait du mois.</p>' : champMontant(tarif,'Tarif (€)') + '<p class="v4-note">' + (c?.avance ? c.avance + (c.avance > 1 ? ' séances' : ' séance') + ' d’avance : rien à encaisser.' : 'Pas de séance d’avance : le montant ira dans « À encaisser ».') + '</p>') +
        '<label>Note (facultatif)<textarea name="note" rows="2" maxlength="2000"></textarea></label>',
      valider:f => {
        const prix = c?.forfait ? tarif : centimes(f.montant.value), s = { id:uid(), ref, date:f.date.value, heure:f.heure.value, prix, realisee:true, auto:true, paiement:'', note:f.note.value.trim() };
        return ecrire(e => {
          if (pre(e).seances.some(x => x.ref === ref && x.date === s.date && x.heure === s.heure)) throw Error('Une séance existe déjà à cet horaire.');
          pre(e).seances.push({ ...s }); r = regler(e,pre(e).seances.at(-1),jour);
        },() => issue(r,nom,prix),undefined,'seance');
      } });
  }
  async function terminer(s, nom) {
    const jour = G().aujourdRappels(); let texte = '';
    try {
      await ecrire(e => {
        const x = pre(e).seances.find(y => y.id === s.id);
        if (!x || x.realisee) throw Error('Cette séance a déjà été notée.');
        x.realisee = true; if (x.date > jour) x.date = jour;
        texte = issue(regler(e,x,jour),nom,x.prix);
      },() => texte,undefined,'seance');
    } catch (e) { window.NK_V4.toast(e.message); }
  }
  function programmer(ref, nom) {
    const jour = G().aujourdRappels(), tarif = G().tarifPresentiel(ref);
    window.NK_V4.feuille({ titre:'Programmer une séance', sous:nom, famille:'argent', action:'Programmer',
      corps:'<div class="v4-duo"><label>Date<input type="date" name="date" value="' + plus(jour,1) + '" min="' + jour + '" required></label><label>Heure<input type="time" name="heure" value="18:00" required></label></div>' + champMontant(tarif,'Tarif (€)'),
      valider:f => { const s = { id:uid(), ref, date:f.date.value, heure:f.heure.value, prix:centimes(f.montant.value), realisee:false, auto:true, paiement:'', note:'' };
        return ecrire(e => { if (pre(e).seances.some(x => x.ref === ref && x.date === s.date && x.heure === s.heure)) throw Error('Une séance existe déjà à cet horaire.'); pre(e).seances.push(s); }, 'Séance de ' + nom + ' programmée le ' + jourCourt(s.date) + ' à ' + s.heure + '.'); } });
  }
  function carnet(ref) {
    const M = lire(), c = M.carnets.find(x => x.ref === ref); if (!c) return;
    const l = [{ nom:'Noter une séance faite', faire:() => seanceFaite(ref,c.nom) },{ nom:'Programmer une séance', faire:() => programmer(ref,c.nom) },{ nom:'Paiement reçu', faire:() => paiementLibre(ref,c.nom) }];
    if (c.prochaine) l.push({ nom:'Annuler la séance du ' + jourCourt(c.prochaine.date) + ' à ' + c.prochaine.heure, danger:true, faire:() => ecrire(e => { const p = pre(e); p.seances = p.seances.filter(s => s.id !== c.prochaine.id || s.realisee); },'Séance annulée.').catch(e => window.NK_V4.toast(e.message)) });
    window.NK_V4.feuille({ titre:c.nom, sous:resumeCarnet(c), famille:'argent', liste:l });
  }
  const resumeCarnet = c => c.forfait ? 'Forfait mensuel actif' : c.avance ? c.avance + (c.avance > 1 ? ' séances' : ' séance') + ' d’avance' : c.credit ? euros(c.credit) + ' d’avance' : 'Paie à la séance';

  function corriger(m) {
    const titre = { echeance:'Mensualité', avance:'Séances d’avance', seance:'Séance' }[m.type], actuel = m.moyen || (G().etatComplet().presentiel?.[m.type === 'avance' ? 'avances' : 'seances'] || []).find(x => x.id === (m.avance || m.seance))?.moyen || '';
    window.NK_V4.feuille({ titre:m.nom, sous:titre + ' · reçu le ' + jourCourt(m.date), famille:'argent', action:'Enregistrer la correction',
      corps:(m.type === 'echeance' ? champMoyen(actuel || 'Espèces') : '') + '<div class="v4-duo">' + champMontant(m.montant) + '<label>Reçu le<input type="date" name="date" value="' + sur(m.date) + '" max="' + G().aujourdRappels() + '" required></label></div>',
      valider:f => {
        const montant = centimes(f.montant.value), date = f.date.value;
        return ecrire(e => {
          if (m.type === 'echeance') { const d = e.dossiers.find(x => x.id === m.dossier); if (!d?.paye[m.echeance]) throw Error('Ce paiement a changé.'); d.paye[m.echeance] = { moyen:f.moyen.value, date, montant }; }
          else if (m.type === 'avance') { const a = pre(e).avances.find(x => x.id === m.avance); if (!a) throw Error('Ce paiement a changé.'); if (montant < F().utilise(pre(e),a.id)) throw Error('Une partie est déjà utilisée : le montant ne peut pas descendre sous ' + euros(F().utilise(pre(e),a.id)) + '.'); a.montant = montant; a.date = date; }
          else { const s = pre(e).seances.find(x => x.id === m.seance); if (s?.paiement !== 'direct') throw Error('Ce paiement a changé.'); s.encaisse = date; s.encaisseMontant = montant; }
        },'Paiement corrigé.','Correction depuis Argent');
      },
      danger:{ nom:'Supprimer ce paiement', faire:() => ecrire(e => {
        if (m.type === 'echeance') delete e.dossiers.find(x => x.id === m.dossier)?.paye[m.echeance];
        else if (m.type === 'avance') {
          const p = pre(e);
          // Les séances réglées par cette avance redeviennent à encaisser, sauf si une autre avance les couvre.
          const touchees = p.seances.filter(s => F().debits(s).some(d => d.avance === m.avance));
          touchees.forEach(s => { if (s.prixInitial) { s.prix = s.prixInitial; delete s.prixInitial; } s.paiement = ''; delete s.avance; delete s.debitsCredit; });
          p.avances = p.avances.filter(a => a.id !== m.avance); touchees.forEach(s => F().affecter(p,s));
        } else { const s = pre(e).seances.find(x => x.id === m.seance); if (s) { s.paiement = ''; delete s.encaisse; delete s.encaisseMontant; delete s.moyen; } }
      },'Paiement supprimé.','Suppression depuis Argent','annule') } });
  }

  function abonnement(d) {
    const nom = [d.prenom,d.nom].filter(Boolean).join(' '), n = Object.keys(d.paye).length;
    window.NK_V4.feuille({ titre:nom, sous:G().offres[d.offre].nom + ' · depuis le ' + jourCourt(d.debut), famille:'argent', action:'Enregistrer',
      corps:champMontant(d.montant,'Montant par mois (€)') + '<label>Durée en mois<input name="duree" type="number" min="1" max="120" value="' + sur(d.duree) + '" required></label><label class="v4-case"><input type="checkbox" name="renouvelable"' + (d.renouvelable ? ' checked' : '') + '><span>Continue tant que je ne l’arrête pas</span></label><p class="v4-note">' + n + (n > 1 ? ' paiements reçus' : ' paiement reçu') + '. Le nouveau montant ne change pas les paiements déjà reçus.</p>',
      valider:f => { const montant = centimes(f.montant.value), duree = Number(f.duree.value); return ecrire(e => {
        const x = e.dossiers.find(y => y.id === d.id); if (!x) throw Error('Ce suivi a changé.');
        Object.values(x.paye).forEach(p => { if (p.montant == null) p.montant = x.montant; });
        x.montant = montant; x.duree = duree; x.renouvelable = f.renouvelable.checked;
      },'Suivi de ' + nom + ' mis à jour.'); } });
  }
  function nouveauSuivi() {
    const jour = G().aujourdRappels(), o = G().offres;
    window.NK_V4.feuille({ titre:'Nouveau suivi payant', famille:'argent', action:'Créer le suivi',
      corps:'<label>Client<select name="ref"><option value="">Pas encore dans l’appli</option>' + (ctx.contacts || []).map(c => '<option value="' + sur(c.ref) + '">' + sur(c.nom) + '</option>').join('') + '</select></label>' +
        '<label data-nom>Prénom et nom<input name="nom" maxlength="120" autocomplete="off"></label>' +
        '<label>Formule<select name="offre">' + Object.keys(o).filter(k => k !== 'p1').map(k => '<option value="' + k + '">' + sur(o[k].nom) + '</option>').join('') + '</select></label>' +
        '<div class="v4-duo">' + champMontant(0,'Montant (€)') + '<label data-duree>Durée (mois)<input name="duree" type="number" min="1" max="120" value="6" required></label></div><label>Début du suivi<input type="date" name="date" value="' + jour + '" required></label><p class="v4-note" data-aide></p>',
      ouvert:f => {
        const maj = () => { const x = o[f.offre.value]; f.duree.value = x.duree; if (x.prix) f.montant.value = x.prix; else if (f.offre.value === 'ligne') f.montant.value = ''; f.querySelector('[data-duree]').hidden = x.mode === 'unique';
          f.querySelector('[data-aide]').textContent = x.mode === 'unique' ? 'Un seul paiement, à la date de début.' : 'Premier paiement un mois après le début, puis chaque mois.'; };
        f.offre.onchange = maj; f.ref.onchange = () => { f.querySelector('[data-nom]').hidden = !!f.ref.value; }; maj();
      },
      valider:f => {
        const nom = (f.ref.value ? ctx.contacts.find(c => c.ref === f.ref.value).nom : f.nom.value).trim(), parts = nom.split(/\s+/), x = o[f.offre.value];
        if (!nom) throw Error('Indique un nom.');
        const d = { id:uid(), ref:f.ref.value, prenom:parts.shift().slice(0,80), nom:parts.join(' ').slice(0,80), offre:f.offre.value, debut:f.date.value, duree:Number(f.duree.value), mode:x.mode, montant:centimes(f.montant.value), renouvelable:false, seances:[], paye:{} };
        return ecrire(e => { e.dossiers.push(d); },'Suivi de ' + nom + ' créé.');
      } });
  }

  /* ---------- Écran ---------- */
  const lire = () => modele(G().etatComplet(),ctx?.contacts,G().aujourdRappels());
  function afficher(esc, contacts, ref) {
    const etat = G().etatComplet();
    if (!etat) return '<h1>Argent</h1><p class="v4-vide">' + esc(G().erreurSuivi() || 'Chargement…') + '</p>';
    ctx = { ...(ctx || {}), esc, contacts };
    const M = lire(), F1 = x => !ref || x.ref === ref, mois = UI.mois || (UI.mois = M.jour.slice(0,7)), an = mois.slice(0,4);
    const dus = M.dus.filter(F1), prevus = M.prevus.filter(F1), recus = M.recus.filter(F1), duMois = recus.filter(m => m.date.slice(0,7) === mois);
    const barres = MOIS.map((l,i) => { const k = an + '-' + String(i + 1).padStart(2,'0'); return { k, l, v:somme(recus.filter(m => m.date.slice(0,7) === k)) }; }), max = Math.max(1,...barres.map(b => b.v));
    const ligneDu = (m,i,g) => '<li><div><b>' + esc(m.nom) + '</b><small>' + esc(m.quoi) + ' du ' + jourCourt(m.date) + '</small></div><strong>' + euros(m.montant) + '</strong><button type="button" class="v4-ok" data-ar-du="' + g + i + '">Reçu</button></li>';
    let h = '<div class="v4-tete"><h1>' + (ref ? esc(M.nom(ref)) : 'Argent') + '</h1></div>';
    h += '<section class="v4-hero"><div class="v4-hero-l"><button type="button" data-ar-mois="-1" aria-label="Mois précédent">‹</button><span>Encaissé en ' + MOIS[Number(mois.slice(5)) - 1] + ' ' + an + '</span><button type="button" data-ar-mois="1" aria-label="Mois suivant"' + (mois >= M.jour.slice(0,7) ? ' disabled' : '') + '>›</button></div>' +
      '<strong class="v4-gros">' + euros(somme(duMois)) + '</strong>' +
      '<div class="v4-barres" role="img" aria-label="Encaissé par mois en ' + an + ' : ' + esc(barres.filter(b => b.v).map(b => b.l + ' ' + euros(b.v)).join(', ') || 'aucun paiement') + '">' + barres.map(b => '<i class="' + (b.k === mois ? 'on' : '') + (b.v ? '' : ' zero') + '" style="--h:' + Math.round(b.v / max * 100) + '%"><em>' + b.l[0].toUpperCase() + '</em></i>').join('') + '</div>' +
      '<p>' + an + ' : <b>' + euros(somme(recus.filter(m => m.date.slice(0,4) === an))) + '</b></p></section>';
    h += '<div class="v4-actions"><button type="button" class="v4-b plein" data-ar="paiement">Paiement reçu</button><button type="button" class="v4-b" data-ar="seance">Séance faite</button></div>';
    h += '<section class="v4-bloc"><header><h2>À encaisser</h2><b>' + euros(somme(dus)) + '</b></header>' + (dus.length ? '<ul class="v4-liste">' + dus.map((m,i) => ligneDu(m,i,'d')).join('') + '</ul>' : '<p class="v4-vide">Tout est réglé.</p>') +
      (prevus.length ? '<h3>Dans les 7 jours</h3><ul class="v4-liste doux">' + prevus.map((m,i) => ligneDu(m,i,'p')).join('') + '</ul>' : '') + '</section>';
    const carnets = M.carnets.filter(F1);
    if (carnets.length || !ref) h += '<section class="v4-bloc"><header><h2>Présentiel</h2></header>' + (carnets.length ? '<ul class="v4-liste">' + carnets.map(c =>
      '<li><button type="button" class="v4-nom" data-ar-carnet="' + esc(c.ref) + '"><b>' + esc(c.nom) + '</b><small' + (c.avance || c.forfait ? ' class="ok"' : '') + '>' + esc(resumeCarnet(c)) + '</small><small>' + (c.prochaine ? 'Prochaine : ' + jourCourt(c.prochaine.date) + ' à ' + sur(c.prochaine.heure) : c.faites + (c.faites > 1 ? ' séances faites' : ' séance faite')) + '</small></button><button type="button" class="v4-ok" data-ar-faite="' + esc(c.ref) + '">Séance faite</button></li>').join('') + '</ul>' : '<p class="v4-vide">Aucun client en présentiel. Touche « Séance faite » pour en ajouter un.</p>') + '</section>';
    h += '<section class="v4-bloc"><header><h2>Reçu en ' + MOIS[Number(mois.slice(5)) - 1] + '</h2><b>' + euros(somme(duMois)) + '</b></header>' + (duMois.length ? '<ul class="v4-liste doux">' + duMois.map((m,i) => '<li><button type="button" class="v4-nom" data-ar-recu="' + i + '"><b>' + esc(m.nom) + '</b><small>' + jourCourt(m.date) + ' · ' + ({ echeance:'Mensualité', avance:'Séances d’avance', seance:'Séance' })[m.type] + (m.moyen ? ' · ' + esc(m.moyen) : '') + '</small></button><strong>' + euros(m.montant) + '</strong></li>').join('') + '</ul>' : '<p class="v4-vide">Aucun paiement ce mois-ci.</p>') + '</section>';
    const suivis = M.dossiers.filter(d => (!ref || d.ref === ref) && d.mode === 'mensuel');
    h += '<section class="v4-bloc"><header><h2>Suivis mensuels</h2></header>' + (suivis.length ? '<ul class="v4-liste doux">' + suivis.map(d => { const n = Object.keys(d.paye).length; return '<li><button type="button" class="v4-nom" data-ar-suivi="' + esc(d.id) + '"><b>' + esc([d.prenom,d.nom].filter(Boolean).join(' ')) + '</b><small>' + (d.renouvelable ? n + ' payés, sans date de fin' : n + ' payés sur ' + sur(d.duree)) + '</small></button><strong>' + euros(d.montant) + '<small>/mois</small></strong></li>'; }).join('') + '</ul>' : '') + (ref ? '' : '<button type="button" class="v4-ajout" data-ar="suivi">＋ Nouveau suivi payant</button>') + '</section>';
    return h + '<button type="button" class="v4-lien" data-ar="detail">Historique détaillé et anciens écrans</button>';
  }
  function lier(vue, o) {
    ctx = { ...ctx, ...o };
    if (!G().etatComplet()) return;
    const M = lire(), F1 = x => !o.ref || x.ref === o.ref, dus = { d:M.dus.filter(F1), p:M.prevus.filter(F1) }, duMois = M.recus.filter(m => F1(m) && m.date.slice(0,7) === UI.mois);
    const tous = (s,fn) => vue.querySelectorAll(s).forEach(b => { b.onclick = () => fn(b); });
    tous('[data-ar-mois]',b => { const d = new Date(UI.mois + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + Number(b.dataset.arMois)); UI.mois = d.toISOString().slice(0,7); o.redessiner(); });
    tous('[data-ar-du]',b => feuillePaiement(dus[b.dataset.arDu[0]][Number(b.dataset.arDu.slice(1))]));
    tous('[data-ar-carnet]',b => carnet(b.dataset.arCarnet));
    tous('[data-ar-faite]',b => seanceFaite(b.dataset.arFaite,M.nom(b.dataset.arFaite)));
    tous('[data-ar-recu]',b => corriger(duMois[Number(b.dataset.arRecu)]));
    tous('[data-ar-suivi]',b => abonnement(M.dossiers.find(d => d.id === b.dataset.arSuivi)));
    tous('[data-ar]',b => ({ paiement:() => action('paiement',o.ref), seance:() => action('seance',o.ref), suivi:nouveauSuivi, detail:o.detail })[b.dataset.ar]());
  }
  function action(type, ref) {
    if (!G().etatComplet()) return window.NK_V4.toast('Le suivi se charge encore.');
    const suite = type === 'paiement' ? paiementLibre : seanceFaite;
    if (ref) suite(ref,lire().nom(ref)); else choisirClient(type === 'paiement' ? 'Qui te règle ?' : 'Séance avec qui ?',suite);
  }
  const preparer = o => { ctx = { ...(ctx || {}), ...o }; };
  window.NK_ARGENT = { afficher, lier, action, preparer, modele, euros, jourCourt, _regler:regler, _avance:ajouterAvance };
})();

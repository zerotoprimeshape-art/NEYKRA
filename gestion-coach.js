(function () {
  'use strict';
  var CLE = 'nk_coach_gestion_v1';
  var coachLocal=window.NK_COACH_VAULT?.local||localStorage;
  var offres = {
    ligne: { nom: 'Accompagnement en ligne', mode: 'mensuel', duree: 6 },
    p1: { nom: 'Présentiel · séance à l’unité', mode: 'unique', duree: 1, seances: 1, prix: 70 },
    p2: { nom: 'Présentiel · 2x/mois', mode: 'mensuel', duree: 1, seances: 2, prix: 120 },
    p4: { nom: 'Présentiel · 4x/mois', mode: 'mensuel', duree: 1, seances: 4, prix: 200 },
    training: { nom: 'Programmation d’entraînement seule', mode: 'unique', duree: 1, prix: 119 },
    repas: { nom: 'Plan alimentaire sur 7 jours', mode: 'unique', duree: 1, prix: 100 }
  };
  var moyens = ['Espèces', 'GoCardless', 'Stripe', 'Carte cadeau Carrefour', 'Carte cadeau TotalEnergies', 'Virement', 'Autre'];
  var formulaires = {
    trois: { nom: 'Bilan de satisfaction à 3 mois', questions: ['Depuis le début, qu’est-ce qui a le plus changé pour toi ?', 'Qu’est-ce qui t’a le plus aidé et pourquoi ?', 'Qu’est-ce qui pourrait être plus simple pour la suite ?'] },
    presentiel: { nom: 'Retour sur les séances en présentiel', questions: ['Qu’est-ce que les séances t’ont aidé à comprendre ou à faire différemment ?', 'Quel exercice ou conseil t’a le plus marqué ?', 'Qu’aimerais-tu travailler la prochaine fois ?'] },
    fin: { nom: 'Bilan de fin de coaching', questions: ['Quel était ton point de départ ?', 'Quels résultats ou habitudes retiens-tu ?', 'Qu’est-ce que tu améliorerais dans l’accompagnement ?'] }
  };
  var etat, erreur = '', erreurConnexion = false, lectureServeur = false, apiServeur, revision, enCours, charge, liensGoogle = {}, editeursGoogle = {};

  function lire() {
    try {
      return JSON.parse(coachLocal.getItem(CLE) || 'null') || { dossiers: [], liens: {}, envois: {} };
    } catch (e) {
      erreur = 'Les données locales sont illisibles ou le stockage est indisponible.';
      return { dossiers: [], liens: {}, envois: {} };
    }
  }

  function vide(etat) {
    return !etat.dossiers.length && !Object.keys(etat.liens).length && !Object.keys(etat.envois).length;
  }

  function connecter(api, dessiner, reessayer) {
    apiServeur = api;
    if (lectureServeur || enCours || (charge && !reessayer)) return;
    const importerLocal = revision === undefined;
    if(importerLocal)etat=lire();
    charge = true; lectureServeur = true;
    Promise.all([
      api({ a: 'coach_gestion_lire' }),
      api({ a: 'coach_formulaires' }).catch(function () { return {}; })
    ]).then(async function (r) {
      if (r[0].revision === undefined) throw Error();
      revision = r[0].revision;
      erreur = ''; erreurConnexion = false;
      var local = etat, distant = r[0].etat;
      if (distant) etat = distant;
      else if (importerLocal && !vide(local)) await sauvegarder(local);
      Object.keys(r[1].formulaires || {}).forEach(function (k) {
        liensGoogle[k] = r[1].formulaires[k].url;
        editeursGoogle[k] = r[1].formulaires[k].edition;
      });
      if (distant && importerLocal) {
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
      erreurConnexion = true;
    }).finally(function () { lectureServeur = false; dessiner(); });
  }

  const finance=window.NK_COACH_PAIEMENTS;

  async function sauvegarder(suivant,motif) {
    var r = await apiServeur({ a: 'coach_gestion_ecrire', revision: revision, etat: suivant, ...(motif?{motifFinance:motif}:{}) });
    revision = r.revision;
    etat = suivant;
    try { await coachLocal.removeItem(CLE); } catch (e) {}
  }

  async function enregistrer(changer,motif) {
    if (revision === undefined || erreurConnexion || lectureServeur || enCours) {
      erreur = enCours ? 'Enregistrement en cours.' : 'Connexion au suivi indisponible.';
      return false;
    }
    enCours = true;
    var suivant = JSON.parse(JSON.stringify(etat));
    try {
      changer(suivant);
      await sauvegarder(suivant,motif);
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
  function credit(d) {
    var n = offres[d.offre] && offres[d.offre].seances; if (!n || !d.montant || !d.seances) return '';
    var paye = Object.keys(d.paye).reduce(function (t, k) { var p = d.paye[k]; return t + (p.montant == null ? d.montant : p.montant); }, 0);
    var solde = paye - d.seances.length * Math.round(d.montant / n);
    return solde >= 0 ? '<br><span style="color:#48c887;font-weight:800">Crédit ' + euros(solde) + '</span>' : '<br><span style="color:#efa854;font-weight:800">Séances dues ' + euros(-solde) + '</span>';
  }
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

  function rappelsPlanifies(aujourd) {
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
      if (d.duree >= 3 || d.renouvelable) dates.push({ d: d, type: 'trois', date: trois, cle: cleRappel(client, 'trois', d.id) });
      var fin = apresMois(d.debut, d.duree);
      if (!d.renouvelable) dates.push({ d: d, type: 'fin', date: fin, cle: cleRappel(client, 'fin', d.id) });
    });
    Object.keys(seances).forEach(function (client) {
      var item = seances[client], date = item.dates.sort()[2];
      if (date) dates.push({ d: item.d, type: 'presentiel', date: date, cle: cleRappel(client, 'presentiel', '3-seances') });
    });
    return dates.sort(function (a,b) { return a.date.localeCompare(b.date); });
  }

  const rappelsCoach = window.NK_COACH_RAPPELS;
  let magasinRappels;
  let erreurRappels = '';
  let retourRappels = '';
  let historiqueOuvert = false;
  let avenirOuvert = false;
  function magasin() {
    return magasinRappels || (magasinRappels=rappelsCoach.ouvrir(coachLocal,navigator.locks));
  }
  function rappelSeance(s) {
    return {id:'seance:'+s.id,source:'presentiel',seance:s.id,ref:s.ref,
      nom:clientsPresentiel().find(c=>c.ref===s.ref)?.nom||'Client',action:'Séance en présentiel · '+s.heure,echeance:s.date};
  }
  function listeRappels(refDossier) {
    const jour=rappelsCoach.aujourdhui();
    const envois=etat.envois || {};
    const planifies=rappelsPlanifies(jour);
    const rappels=new Map(planifies.map(r=>[r.cle,{
      id:r.cle,source:'messages',ref:cleClient(r.d),nom:nom(r.d),type:r.type,
      action:formulaires[r.type].nom,echeance:r.date
    }]));
    Object.keys(envois).forEach(id=>{
      if (rappels.has(id)) return;
      const [ref,type]=id.split('|');
      if (!ref||!Object.hasOwn(formulaires,type)||!rappelsCoach.dateValide(envois[id])) return;
      const dossier=etat.dossiers.find(d=>cleClient(d)===ref);
      rappels.set(id,{id,source:'messages',ref,nom:dossier?nom(dossier):'Suivi archivé',type,action:formulaires[type].nom});
    });
    for(const s of presentielV2()?.seances||[]){
      if(!s.realisee){const ligne=rappelSeance(s);rappels.set(ligne.id,ligne);}
    }
    let local;
    try { local=magasin().lire(); erreurRappels=''; }
    catch (_) { local=rappelsCoach.vide(); erreurRappels='Stockage des tâches et reports indisponible sur cet appareil.'; }
    return rappelsCoach.lister(local,[...rappels.values()],envois,jour).filter(l=>!refDossier||l.ref===refDossier);
  }
  function raccourciFormulaire(type) {
    const lien=etat.liens[type] || liensGoogle[type];
    return typeof lien==='string' && /^https:\/\//i.test(lien) ? lien : '';
  }
  function lignesAtraiter() {
    return listeRappels().filter(l=>l.groupe!=='avenir'&&l.groupe!=='historique');
  }

  function titre(s) { return '<h1>' + s + '</h1><p class="lib">' + (revision === undefined ? 'Chargement du suivi synchronisé…' : 'Suivi synchronisé sur ton compte coach.') + '</p>'; }
  function options(liste, valeur, esc) {
    return liste.map(function (item) { return '<option value="' + esc(item[0]) + '"' + (item[0] === valeur ? ' selected' : '') + '>' + esc(item[1]) + '</option>'; }).join('');
  }

  function tableauAnnuel(clients, esc, refDossier) {
    if (revision === undefined) return '';
    const annee = '2027';
    const mois = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
    const indexMois = date => typeof date === 'string' && /^2027-(0[1-9]|1[0-2])-\d{2}$/.test(date) ? Number(date.slice(5,7))-1 : -1;
    const lignes = new Map();
    function ligne(id, nom, ref) {
      if (!lignes.has(id)) lignes.set(id, { nom, ref, mois:mois.map(() => ({recus:[], reste:0})), credit:0 });
      return lignes.get(id);
    }
    const clientsParRef = new Map(clients.concat(clientsPresentiel()).map(c => [c.ref,c.nom]));
    function client(ref) { return ligne('client:'+ref, clientsParRef.get(ref) || 'Ancien client', clientsParRef.has(ref) ? ref : ''); }
    function recu(l, date, montant) {
      const m = indexMois(date);
      if (m >= 0) l.mois[m].recus.push({date,montant});
    }
    function attendu(l, date, montant) {
      const m = indexMois(date);
      if (m >= 0) l.mois[m].reste += montant;
    }
    clients.filter(c=>!refDossier||c.ref===refDossier).forEach(c => client(c.ref));
    etat.dossiers.filter(d=>!refDossier||d.ref===refDossier).forEach(d => {
      const l = d.ref ? client(d.ref) : ligne('dossier:'+d.id, nom(d), '');
      if (l.nom === 'Ancien client') l.nom = nom(d);
      Object.entries(d.paye || {}).forEach(([date,p]) => recu(l,p.date || date,p.montant ?? d.montant));
      echeances(d,annee+'-12-31').forEach(date => {
        if (!d.paye?.[date]) attendu(l,date,d.montant);
      });
    });
    const presentiel = presentielV2();
    presentiel.seances.filter(s=>!refDossier||s.ref===refDossier).forEach(s => {
      const l = client(s.ref);
      if (s.paiement === 'direct') recu(l,s.encaisse || s.date,finance.montantDirect(s));
      if (!s.paiement) attendu(l,s.date,s.prix);
    });
    presentiel.avances.filter(a=>!refDossier||a.ref===refDossier).forEach(a => {
      const l = client(a.ref);
      recu(l,a.date,a.montant);
      l.credit += finance.reste(presentiel,a);
    });
    const total = m => m.recus.reduce((n,r) => n+r.montant,0);
    const chiffres = [...lignes.values()].flatMap(l => l.mois);
    const col = cell => {
      const montant = total(cell);
      const dates = cell.recus.map(r => dateFr(r.date).slice(0,5)).sort((a,b) => a.localeCompare(b, 'fr', {numeric:true}));
      return '<td>'+(cell.recus.length ? '<strong class="paie-recu">✓ '+euros(montant)+'</strong><small>Reçu · '+esc([...new Set(dates)].join(', '))+'</small>' : '')+
        (cell.reste ? '<small class="paie-reste">'+euros(cell.reste)+' à recevoir</small>' : '')+(!cell.recus.length && !cell.reste ? '—' : '')+'</td>';
    };
    return '<section class="card paie-annuelle"><dl class="ad-chiffres"><div><dt>Encaissé en 2027</dt><dd>'+euros(chiffres.reduce((n,m)=>n+total(m),0))+
      '</dd></div><div><dt>À recevoir sur les échéances et séances de 2027</dt><dd>'+euros(chiffres.reduce((n,m)=>n+m.reste,0))+'</dd></div></dl>'+
      (lignes.size ? '<div class="paie-defilement" tabindex="0" role="region" aria-label="Tableau des paiements 2027"><table><caption class="paie-legende">Paiements reçus par mois d’encaissement · Crédit disponible à ce jour</caption><thead><tr><th scope="col">Client</th><th scope="col">Actions présentiel</th><th scope="col">Encaissé 2027</th>'+
        mois.map(m=>'<th scope="col">'+m+'</th>').join('')+'</tr></thead><tbody>'+
        [...lignes.values()].sort((a,b)=>a.nom.localeCompare(b.nom,'fr')).map(l =>
          '<tr><th scope="row">'+esc(l.nom)+'</th><td><small>Crédit · '+euros(l.credit)+'</small>'+
            (l.ref ? '<div class="paie-actions"><button type="button" class="s" data-paie-action="avance" data-ref="'+esc(l.ref)+'">Ajouter un crédit</button>'+
              '<button type="button" class="s" data-paie-action="seance" data-ref="'+esc(l.ref)+'">Cocher une séance</button></div>' : '')+
            '</td><td><strong>'+euros(l.mois.reduce((n,m)=>n+total(m),0))+'</strong></td>'+l.mois.map(col).join('')+'</tr>'
        ).join('')+'</tbody></table></div>' : '<p class="lib">Aucun suivi financier.</p>')+'</section>';
  }

  function paiementsSemaine(clients, esc, ref, aujourd, journal) {
    if (revision === undefined) return '';
    const {debut,fin}=finance.semaine(aujourd), pr=presentielV2();
    const noms=new Map(clients.concat(clientsPresentiel()).map(c=>[c.ref,c.nom]));
    const tous=[...finance.mouvements(etat).values()].filter(m=>!ref||m.ref===ref);
    const dus=etat.dossiers.filter(d=>!ref||d.ref===ref).flatMap(d=>echeances(d,fin).filter(date=>date<=fin&&!d.paye[date]).map(date=>
      ({type:'echeance',ref:d.ref,nom:nom(d),dossier:d.id,echeance:date,date,montant:d.montant})));
    for(const s of pr.seances){
      if((!ref||s.ref===ref)&&!s.paiement&&s.prix>0&&s.date<=fin&&(s.realisee||s.date>=aujourd)){
        dus.push({type:'seance',ref:s.ref,seance:s.id,date:s.date,montant:s.prix});
      }
    }
    const retard=dus.filter(m=>m.date<aujourd).sort((a,b)=>a.date.localeCompare(b.date));
    const semaine=dus.filter(m=>m.date>=aujourd).sort((a,b)=>a.date.localeCompare(b.date));
    const encaisses=tous.filter(m=>m.paiement!=='credit'&&m.paiement!=='forfait').sort((a,b)=>b.date.localeCompare(a.date));
    const somme=lignes=>lignes.reduce((n,m)=>n+m.montant,0);
    const tuiles=[['En retard',somme(retard)],['À encaisser cette semaine',somme(semaine)],['Encaissé cette semaine',somme(encaisses.filter(m=>m.date>=debut&&m.date<=fin))],
      ['Crédit utilisé',somme(tous.filter(m=>m.paiement==='credit'))],['Solde de crédit',finance.disponible(pr,ref)]];
    function lignes(titre, liste, vide) {
      function lignesHtml(items) {return items.map(m=>'<li><button class="s paie-lien" type="button" data-paie-cible="'+esc(JSON.stringify(m))+'">'+
        '<span><b>'+esc(noms.get(m.ref)||m.nom||'Client')+'</b><small>'+dateFr(m.date)+' · '+({avance:'Crédit',seance:'Séance',echeance:'Échéance'}[m.type])+'</small></span><strong>'+euros(m.montant)+'</strong></button></li>').join('');}
      return '<section class="card paie-file"><h2>'+titre+'</h2>'+(liste.length?'<ul>'+lignesHtml(liste.slice(0,4))+'</ul>':'<p class="lib">'+vide+'</p>')+
        (liste.length>4?'<details><summary>Voir les '+(liste.length-4)+' autres</summary><ul>'+lignesHtml(liste.slice(4))+'</ul></details>':'')+'</section>';
    }
    return '<p class="lib paie-periode">Du '+dateFr(debut)+' au '+dateFr(fin)+'</p><dl class="paie-reperes">'+tuiles.map(([lib,m])=>
      '<div><dt>'+lib+'</dt><dd>'+euros(m)+'</dd></div>').join('')+'</dl><div class="paie-grille">'+
      lignes('Retards',retard,'Aucun retard.')+lignes('Attendus d’ici dimanche',semaine,'Aucun règlement attendu.')+lignes('Derniers encaissements',encaisses,'Aucun encaissement.')+'</div>'+
      '<details class="card" data-paie-journal="'+esc(journal?.ref||ref||'')+'"'+(journal?' open data-paie-seance="'+esc(journal.seance)+'"':'')+'><summary>'+(journal?'Historique du paiement de cette séance':'Journal des paiements')+'</summary><p class="lib" role="status"></p><ol></ol><button class="s" type="button" hidden>Afficher la suite</button></details>';
  }

  function ouvrirEcriture(vue,m) {
    if(m.type==='echeance'){
      const f=[...vue.querySelectorAll('form[data-g-form="paiement"]')].find(x=>x.dataset.id===m.dossier&&x.dataset.date===m.echeance);
      if(f){f.closest('details').open=true;f.scrollIntoView({block:'nearest'});}
      return !!f;
    }
    const bloc=vue.querySelector('[data-admin-finance]');
    return !!bloc?.ouvrirEcriture?.(m);
  }

  function lierPaiements(vue,clients,esc) {
    const activer=b=>{b.onclick=()=>ouvrirEcriture(vue,JSON.parse(b.dataset.paieCible));};
    vue.querySelectorAll('[data-paie-cible]').forEach(activer);
    const bloc=vue.querySelector('[data-paie-journal]');
    if(!bloc)return;
    const statut=bloc.querySelector('[role=status]'), liste=bloc.querySelector('ol'), suite=bloc.querySelector('button');
    const noms=new Map(clients.concat(clientsPresentiel()).map(c=>[c.ref,c.nom]));
    const valeur=m=>m?euros(m.montant)+' · '+dateFr(m.date)+(m.moyen?' · '+esc(m.moyen):''):'—';
    let curseur, initialise=false;
    async function charger() {
      suite.disabled=true;statut.textContent='Chargement…';
      try{
        const r=await apiServeur({a:'coach_paiements_journal',ref:bloc.dataset.paieJournal,...(curseur?{curseur}:{})});
        for(const e of r.evenements){
          const m=e.apres||e.avant;
          if(bloc.dataset.paieSeance&&m.seance!==bloc.dataset.paieSeance)continue;
          const li=document.createElement('li');
          const nature={avance:'Crédit',seance:'Séance',echeance:'Échéance'}[m.type];
          const date=new Date(e.date).toLocaleString('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'});
          li.innerHTML='<strong>'+esc(e.operation)+' · '+nature+'</strong> <small>'+esc(date)+'</small><p class="lib">'+
            esc(noms.get(m.ref)||m.nom||'Client')+' · '+valeur(e.avant)+' → '+valeur(e.apres)+
            ' · '+esc(e.motif)+'</p>';
          if(m.type==='seance'||e.apres){
            const b=document.createElement('button');b.type='button';b.className='s';b.textContent='Ouvrir l’écriture';
            b.onclick=()=>{if(!ouvrirEcriture(vue,m))statut.textContent='Cette écriture n’est plus dans le suivi courant.';};li.append(b);
          }
          liste.append(li);
        }
        curseur=r.curseur;
        statut.textContent=liste.children.length?'':curseur?'Aucun mouvement sur cette page.':'Aucun mouvement journalisé.';
        suite.hidden=!curseur;
      }catch(e){statut.textContent='Le journal est temporairement indisponible.';suite.hidden=false;suite.textContent='Réessayer';}
      finally{suite.disabled=false;}
    }
    suite.onclick=charger;
    bloc.ontoggle=()=>{if(bloc.open&&!initialise){initialise=true;charger();}};
    if(bloc.open)bloc.ontoggle();
  }

  function paiements(clients, esc, refDossier, filtre, journal) {
    var aujourd = rappelsCoach.aujourdhui();
    var h = titre('Paiements et crédits') + '<div data-g-erreur class="lib" role="status">' + esc(erreur) + '</div>';
    h += paiementsSemaine(clients,esc,refDossier,aujourd,journal);
    h += '<details class="card ad" data-admin-finance'+(refDossier?' data-filtre-dossier="'+esc(refDossier)+'"':'')+(filtre?' data-filtre-initial="'+esc(filtre)+'"':'')+'><summary>Séances et crédits · Historique</summary></details>';
    if (revision!==undefined) h += '<details class="card paie-archive"><summary>Paiements 2027 · Tableau annuel</summary>'+tableauAnnuel(clients,esc,refDossier)+'</details>';
    if (!refDossier) h += '<details class="card"><summary>Ajouter un suivi</summary><form data-g-form="dossier">' +
      '<label>Associer une fiche client<select name="ref">' + options([['', 'Saisie manuelle']].concat(clients.map(function (x) { return [x.ref, x.nom]; })), '', esc) + '</select></label>' +
      '<label>Prénom<input name="prenom" required maxlength="80"></label><label>Nom<input name="nom" maxlength="80"></label>' +
      '<label>Formule<select name="offre">' + options(Object.keys(offres).map(function (k) { return [k, offres[k].nom]; }), 'ligne', esc) + '</select></label>' +
      '<label>Date de début<input name="debut" type="date" value="' + aujourd + '" required></label>' +
      '<label>Durée en mois<input name="duree" type="number" min="1" max="120" value="6" required></label>' +
      '<label>Fréquence<select name="mode"><option value="mensuel">Mensuel</option><option value="unique">Paiement unique</option></select></label>' +
      '<label>Montant par échéance (€)<input name="montant" type="number" min="0" max="999999" step="0.01" required></label><p class="lib" data-g-prix></p>' +
      '<label class="g-check"><input name="renouvelable" type="checkbox"> Renouvelable chaque mois</label>' +
      '<button class="p">Ajouter le suivi</button></form></details>';

    [['Présentiel', function (d) { return presentiel(d); }], ['Accompagnements en ligne', function (d) { return d.offre === 'ligne'; }], ['Prestations seules', function (d) { return !presentiel(d) && d.offre !== 'ligne'; }]].forEach(function (g) {
      var dossiers = etat.dossiers.filter(d=>(!refDossier||d.ref===refDossier)&&g[1](d));
      h += '<h2>' + g[0] + '</h2>';
      if (!dossiers.length) h += '<p class="lib">Aucun suivi.</p>';
      dossiers.forEach(function (d) {
        var dates = echeances(d, finance.semaine(aujourd).fin);
        var du = dates.filter(function (date) { return date <= aujourd && !d.paye[date]; }).length * d.montant;
        h += '<details class="card"><summary><b>' + esc(nom(d)) + '</b> · ' + euros(du) + ' à encaisser' + credit(d) + '</summary><p>' + esc(offres[d.offre].nom) + ' · ' + euros(d.montant) + (d.mode === 'mensuel' ? ' / mois' : ' · unique') + '</p><p class="lib">Début ' + dateFr(d.debut) + ' · ' + d.duree + ' mois' + (d.renouvelable ? ' · Renouvelable' : '') + '</p>';
        h += '<details><summary>Modifier les conditions</summary><form data-g-form="conditions" data-id="' + esc(d.id) + '"><label>Montant des échéances à pointer (€)<input name="montant" type="number" min="0" max="999999" step="0.01" value="' + (d.montant / 100) + '" required></label>' +
          (d.mode === 'mensuel' ? '<label class="g-check"><input name="renouvelable" type="checkbox"' + (d.renouvelable ? ' checked' : '') + '> Renouvelable chaque mois</label>' : '') + '<button class="s">Enregistrer les conditions</button></form></details>';
        dates = Array.from(new Set(dates.concat(Object.keys(d.paye)))).sort();
        dates.forEach(function (date) {
          var p = d.paye[date];
          h += '<form class="g-ligne" data-g-form="paiement" data-id="' + esc(d.id) + '" data-date="' + date + '"><strong>' + dateFr(date) + ' · ' + (p ? 'Payé' : date <= aujourd ? 'À encaisser' : 'À venir') + '</strong>';
          if (p) h += '<span>' + euros(p.montant ?? d.montant) + ' · ' + esc(p.moyen) + ' · reçu le ' + dateFr(p.date) + '</span>'+
            '<button type="submit" class="s" value="annuler" formnovalidate>Annuler le pointage</button><details class="paie-correction"><summary>Corriger le paiement</summary>'+
            '<label>Montant reçu (€)<input type="number" max="999999" min="0" step="0.01" name="montant" value="'+((p.montant??d.montant)/100)+'" required></label>'+
            '<label>Moyen<select name="moyen" required>'+options([...new Set(moyens.concat(p.moyen))].map(m=>[m,m]),p.moyen,esc)+'</select></label>'+
            '<label>Reçu le<input name="recu" type="date" value="'+esc(p.date||date)+'" max="'+aujourd+'" required></label>'+
            '<label>Motif de la correction<input name="motif" maxlength="500" required></label><button class="s" value="corriger">Enregistrer la correction</button></details>';
          else h += '<label>Moyen<select name="moyen" required>' + options([['', 'Choisir']].concat(moyens.map(function (m) { return [m, m]; })), '', esc) + '</select></label><label>Reçu le<input name="recu" type="date" value="' + aujourd + '" required></label><label class="g-check"><input type="checkbox" name="paye" required> Paiement reçu</label><button class="s">Enregistrer</button>';
          h += '</form>';
        });
        if (presentiel(d)) {
          h += '<details class="g-reg"><summary style="border:2px solid #48c887;border-radius:12px;padding:12px;font-weight:800;color:#48c887">Enregistrer une séance</summary><form data-g-form="seance" data-id="' + esc(d.id) + '"><label>Date de séance<input type="date" max="' + aujourd + '" name="date" value="' + aujourd + '" required style="width:100%;max-width:100%;box-sizing:border-box"></label><label class="g-check"><input type="checkbox" name="fait"> Séance réalisée</label></form></details>';
          h += '<details class="g-hist"><summary>Séances réalisées (' + d.seances.length + ')</summary>';
          d.seances.forEach(function (s) { h += '<form class="g-ligne" data-g-form="annuler-seance" data-id="' + esc(d.id) + '" data-seance="' + esc(s.id) + '"><span>' + dateFr(s.date) + '</span><button class="s">Annuler la séance du suivi</button></form>'; });
          h += '</details>';
        }
        h += '</details>';
      });
    });
    return h;
  }

  function questionnaire(client, esc) {
    if (!client) return '';
    return '<details class="card" data-cl-tuile="questionnaire"><summary>Envoyer un questionnaire</summary><form data-g-form="questionnaire" data-client="' + esc(client.ref) + '" data-nom="' + esc(client.nom) + '">' +
      '<label>Questionnaire<select name="type">' + options(Object.keys(formulaires).map(function (k) { return [k, formulaires[k].nom]; }), '', esc) + '</select></label><button class="p">Préparer le message</button><div data-g-message></div></form></details>';
  }

  function carteRappel(l,esc,index) {
    if(l.seance)return '<article class="nk-rappel-ligne" data-rappel-id="'+esc(l.id)+'" data-source-rappel="presentiel">'+
      '<div><strong>'+esc(l.action)+'</strong><p class="lib">'+esc(l.nom)+' · '+dateFr(l.echeance)+'</p></div>'+
      '<button class="s" type="button" data-pr-rappel-seance="'+esc(l.seance)+'" data-ref="'+esc(l.ref)+'">Ouvrir cette séance</button></article>';
    const url=l.type?raccourciFormulaire(l.type):'';
    const historique=l.groupe==='historique';
    const formulaire='nk-rappel-form-'+index;
    return '<article class="nk-rappel-ligne" data-rappel-id="'+esc(l.id)+'" data-source-rappel="'+l.source+'" data-suivi-rappel="'+esc(JSON.stringify(l.suivi))+'">'+
      '<div><strong>'+esc(l.action)+'</strong><span class="nk-rappel-pill" data-etat="'+esc(l.statut)+'">'+esc(l.statut)+'</span>'+
      '<p class="lib">'+esc(l.nom)+(l.faitLe?' · '+esc(dateFr(l.faitLe)):l.echeance?' · dû le '+esc(dateFr(l.echeance)):'')+'</p></div>'+
      '<div class="nk-rappel-actions">'+(url?'<a class="s ad-lien" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Ouvrir le formulaire</a>':'')+
      (!historique?'<button type="button" class="s" data-rappel-op="fait">Fait</button><button type="button" class="s" data-rappel-reporter>Reporter</button>':'')+
      (l.annulable?'<button type="button" class="s" data-rappel-op="annuler">'+(historique?'Annuler Fait':'Annuler le report')+'</button>':'')+
      (l.type&&!historique?'<button class="s" type="submit" form="'+formulaire+'">Préparer le message</button>':'')+'</div>'+
      (!historique?'<form data-report hidden><label>Nouvelle échéance <input type="date" name="date" required></label> <button class="s" type="submit">Confirmer le report</button> <button class="s" type="button" data-fermer-report>Fermer</button></form>':'')+
      (l.type?'<form id="'+formulaire+'" data-g-form="questionnaire" data-client="'+esc(l.ref)+'" data-nom="'+esc(l.nom)+'" data-cle="'+esc(l.id)+'">'+
        '<input type="hidden" name="type" value="'+esc(l.type)+'"><div data-g-message></div></form>':'')+
      '<p class="lib" data-rappel-statut role="status"></p></article>';
  }

  function messages(esc,refDossier) {
    var lignes=listeRappels(refDossier), index=0;
    return titre('Formulaires') + '<div data-g-erreur class="lib" role="status">'+esc(erreur)+'</div><div class="nk-rappels">'+
      (!refDossier?'<div class="nk-rappels-barre"><button class="s" type="button" data-ouvrir-tache>Ajouter une tâche ou un achat</button>'+
        '<form class="nk-rappel-creer" data-creer-tache hidden><label>Intitulé <input name="titre" required maxlength="120"></label>'+
        '<label>Type <select name="type"><option value="tache">Tâche</option><option value="achat">Achat</option></select></label>'+
        '<label>Échéance <input name="date" type="date"></label><button class="s">Ajouter</button><button class="s" type="button" data-fermer-tache>Fermer</button></form></div>':'')+
      '<p class="lib" data-rappels-etat role="status">'+esc(erreurRappels||retourRappels)+'</p>'+
      Object.entries(rappelsCoach.familles).map(([id,titre])=>{
        const groupe=lignes.filter(l=>l.groupe===id);
        const contenu=groupe.map(l=>carteRappel(l,esc,index++)).join('') || '<p class="lib">Aucune action.</p>';
        if (id==='historique'||id==='avenir') return '<details class="card" data-rappels-groupe="'+id+'"'+((id==='historique'?historiqueOuvert:avenirOuvert)?' open':'')+'><summary>'+titre+' ('+groupe.length+')</summary>'+contenu+'</details>';
        return '<section class="card" aria-label="'+titre+'"><h2>'+titre+' ('+groupe.length+')</h2>'+contenu+'</section>';
      }).join('')+'</div><p class="lib">Tâches, achats et reports enregistrés sur cet appareil. Les envois confirmés restent dans le suivi synchronisé.</p>'+
      '<details class="card"><summary>Configurer les formulaires</summary><form data-g-form="liens">' +
      Object.keys(formulaires).map(function (k) {
        var f = formulaires[k];
        return '<label>' + f.nom + '<input name="' + k + '" type="url" placeholder="https://…" value="' + esc(etat.liens[k] || liensGoogle[k] || '') + '"></label><ul class="lib">' +
          f.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '<li>J’autorise l’utilisation d’un extrait anonymisé comme témoignage.</li></ul>' +
          (editeursGoogle[k] ? '<p><a href="' + esc(editeursGoogle[k]) + '" target="_blank" rel="noopener noreferrer">Ouvrir les réponses dans Google Forms</a></p>' : '');
      }).join('') + '<button class="p">Enregistrer les liens</button></form></details>';
  }

  function lierRappels(vue,dessiner,confirme) {
    const zone=vue.querySelector('.nk-rappels');
    if (!zone) return;
    const ouverture=zone.querySelector('[data-ouvrir-tache]');
    if (ouverture) {
      const formulaire=zone.querySelector('[data-creer-tache]'), bouton=formulaire.querySelector('button[type=submit],button:not([type])');
      const fermer=formulaire.querySelector('[data-fermer-tache]');
      ouverture.onclick=()=>{formulaire.hidden=false; ouverture.hidden=true; formulaire.elements.titre.focus();};
      fermer.onclick=()=>{formulaire.hidden=true; ouverture.hidden=false; ouverture.focus();};
      let id;
      formulaire.onsubmit=async e=>{
        e.preventDefault();
        if (bouton.disabled) return;
        bouton.disabled=fermer.disabled=true;
        id ||= crypto.randomUUID();
        try {
          await magasin().creer(id,formulaire.elements.titre.value,formulaire.elements.type.value,formulaire.elements.date.value);
          retourRappels='Action ajoutée.';
          dessiner();
        } catch (err) {
          zone.querySelector('[data-rappels-etat]').textContent=err.message || 'Enregistrement impossible.';
          bouton.disabled=fermer.disabled=false;
        }
      };
    }
    zone.querySelectorAll('details[data-rappels-groupe]').forEach(details=>{
      details.ontoggle=()=>{
        if (details.dataset.rappelsGroupe==='historique') historiqueOuvert=details.open;
        else avenirOuvert=details.open;
      };
    });
    zone.querySelectorAll('[data-suivi-rappel]').forEach(carte=>{
      const formulaire=carte.querySelector('[data-report]'), outil=carte.querySelector('[data-rappel-reporter]');
      const statut=carte.querySelector('[data-rappel-statut]');
      const boutons=[...carte.querySelectorAll('button')];
      const id=carte.dataset.rappelId, source=carte.dataset.sourceRappel;
      let enCours=false;
      async function appliquer(op,date) {
        if (enCours) return;
        enCours=true;
        boutons.forEach(b=>b.disabled=true);
        try {
          await magasin().modifier(source,id,op,rappelsCoach.aujourdhui(),date,carte.dataset.suiviRappel);
          retourRappels=op==='reporter'?'Reporté au '+dateFr(date)+'.':op==='fait'?'Action marquée faite.':'Action annulée.';
          if (op==='fait') historiqueOuvert=true;
          if (op==='reporter') avenirOuvert=true;
          if (op!=='annuler') confirme?.(source,id,retourRappels);
          dessiner();
        } catch (err) {
          statut.textContent=err.message || 'Enregistrement impossible.';
          boutons.forEach(b=>b.disabled=false);
          enCours=false;
        }
      }
      carte.querySelectorAll('[data-rappel-op]').forEach(b=>b.onclick=()=>appliquer(b.dataset.rappelOp));
      if (outil && formulaire) {
        const date=formulaire.elements.date;
        const demain=new Date(rappelsCoach.aujourdhui()+'T00:00:00Z');
        demain.setUTCDate(demain.getUTCDate()+1);
        date.min=demain.toISOString().slice(0,10);
        outil.onclick=()=>{formulaire.hidden=false; date.focus();};
        formulaire.querySelector('[data-fermer-report]').onclick=()=>{formulaire.hidden=true; outil.focus();};
        formulaire.onsubmit=e=>{e.preventDefault();appliquer('reporter',date.value);};
      }
    });
  }

  function lier(vue, clients, dessiner, esc, confirme) {
    lierPaiements(vue,clients,esc);
    lierEntrainement(vue, esc);
    lierRappels(vue,dessiner,confirme);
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
      var fait = f.querySelector('input[name="fait"]');
      if (fait) fait.onchange = function () { if (fait.checked && f.reportValidity()) f.requestSubmit(); };
      f.onsubmit = async function (ev) {
        ev.preventDefault();
        var data = new FormData(f), a = f.dataset.gForm, id = f.dataset.id, date = f.dataset.date;
        function val(k) { return String(data.get(k) || '').trim(); }
        if (a === 'questionnaire') {
          var type = val('type'), url = raccourciFormulaire(type), box = f.querySelector('[data-g-message]');
          if (!url) { box.textContent = 'Renseigne le lien dans Messages → Configurer les formulaires.'; return; }
          var rappel = rappelsPlanifies(rappelsCoach.aujourdhui()).find(function (r) { return r.type === type && cleClient(r.d) === f.dataset.client && !statutEnvoi(r.cle); });
          var cle = f.dataset.cle || (rappel && rappel.cle) || cleRappel(f.dataset.client, type);
          var msg = 'Bonjour ' + f.dataset.nom.split(' ')[0] + ', j’aimerais avoir ton retour sur ton expérience NEYKRA. Tu peux répondre ici : ' + url + ' Merci !';
          box.innerHTML = '<label>Message à transmettre<textarea rows="4" readonly>' + esc(msg) + '</textarea></label><button type="button" class="s" data-g-copier>Copier</button> <button type="button" class="s" data-g-envoye>Marquer envoyé</button><p class="lib" role="status">' + (statutEnvoi(cle) ? 'Dernier envoi noté le ' + dateFr(statutEnvoi(cle)) : '') + '</p>';
          box.querySelector('[data-g-copier]').onclick = function () {
            var input = box.querySelector('textarea'); input.focus(); input.select();
            if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { box.querySelector('[role="status"]').textContent = 'Message copié.'; }).catch(function () {});
          };
          box.querySelector('[data-g-envoye]').onclick = async function () {
            this.disabled = true;
            if (await enregistrer(function (s) { s.envois[cle] = dateLocale(); })) {
              historiqueOuvert=true;
              confirme?.('messages',cle);
              dessiner();
            } else {
              this.disabled = false;
              box.querySelector('[role=status]').textContent = erreur;
            }
          };
          return;
        }
        if (a === 'liens' && Object.keys(formulaires).some(function (k) { return val(k) && !/^https:\/\//i.test(val(k)); })) {
          vue.querySelector('[data-g-erreur]').textContent = 'Utilise les liens HTTPS des formulaires à remplir.'; return;
        }
        if (a === 'dossier' && !val('prenom')) { f.elements.prenom.reportValidity(); return; }
        var paiementExistant = a==='paiement' && !!etat.dossiers.find(d=>d.id===id)?.paye[date];
        const act=ev.submitter?.value;
        if(paiementExistant&&act!=='corriger'&&act!=='annuler')return;
        if(paiementExistant&&act==='annuler'&&!window.confirm('Annuler le pointage de ce paiement ?'))return;
        if(paiementExistant&&act==='corriger'&&!val('motif'))return;
        var ok = await enregistrer(function (s) {
          if (a === 'liens') { Object.keys(formulaires).forEach(function (k) { s.liens[k] = val(k); }); return; }
          if (a === 'dossier') {
            s.dossiers.push({ id: crypto.randomUUID(), ref: val('ref'), prenom: val('prenom'), nom: val('nom'), offre: val('offre'), debut: val('debut'), duree: Number(val('duree')), mode: val('mode'), montant: Math.round(Number(val('montant')) * 100), renouvelable: val('mode') === 'mensuel' && data.has('renouvelable'), seances: [], paye: {} });
            return;
          }
          var d = s.dossiers.find(function (item) { return item.id === id; });
          if (a === 'conditions') {
            Object.values(d.paye).forEach(p=>{if(p.montant==null)p.montant=d.montant;});
            d.montant = Math.round(Number(val('montant')) * 100);
            d.renouvelable = d.mode === 'mensuel' && data.has('renouvelable');
          } else if (a === 'paiement') {
            if (paiementExistant&&act==='annuler') delete d.paye[date];
            else d.paye[date] = { moyen: val('moyen'), date: val('recu'), montant:paiementExistant?Math.round(Number(val('montant'))*100):d.montant };
          } else if (a === 'seance') {
            d.seances.push({ id: crypto.randomUUID(), date: val('date') });
          } else if (a === 'annuler-seance') {
            d.seances = d.seances.filter(function (item) { return item.id !== f.dataset.seance; });
          }
        },paiementExistant?(act==='annuler'?'Annulation du pointage':val('motif')):undefined);
        if (ok && a==='paiement' && !paiementExistant) confirme?.('paiements',JSON.stringify([id,date]));
        dessiner();
        var suivi = vue.querySelector('[data-id="' + id + '"]');
        if (suivi) suivi.closest('details.card').open = true;
      };
    });
  }

  function entrainement(client, esc, presentiel, semaine, alerte) {
    return '<details class="card" data-cl-tuile="programme" data-g-training="' + esc(client.ref) + '"' +
      (presentiel ? ' data-tr-presentiel' : '') + ((alerte?.semaine ?? semaine) != null?' data-tr-semaine="'+esc(alerte?.semaine ?? semaine)+'"':'') +
      (alerte?' data-tr-cible="'+esc(JSON.stringify(alerte))+'" open':'') +
      '><summary>Saisir une séance</summary><div data-tr-scope></div></details>';
  }

  function lierEntrainement(vue, esc) {
    var bloc = vue.querySelector('[data-g-training]');
    if (!bloc) return;
    var ref = bloc.dataset.gTraining, cible = bloc.querySelector('[data-tr-scope]'), charge = false;
    var repere=bloc.dataset.trCible?JSON.parse(bloc.dataset.trCible):null;
    var presentiel = bloc.hasAttribute('data-tr-presentiel');
    async function ouvrir() {
      if (!bloc.open || charge) return;
      charge = true;
      cible.textContent = 'Chargement des semaines…';
      try {
        var r = await apiServeur({ a: 'coach_training_semaines', ref: ref, presentiel: presentiel });
        if (repere && !r.semaines.some(w=>Number(w)===repere.semaine)) {
          cible.textContent='Semaine de référence indisponible dans le carnet.'; return;
        }
        if (!r.semaines.length) { cible.textContent = 'Aucune semaine disponible.'; return; }
        var seances = Array.from({length:7}, function (_, i) {
          var s = r.seances.find(function (x) { return x.i === i; });
          return [String(i), s && s.titre ? s.titre : 'Séance ' + (i + 1)];
        });
        const semaine = r.semaines.find(w=>String(w)===bloc.dataset.trSemaine) ?? r.active ?? r.semaines[0];
        cible.innerHTML = '<form data-g-form="training"><label>Semaine<select name="w">' +
          options(r.semaines.map(function (w) { return [String(w), 'Semaine ' + w + (w === r.active ? ' · en cours' : '')]; }), String(semaine), esc) +
          '</select></label><label>Séance<select name="s">' + options(seances, repere?String(repere.s):'', esc) + '</select></label><div data-tr-exos></div></form>';
        var f = cible.querySelector('form'), out = f.querySelector('[data-tr-exos]'), numero = 0, lecture;
        async function chargerSeance(garderMessage) {
          var id = ++numero;
          var w = Number(f.elements.w.value), s = Number(f.elements.s.value);
          out.textContent = garderMessage || 'Chargement de la séance…';
          try {
            var seance = await apiServeur({ a: 'coach_training_lire', ref: ref, presentiel: presentiel, w: w, s: s });
            if (id !== numero) return;
            lecture = { w: w, s: s, seance: seance };
            if (!seance.exos.length) { out.textContent = 'Aucun exercice enregistré pour cette séance et cette semaine.'; return; }
            out.innerHTML = '<p class="lib" data-tr-msg role="status">' + esc(garderMessage || '') + '</p>' + seance.exos.map(function (x) {
              const normaliser=v=>String(v||'').trim().normalize('NFC').toLowerCase();
              const attendu=repere && (repere.e==null || repere.e===x.e) && normaliser(x.nom)===normaliser(repere.exo);
              return '<details'+(attendu?' open data-tr-exercice-cible':'')+'><summary>' + esc(x.nom) + '</summary>' + x.series.map(function (serie, n) {
                return '<div class="g-ligne"><strong>Série ' + (n + 1) + '</strong>' + ['reps', 'kg'].map(function (k) {
                  return '<label>' + (k === 'reps' ? 'Répétitions' : 'Charge (kg)') + '<input data-e="' + x.e + '" data-n="' + n + '" data-c="' + k + '" type="number" min="0" max="' + (k === 'reps' ? 200 : 1000) + '" step="' + (k === 'reps' ? 1 : 'any') + '" value="' + esc(serie[k]) + '"></label>';
                }).join('') + '</div>';
              }).join('') + '</details>';
            }).join('') + '<button type="submit" class="p">Enregistrer les performances</button>';
            if (repere && !out.querySelector('[data-tr-exercice-cible]')) out.querySelector('[data-tr-msg]').textContent='Exercice de référence indisponible dans cette séance.';
          } catch (e) { if (id === numero) out.textContent = 'Séance indisponible pour cette semaine.'; }
        }
        f.elements.w.onchange = f.elements.s.onchange = function () { repere=null; chargerSeance(); };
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
            var result = await apiServeur({ a: 'coach_training_ecrire', ref: ref, presentiel: presentiel, w: lecture.w, s: lecture.s, cells: cells });
            await chargerSeance(result.ecrit ? 'Performances enregistrées dans le classeur du client.' : 'Aucune valeur enregistrée.');
          } catch (e) { message.textContent = 'Enregistrement impossible. Vérifie la semaine et réessaie.'; }
          finally { bouton.disabled = f.elements.w.disabled = f.elements.s.disabled = false; }
        };
        await chargerSeance();
      } catch (e) { charge = false; cible.textContent = 'Suivi des séances indisponible.'; }
    }
    bloc.addEventListener('toggle',ouvrir);
    ouvrir();
  }

  etat = lire();
  function presentielV2() { return revision === undefined ? null : etat.presentiel || {seances:[],avances:[]}; }
  function conseils() { return revision===undefined?null:etat.conseils||{modeles:[],brouillons:[]}; }
  async function modifierConseils(fn) {
    const ok=await enregistrer(s=>{
      s.conseils ||= {modeles:[],brouillons:[]};
      fn(s.conseils);
    });
    if(!ok)throw Error(erreur);
  }
  function clientsPresentiel() { return presentielV2()?.clients || []; }
  function tarifPonctuel() { return offres.p1.prix*100; }
  function tarifPresentiel(ref) {
    const jour=rappelsCoach.aujourdhui();
    const contrat=etat.dossiers.filter(d=>d.ref===ref&&presentiel(d)&&d.debut<=jour&&
      (d.renouvelable||jour<=apresMois(d.debut,d.duree))).sort((a,b)=>b.debut.localeCompare(a.debut))[0];
    if(contrat)return Math.round(contrat.montant/offres[contrat.offre].seances);
    const suivi=presentielV2();
    const avances=suivi?.avances.filter(a=>a.ref===ref).map(a=>({date:a.date,tarif:a.tarif}))||[];
    const seances=suivi?.seances.filter(s=>s.ref===ref).map(s=>({date:s.date,tarif:s.prix}))||[];
    return avances.concat(seances).sort((a,b)=>b.date.localeCompare(a.date))[0]?.tarif??5000;
  }

  async function modifierPresentiel(fn,motif) {
    const ok=await enregistrer(function(e){if(!e.presentiel)e.presentiel={seances:[],avances:[]};fn(e.presentiel);},motif);
    if(!ok)throw Error(erreur);
  }
  function encaisseHistorique(){return etat.dossiers.reduce((a,d)=>a+Object.values(d.paye||{}).reduce((n,p)=>n+(p.montant??d.montant),0),0); }
  window.neykraGestionCoach = { resume:function(){
    if(revision===undefined)return null;
    var jour=dateLocale(), fin=new Date(jour+'T12:00:00');fin.setDate(fin.getDate()+6);
    var limite=fin.getFullYear()+'-'+String(fin.getMonth()+1).padStart(2,'0')+'-'+String(fin.getDate()).padStart(2,'0');
    var actions=etat.dossiers.flatMap(function(d){return echeances(d,limite).filter(function(date){return date<=limite&&!d.paye[date];}).map(function(date){return {nom:nom(d),ref:d.ref,dossier:d.id,id:JSON.stringify([d.id,date]),echeance:date,montant:d.montant/100,action:'Règlement attendu',statut:date<jour?'En retard':'À encaisser'};});});
    for(const s of presentielV2().seances){
      if(!s.realisee||s.paiement||!s.prix||s.date>jour)continue;
      const c=clientsPresentiel().find(x=>x.ref===s.ref);
      actions.push({nom:c?.nom||'',ref:s.ref,seance:s.id,id:'seance:'+s.id,echeance:s.date,montant:s.prix/100,action:'Séance à régler',statut:s.date<jour?'En retard':'À encaisser'});
    }
    const rappelsActions = lignesAtraiter();
    return {paiements:actions.length,rappels:rappelsActions.length,paiementsActions:actions,rappelsActions,rappelsLocauxOK:!erreurRappels};
  }, presentiel:presentielV2, clientsPresentiel:clientsPresentiel, conseils, modifierConseils, tarifPresentiel, tarifPonctuel, erreurSuivi:function(){return erreur;}, erreurConnexion:function(){return erreurConnexion;}, modifierPresentiel:modifierPresentiel, offres, moyens, echeances, apresMois, etatComplet:function(){return revision===undefined?null:etat;}, modifierEtat:async function(fn,motif){if(!await enregistrer(fn,motif))throw Error(erreur);}, encaisseHistorique:encaisseHistorique, connecter: connecter, entrainement: entrainement, paiements: paiements, messages: messages, questionnaire: questionnaire, lier: lier, ouvrirEcriture, nbRappels: function () { return lignesAtraiter().length; }, cleRappels:rappelsCoach.CLE, aujourdRappels:rappelsCoach.aujourdhui };
}());





(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LS = {
    g: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    s: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- Jeton (lien personnel …/#k=xxxx) ---------- */
  // Le jeton est lu dans l'adresse (?k= ou #k=), mémorisé sur le téléphone et conservé dans l'adresse
  // (sur iPhone, l'icône d'écran d'accueil ne partage pas toujours la mémoire de Safari).
  var tokenPrecedent = LS.g('nk_token', '');
  var m = /[?#&]k=([A-Za-z0-9]{32,128})(?:[&#]|$)/.exec(location.search + location.hash);
  if (m) { LS.s('nk_token', m[1]); try { history.replaceState(null, '', location.pathname + '#k=' + m[1]); } catch (e) {} }
  var TOKEN = LS.g('nk_token', '');
  function cleFileLogbook() { return 'nk_pending:' + TOKEN; }
  var pending = TOKEN ? LS.g(cleFileLogbook(), null) : null;
  var S = { vid: -1, tab: 'aujourdhui', etat: null, data: null, s: LS.g('nk_s:'+TOKEN, null), e: LS.g('nk_e:'+TOKEN,0), histo: null, pending: Array.isArray(pending)?pending:[] };

  /* ---------- Réseau ---------- */
  // Les instantanés proviennent exclusivement de lectures serveur réussies.
  function stockerSuivi(id, d) {
    var prefix = id === 'repas' ? 'nk_repas' : 'nk_trk';
    var sem = numSem(d.semaine ?? d.sem);
    if (!TOKEN || !sem || !Array.isArray(d.jours)) return;
    var file = prefix + ':envois:';
    var pend = LS.g(file + TOKEN + ':' + sem, null);
    if (pend && Object.keys(pend).length && LS.g(prefix + ':' + TOKEN, null)) return;
    LS.s(prefix + ':' + TOKEN, d);
  }
  var accesRefuse = TOKEN && LS.g('nk_acces_refuse:' + TOKEN, false);
  var verificationAcces=null, accesIncertain=accesRefuse==='incertain', generationAcces=0;
  var repriseAccesTimer=0, repriseAccesEssais=0;
  function annulerRepriseAcces(){clearTimeout(repriseAccesTimer);repriseAccesTimer=0;repriseAccesEssais=0;}
  function planifierRepriseAcces(immediat) {
    if(!TOKEN||!accesIncertain||navigator.onLine===false||document.hidden)return;
    clearTimeout(repriseAccesTimer);
    var delai=immediat?0:Math.min(60000,5000*Math.pow(2,Math.min(repriseAccesEssais++,4)));
    repriseAccesTimer=setTimeout(function(){
      repriseAccesTimer=0;
      if(!accesIncertain||navigator.onLine===false||document.hidden)return;
      if(verificationAcces||S.chargementTout===TOKEN){planifierRepriseAcces(false);return;}
      S.essaisTout=0;S.derniereMaj=0;charger(false);
    },delai);
  }
  window.addEventListener('online',function(){planifierRepriseAcces(true);});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)planifierRepriseAcces(true);});
  window.addEventListener('pageshow',function(){planifierRepriseAcces(true);});
  window.NK_MINDSET_API=async function(scope,payload){
    const t=TOKEN;
    if(!t||!scope||await window.NK_CLE_MINDSET()!==scope||t!==TOKEN||!window.NK_RGPD?.mindsetAutorise?.())throw Error('session');
    return api({...payload,a:'mindset_v1'},35000);
  };
  window.NK_CLE_MINDSET=async function(){
    const compte=TOKEN;
    if(!compte||accesRefuse)return null;
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(compte));
    if(compte!==TOKEN||accesRefuse)return null;
    return 'nk_construction_v1:'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
  };
  var sansGuideChimie=true;
  window.nkGuideChimieMasque=()=>sansGuideChimie;
  window.addEventListener('nk-acces-revoque',()=>{sansGuideChimie=true;});
  window.NK_ACCESS_READY=function(){return !!TOKEN&&!accesRefuse&&!verificationAcces&&S.accueilVerifie===true;};
  let profilPas=null;
  window.nkSexePas=compte=>compte===TOKEN&&profilPas?.compte===compte?profilPas.sexe:null;
  function codePersonnel(valeur) {
    var t=String(valeur||'').trim();
    if(/^[A-Za-z0-9]{32,128}$/.test(t))return t;
    try{var u=new URL(t);if(u.origin!==location.origin||!u.pathname.startsWith(location.pathname.replace(/[^/]*$/, '')))return '';var m=/[?#&]k=([A-Za-z0-9]{32,128})(?:[&#]|$)/.exec(u.search+u.hash);return m?m[1]:'';}catch(_){return '';}
  }
  function ecranAcces() {
    var v=$('#vue');if(!v)return;
    v.innerHTML='<div class="card"><h1>'+ (accesIncertain?'Accès à vérifier':'Lien invalide')+'</h1><p class="notes">'+(accesIncertain?'La connexion est momentanément indisponible. Nous réessayons automatiquement ; tu peux aussi réessayer manuellement.':'Le serveur refuse ce lien. Vérifie ton accès ou demande ton lien personnel à ton coach.')+'</p><button id="nk-acces-reessai" class="p" type="button" style="width:100%;margin-bottom:12px">Réessayer mon accès</button><form id="nk-acces-form"'+(accesIncertain?' hidden':'')+'><label class="f">Nouveau lien ou code personnel<input type="password" autocomplete="off" autocapitalize="off" spellcheck="false" id="nk-acces-code" required></label><button class="s" type="submit" style="width:100%;margin-top:8px">Ouvrir mon espace</button></form><p class="lib" role="status" id="nk-acces-message"></p><p class="lib">Tes saisies locales non envoyées ne sont pas supprimées. Ne vide pas les données du navigateur.</p></div>';
    v.querySelector('#nk-acces-reessai').onclick=function(){S.essaisTout=0;S.derniereMaj=0;charger(false);};
    v.querySelector('#nk-acces-form').onsubmit=function(e){e.preventDefault();var c=codePersonnel(v.querySelector('#nk-acces-code').value);if(!c){v.querySelector('#nk-acces-message').textContent='Code ou lien NEYKRA incomplet.';return;}if(c===TOKEN){S.essaisTout=0;charger(true);return;}try{localStorage.setItem('nk_token',JSON.stringify(c));}catch(_){};location.replace(location.pathname+'#k='+c);location.reload();};
  }
  function invaliderAcces() {
    window.dispatchEvent(new Event('nk-acces-revoque'));
    S.phy=0;annulerRepriseAcces();accesIncertain=false; generationAcces++;reglerChimieCompte(false);window.NK_INDICATEURS_UI?.invalider();
    illustrationsExercice?.clear(); document.getElementById('nk-vs')?.remove();
    window.NK_SUCCES?.verrouiller();
    oublierRetour();window.NK_DRAFT?.context('',0);accesRefuse = true; LS.s('nk_acces_refuse:' + TOKEN, true);
    try{for(const key of Object.keys(localStorage))if(key.startsWith('nk_sport_lot:'+TOKEN+':'))localStorage.removeItem(key)}catch(_){}
    ['nk_aj','nk_ind','nk_succes','nk_cache','nk_repas','nk_trk','nk_plan','nk_aliments_profil'].forEach(function(k){try{localStorage.removeItem(k+':'+TOKEN);}catch(_){}});
    accueilEnCours?.clear(); lecturesSuivi.clear(); S.cache=null; S.etat=null; S.data=null; S.accueilVerifie=false; S.histo=null; window.NK_THEME_V3?.contexte(null);
    setSync('Lien invalide',true);
    ecranAcces();
  }
  function verifierAccesSecondaire(refusIndicateurs){
    // Une route facultative peut refuser une opération sans invalider le compte. Ne jamais autoriser cette opération ; confirmer avec la lecture principale.
    if(accesRefuse||verificationAcces||S.chargementTout===TOKEN)return;
    window.NK_INDICATEURS_UI?.suspendre();lecturesSuivi.delete('tracking');revisionIndicateurs++;lectureIndicateursEnCours=null;
    accueilEnCours?.clear();
    var token=TOKEN, generation=generationAcces;
    // Une erreur de transport ne constitue pas un refus du serveur. La vérification
    // reste unique et les autres opérations restent bloquées pendant les essais.
    function confirmer(n){
      if(token!==TOKEN||generation!==generationAcces)return Promise.reject({err:'ACCES'});
      return api({a:'tout'},20000).catch(function(e){
        if(e?.err==='ACCES'||n>=2||navigator.onLine===false)throw e;
        setSync('Vérification de la connexion…');
        return new Promise(function(ok){setTimeout(ok,1200*(n+1));}).then(function(){return confirmer(n+1);});
      });
    }
    verificationAcces=confirmer(0).catch(function(e){
      if(e?.err!=='ACCES'&&token===TOKEN&&generation===generationAcces){
        generationAcces++;reglerChimieCompte(false);window.NK_INDICATEURS_UI?.invalider();accesRefuse=true;accesIncertain=true;LS.s('nk_acces_refuse:'+TOKEN,'incertain');
        S.accueilVerifie=false;window.NK_DRAFT?.context('',0);window.NK_SUCCES?.verrouiller();
        document.getElementById('nk-vs')?.remove();illustrationsExercice?.clear();
        setSync('Accès à vérifier',true);ecranAcces();planifierRepriseAcces(false);
      }
    }).finally(function(){verificationAcces=null;if(!accesRefuse){if(refusIndicateurs)window.NK_INDICATEURS_UI?.echecAcces();else window.NK_INDICATEURS_UI?.reevaluer();setSync(S.pending.length?'Mise à jour…':'À jour ✓');}});
  }
  var bilanLecture = null, lecturesSuivi = new Map(), accueilEnCours = new Map(), compteDemarrage = '';
  var delaiSuivi = 45000;
  var demarrage = window.NK_DEMARRAGE = { avecCode: !!TOKEN, training: 'attente', repas: 'attente', tracking: 'attente' };

  function entreePrechargee(id) {
    var lecture = lecturesSuivi.get(id);
    return lecture?.token === TOKEN && Date.now() - lecture.date < delaiSuivi ? lecture : null;
  }

  function lireSuivi(id) {
    var lecture = entreePrechargee(id);
    if (lecture) return lecture.promesse;
    lecture = { token: TOKEN, date: Date.now() };
    lecture.promesse = api({ a: id }, 18000).then(function (donnees) {
      if (lecturesSuivi.get(id) !== lecture && lecture.token === TOKEN) return lireSuivi(id);
      lecture.donnees = donnees;
      lecture.date = Date.now();
      return donnees;
    }).catch(function (erreur) {
      if (lecturesSuivi.get(id) === lecture) lecturesSuivi.delete(id);
      throw erreur;
    });
    lecturesSuivi.set(id, lecture);
    return lecture.promesse;
  }

  // Un seul écran probable, en mémoire pour la semaine et la session en cours.
  (function fluidite(){
    const lectures=new Map([['repas','repas'],['plan','plan'],['tracking','tracking'],['logbook','historique']]);
    const suites=new Map(), tentatives=new Map();
    let compte, generation, semaine, timer, enCours, dernier=-Infinity;
    function reset(){
      clearTimeout(timer); suites.clear(); tentatives.clear();
      compte=null; generation=null; semaine=null;
    }
    window.addEventListener('nk-acces-revoque',reset);
    function contexte(){
      if(!TOKEN||!S.etat?.semaine||!window.NK_ACCESS_READY())return false;
      if(compte!==TOKEN||generation!==generationAcces||semaine!==S.etat.semaine){
        reset(); compte=TOKEN;generation=generationAcces;semaine=S.etat.semaine;
      }
      return true;
    }
    function anticiper(cible){
      const id=lectures.get(cible), connexion=navigator.connection;
      if(!id||cible===S.tab||document.hidden||navigator.onLine===false||connexion?.saveData||
         /^(slow-2g|2g|3g)$/.test(connexion?.effectiveType)||!contexte()||enCours||
         NB||S.pending.length||indicateursBloques()||attenteBilan()||window.NK_PHYSIO_PENDING?.()||
         document.querySelector('dialog[open]')||entreePrechargee(id)||!ongletDispo(cible))return;
      if(Date.now()-(tentatives.get(id)??-Infinity)<60000)return;
      tentatives.set(id,Date.now());
      enCours=lireSuivi(id).catch(()=>{}).finally(()=>{enCours=null;});
    }
    document.addEventListener('pointerdown',e=>{
      if(!e.isTrusted||!e.isPrimary||e.button!==0)return;
      const b=e.target.closest?.('#tabs button[data-t],#st-bar button[data-st]');
      if(b&&!b.disabled&&!b.hidden)anticiper(b.dataset.st||b.dataset.t);
    },{capture:true,passive:true});
    function apprendre(depart,arrivee){
      clearTimeout(timer);
      const precedent=suites.get(depart);
      suites.set(depart,{vers:arrivee,repete:precedent?.vers===arrivee});
      const suite=suites.get(arrivee);
      if(!suite?.repete||!lectures.has(suite.vers))return;
      const token=compte, gen=generation, sem=semaine;
      timer=setTimeout(()=>{
        if(token===TOKEN&&gen===generationAcces&&sem===S.etat?.semaine&&arrivee===S.tab)
          anticiper(suite.vers);
      },900);
    }
    function position(){
      if(S.tab==='logbook')return S.s+'|'+S.e;
      if(['tracking','physio','repas'].includes(S.tab))
        return document.querySelector('#vue [data-j][aria-pressed=true],#vue .tk-jours .sel')?.dataset.j;
    }
    let departTouch=null;
    document.addEventListener('touchstart',e=>{
      departTouch=e.touches.length===1?e.touches[0]:null;
    },{capture:true,passive:true});
    function navigation(e){
      if(!e.isTrusted||document.hidden||!contexte())return;
      if(e.type==='touchend'){
        const a=departTouch,b=e.changedTouches[0];departTouch=null;
        if(!a||!b||a.identifier!==b.identifier||Math.abs(a.clientX-b.clientX)<Math.max(64,2*Math.abs(a.clientY-b.clientY)))return;
      }
      const tab=S.tab, pos=position(), token=compte, gen=generation, sem=semaine;
      requestAnimationFrame(()=>{
        if(document.hidden||token!==TOKEN||gen!==generationAcces||sem!==S.etat?.semaine||!contexte())return;
        if(tab!==S.tab)apprendre(tab,S.tab);
        else {const apres=position();if(pos===undefined||apres===undefined||pos===apres)return;}
        if(typeof navigator.vibrate!=='function'||performance.now()-dernier<180||
           matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        dernier=performance.now();
        try{navigator.vibrate(15);}catch(_){}
      });
    }
    for(const nom of ['click','touchend'])document.addEventListener(nom,navigation,{capture:true,passive:true});
  })();

  function apiPhotos(q,delai){
    if(q.a==='tracking'||q.a==='repas'||q.a==='photo_liste')return lireAccueil(q);
    return api(q,delai);
  }
  function anticiperPhotos(){
    if(!bilanLocal.cle||!window.NK_ACCESS_READY?.())return;
    const generation=generationAcces,cle=bilanLocal.cle;
    verifierPosing(true);
    setTimeout(function(){
      if(generation===generationAcces&&cle===bilanLocal.cle&&window.NK_ACCESS_READY?.())window.nkPreparerPhotos?.(cle,apiPhotos);
    },0);
  }
  function prechargerSuivi() {
    if (!TOKEN || !S.accueilVerifie || accesRefuse || verificationAcces || compteDemarrage === TOKEN || navigator.onLine===false) return;
    compteDemarrage = TOKEN;
    var compte = TOKEN;
    demarrage.avecCode = true;
    var priorites = ['repas', 'tracking', 'plan'].map(function (id) {
      demarrage[id] = 'attente';
      return lireSuivi(id).then(function () {
        if (TOKEN === compte) demarrage[id] = 'pret';
      }, function () {
        if (TOKEN === compte) demarrage[id] = 'erreur';
      });
    });
    function pendantAnimation() {
      return TOKEN === compte && navigator.onLine !== false &&
        !!document.querySelector('#nk-splash:not(.out)');
    }
    api({a:'aliments_perso',operation:'lire'},18000).catch(function(){});
    Promise.all(priorites).then(function () {
      function preparerCatalogue(){
        if(TOKEN!==compte||!window.NK_ACCESS_READY()||document.hidden||S.tab!=='aujourdhui'||NB>0||S.pending.length||window.NK_REPAS_PENDING?.())return;
        window.NK_RCP?.precharger?.(api,compte,()=>TOKEN===compte&&window.NK_ACCESS_READY());
      }
      if(window.requestIdleCallback)window.requestIdleCallback(preparerCatalogue);
      else setTimeout(preparerCatalogue,1200);
      if (!pendantAnimation()) return;
      var recettes = lireSuivi('recettes').catch(function () {});
      if (demarrage.training === 'pret') chargerHisto().catch(function () {});
      return recettes;
    });
  }

  function entreeSuivi(id, entree) {
    var donnees = entreePrechargee(id)?.donnees;
    if (donnees && numSem(donnees.semaine ?? donnees.sem) === numSem(S.etat.semaine)) {
      return { donnees: donnees, ...entree, j: entree?.j };
    }
    return entree || null;
  }
  window.nkApi = function (b, d) { return api(b, d); };
  var mesuresUX = [];
  window.NK_UX_PERF = function () { return mesuresUX.map(function(m){return Object.assign({},m);}); };
  window.NK_MESURE = function (nom, debut) {
    try {
      var nomMesure = 'neykra:' + nom;
      performance.clearMeasures(nomMesure);
      var mesure=performance.measure(nomMesure, { start: debut });
      mesuresUX.push({action:nom,duree:Math.round(mesure.duration)});
      if(mesuresUX.length>120)mesuresUX.shift();
    } catch (e) {}
  };
  // Read-only, memory-only projection: deduplicate concurrent renders and
  // invalidate on write start, access generation and week changes.
  var modificationsIndicateurs=0, revisionIndicateurs=0, lectureIndicateursEnCours=null, etatIndicateurs='';
  function indicateursBloques(){return modificationsIndicateurs>0||!!window.NK_REPAS_PENDING?.()||!!window.NK_TRACKING_PENDING?.()||!!verificationAcces;}
  function debutModificationIndicateurs(){modificationsIndicateurs++;revisionIndicateurs++;lectureIndicateursEnCours=null;window.NK_INDICATEURS_UI?.suspendre();}
  function finModificationIndicateurs(){modificationsIndicateurs=Math.max(0,modificationsIndicateurs-1);window.NK_INDICATEURS_UI?.reevaluer();}
  // Partager seulement les objectifs dérivés, jamais une ancienne Roadmap complète.
  let objectifsActifs=null;
  window.NK_OBJECTIFS_ACTIVITE=function(sem){
    const token=TOKEN,generation=generationAcces;
    const actif=()=>token===TOKEN&&generation===generationAcces&&window.NK_ACCESS_READY()&&navigator.onLine!==false&&numSem(S.etat?.semaine)===sem;
    if(!actif())return Promise.reject({err:'SESSION_CHANGE'});
    const a=objectifsActifs;
    if(a&&a.token===token&&a.generation===generation&&a.sem===sem&&Date.now()-a.date<45000)return a.lecture;
    const e=objectifsActifs={token,generation,sem,date:Date.now()};
    e.lecture=api({a:'roadmap'},45000).then(d=>{
      if(!actif()||e!==objectifsActifs)throw {err:'SESSION_CHANGE'};
      return {repere:window.NK_REPERE_ACTIVITE_JOUR?.(d,sem),cible:window.NK_ROADMAP_SUIVI?.cibleActiviteJour?.(d,sem)};
    }).catch(err=>{if(e===objectifsActifs)objectifsActifs=null;throw err;});
    return e.lecture;
  };
  window.NK_APERCU_ACCUEIL=function(sem){
    if(S.tab!=='aujourdhui'||!window.NK_ACCESS_READY()||numSem(S.etat?.semaine)!==sem)return null;
    return window.NK_TRACKING_APERCU?.(TOKEN,sem);
  };
  function lireIndicateursAccueil(sem){
    if(!window.NK_ACCESS_READY()||navigator.onLine===false||S.tab!=='aujourdhui'||numSem(S.etat?.semaine)!==sem||indicateursBloques())return Promise.reject({err:'LECTURE_NON_CONFIRMEE'});
    var cle=TOKEN+':'+generationAcces+':'+sem+':'+revisionIndicateurs;
    if(lectureIndicateursEnCours?.cle===cle)return lectureIndicateursEnCours.requete;
    var entree={cle};entree.requete=api({a:'tracking',indicateursV3:1},45000).then(d=>{
      if(lectureIndicateursEnCours===entree&&d?.ok&&numSem(d.sem)===sem&&Array.isArray(d.validations)&&!indicateursBloques())window.NK_TRACKING_ACTUALISE?.(TOKEN,sem);
      return d;
    }).finally(function(){if(lectureIndicateursEnCours===entree)lectureIndicateursEnCours=null;});
    lectureIndicateursEnCours=entree;return entree.requete;
  }
  function statutIndicateurs(etat){
    etatIndicateurs=etat;
    if(S.tab==='aujourdhui'&&window.NK_ACCESS_READY()&&navigator.onLine!==false){
      if(S.pending.length||indicateursBloques())setSync(navigator.onLine===false?'Saisies en attente':'Envoi en cours…');
      else setSync('À jour ✓');
    }
  }
  function api(body, delai) {
    if (body.a === 'bilan' && bilanLecture && bilanLecture.token === TOKEN) return bilanLecture.requete;
    if (!window.NEKRA_API) return Promise.reject({ err: 'CONFIG' });
    // Aucun appel et aucune vérification d'accès secondaire sans code personnel.
    if (!TOKEN || !window.NK_PRIVATE.same(TOKEN)) return Promise.reject({ err: 'ACCES' });
    if ((accesRefuse || verificationAcces) && body.a !== 'tout') return Promise.reject({err:accesIncertain||verificationAcces?'VERIFICATION':'ACCES'});
    if (navigator.onLine === false) {
      if(body.a==='aliments_perso'&&['lire','chercher'].includes(body.operation)&&!accesRefuse){
        var profil=LS.g('nk_aliments_profil:'+TOKEN,null);
        if(profil){
          if(body.operation==='lire')return Promise.resolve({ok:true,profil:profil,horsLigne:true});
          var norm=function(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();};
          var mots=norm(body.q).trim().split(/\s+/);
          var noms=Array.from(new Set([].concat(profil.favoris||[],profil.utilises||[]))).filter(function(n){return mots.every(function(m){return norm(n).includes(m);});});
          return Promise.resolve({ok:true,res:noms,horsLigne:true});
        }
      }
      return Promise.reject({err:'RESEAU'});
    }
    if((/^(photo_ajout|media_init)$/.test(body.a)||(body.a==='posing'&&body.op==='photo_ajout'))&&window.NK_RGPD?.imagesAValider())return window.NK_RGPD.demanderImages().then(function(){return api(body,delai);});
    body.k = TOKEN;
    var action = String(body.a || ''), generationRequete=generationAcces;
    if (/^photo_(ajout|suppr)$/.test(action)) window.NK_AUJOURDHUI?.invaliderPhotos();
    if (/^(photo_|soutien_|maladie_)/.test(action) && !['photo_liste','photo_donnee','soutien_etat','maladie_etat'].includes(action)) accueilEnCours?.clear();
    var lectureIndicateurs = action === 'tracking' && body.indicateursV3 === 1;
    var regSeq = lectureIndicateurs ? 0 : (window.NK_REGULARITE?.debut(body) || 0);
    var modifie = /^repas_(?:ecrire|validation|vider|recette|choix|copie_jour|undo_v)/.test(action) || (action === 'suivi_validation' && body.type === 'repas') ? 'repas' :
      /^(?:tracking_ecrire|tracking_pas_confirmer)$/.test(action) ||
      (action === 'suivi_validation' && body.type === 'tracking') ? 'tracking' : '';
    if(action==='tracking_ecrire'&&body.c==='I')objectifsActifs=null;
    if (modifie) { lecturesSuivi.delete(modifie); if(modifie==='repas')lecturesSuivi.delete('tracking'); debutModificationIndicateurs(); }
    if (action === 'recette_perso' || action === 'recette_communaute') lecturesSuivi.delete('recettes');
    var suiviBilan = body.a === 'bilan' || body.a === 'bilan_ecrire';
    // Une lecture groupée partage la durée de son groupe : elle ne doit pas être abandonnée trop tôt.
    var patience = window.NK_CAPACITE.groupable(body) ? Math.max(delai || 0, 45000) : delai || 25000;
    var controle = (suiviBilan || delai) && typeof AbortController !== 'undefined' ? new AbortController() : null;
    var expiration = controle ? setTimeout(function () { controle.abort(); }, patience) : 0;
    var debutAPI=performance.now();
    var requete = window.NK_CAPACITE.envoyer(body, { signal: controle ? controle.signal : undefined, cache: (body.a==='posing'||body.a === 'ma_communaute'||body.a === 'mindset_v1'||body.a === 'prive_v1') ? 'no-store' : 'default' })
      .then(function (j) { if(generationRequete!==generationAcces||body.k!==TOKEN||!window.NK_PRIVATE.same(TOKEN))throw {err:'SESSION_CHANGE'}; if (!j.ok) throw j; if(action==='tracking'&&!lectureIndicateurs&&Object.prototype.hasOwnProperty.call(j,'indicateursV3')){j=Object.assign({},j);delete j.indicateursV3;} if(accesRefuse && action!=='tout')throw {err:'ACCES'}; if(regSeq && body.k===TOKEN)window.NK_REGULARITE?.observer(body.k,body,j,regSeq); if(action==='tout'&&body.k===TOKEN){annulerRepriseAcces();window.NK_REGULARITE?.observerTraining(body.k,j);accesRefuse=false;accesIncertain=false;LS.s('nk_acces_refuse:'+TOKEN,false);}
        if(body.k===TOKEN&&!accesRefuse){
          if(['tout','mesures_s0_lire','photo_mesures'].includes(action)&&j.sexe){
            profilPas={compte:TOKEN,sexe:j.sexe};window.dispatchEvent(new Event('nk-profil-pas'));
          }
          if(/^photo_(ajout|suppr)$/.test(action)) window.NK_AUJOURDHUI?.invaliderPhotos();
          if(action==='plan'){
            window.NK_PLAN_CACHE?.sauver(body.k,j);
            window.NK_APPORTS?.planActualise?.(body.k);
          }
          if(action==='repas'||action==='tracking'&&!lectureIndicateurs)stockerSuivi(action,j);
          if(action==='aliments_perso'&&j.profil)LS.s('nk_aliments_profil:'+TOKEN,j.profil);
        }
        return j; })
      .catch(function(e){if(e?.err==='ACCES'&&body.k===TOKEN){if(action==='tout')invaliderAcces();else verifierAccesSecondaire(lectureIndicateurs);}throw e;})
      .finally(function () {
        window.NK_MESURE('api-' + action,debutAPI);
        if (expiration) clearTimeout(expiration);
        if (modifie) { lecturesSuivi.delete(modifie); if(modifie==='repas')lecturesSuivi.delete('tracking'); finModificationIndicateurs(); }
        if (action === 'recette_perso' || action === 'recette_communaute') lecturesSuivi.delete('recettes');
        if (bilanLecture && bilanLecture.requete === requete) bilanLecture = null;
      });
    if (body.a === 'bilan') bilanLecture = { token: TOKEN, requete: requete };
    return requete;
  }
  function attenteBilan(){
    return !!(bilanLocal&&(bilanLocal.occupe||bilanLocal.conflit||aSynchroniserBilan()));
  }
  let cloudStarting=false,cloudFailed=false;
  function cloudConnect(){
    if(cloudStarting||window.NK_PRIVATE.state||!window.NK_ACCESS_READY())return;
    cloudStarting=true;
    window.NK_PRIVATE.start(TOKEN,api,window.NK_ACCESS_READY,()=>window.NK_SYNC_REFRESH?.(),()=>S.etat?.semaine)
      .then(x=>{cloudFailed=!x;})
      .catch(()=>{cloudFailed=true;}).finally(()=>{cloudStarting=false;window.NK_SYNC_REFRESH?.()});
  }
  window.addEventListener('nk-accord-suivi',()=>window.NK_PRIVATE.state?.checkAccess());
  function extras(){
    try{return [window.NK_PRIVATE.state?.msPending()&&'Mindset',(window.NK4?.pending?.()||Object.values(LS.g(cleAccomplissements(),{})||{}).some(p=>p?.sem===S.etat?.semaine))&&'Journal training',
      window.nkPhotoPending?.()&&'Photos',window.nkPosingPending?.()&&'Posing',Object.keys(rgFile()).length&&'Réglages training',LS.g(at10Cle(),null)&&'Activité'].filter(Boolean)}
    catch(_){return ['Stockage à vérifier']}
  }
  function detailSync(){
    if(!TOKEN||accesRefuse)return;
    const d=document.createElement('dialog');
    d.setAttribute('aria-label','Détail de la synchronisation');
    d.style.cssText='width:min(92vw,460px);max-height:80dvh;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:20px;padding:18px;overflow-wrap:anywhere';
    function ligne(tag,t){const e=document.createElement(tag);e.textContent=t;d.append(e);return e;}
    const fermer=ligne('button','Fermer');fermer.className='s';fermer.style.float='right';fermer.onclick=()=>d.close();
    ligne('h3',$('#sync').textContent);
    if(window.NK_RGPD?.ouvrir){
      const privacy=ligne('button','Mes données');privacy.className='s';
      privacy.onclick=()=>{d.close();window.NK_RGPD.ouvrir()};
    }
    window.NK_PRIVATE.state?.detail(ligne,()=>d.close());
    const files=[...extras(),window.NK_PHYSIO_PENDING?.()&&'Physio',S.pending.length&&'Training',window.NK_TRACKING_PENDING?.()&&'Tracking',window.NK_REPAS_PENDING?.()&&'Repas',attenteBilan()&&'Bilan'].filter(Boolean);
    ligne('p',files.length?'En attente · '+files.join(', '):'Aucune saisie en attente dans les files actives.');
    if(!S.accueilVerifie)ligne('p','La connexion au suivi reste à confirmer.');
    else if(NB)ligne('p','Échange avec le serveur en cours.');
    let archives=[];
    try{archives=window.NK_SYNC.collect(localStorage,TOKEN,numSem(S.etat?.semaine));}catch(_){ligne('p','Archives locales indisponibles.');}
    if(archives.length){
      ligne('h3','Saisies conservées sur cet appareil');
      ligne('p','Ces valeurs peuvent différer du suivi. Copie la valeur souhaitée et compare-la dans la rubrique concernée avant de la ressaisir.');
      for(const {type,semaine,saisie:p} of archives.reverse()){
        const e=p.edit||p,jour=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'][e.j];
        const bloc=ligne('details','');bloc.style.cssText='border-top:1px solid var(--line);padding:12px 0';
        const titre=document.createElement('summary');
        titre.textContent=[type,semaine&&'S'+semaine,jour,p.dateTraining,p.libelle,e.aliment].filter(Boolean).join(' · ');
        bloc.append(titre);
        function valeur(lib,v){
          const l=document.createElement('p');l.textContent=lib;bloc.append(l);
          const f=document.createElement('textarea');f.readOnly=true;f.rows=2;f.value=String(v??'');f.style.width='100%';f.setAttribute('aria-label',lib);bloc.append(f);
          if(!f.value){f.placeholder='Valeur effacée';return;}
          const b=document.createElement('button');b.className='s';b.textContent='Copier la valeur';
          b.onclick=async()=>{try{await navigator.clipboard.writeText(f.value);b.textContent='Copié ✓';}catch(_){f.focus();f.select();b.textContent='Copie le texte sélectionné';}};
          bloc.append(b);
        }
        if(type==='Logbook')for(const x of p.cells||[])valeur([x.nom||'Exercice '+x.e,x.c!=='rem'?'Série '+(x.serie??(x.n+1)):'',({kg:'kg',reps:'répétitions',rem:'Note'})[x.c]].filter(Boolean).join(' · '),x.v);
        else if(type==='Tracking')valeur(p.libelle||'Champ '+p.c,p.val??p.brute);
        else valeur('Repas '+(e.m??''),[e.aliment,e.q,e.note,p.message].filter(x=>x!=null).join(' · '));
      }
    }
    const retirer=()=>d.close();
    window.addEventListener('nk-acces-revoque',retirer);
    d.onclose=()=>{window.removeEventListener('nk-acces-revoque',retirer);d.remove();};
    document.body.append(d);d.showModal();
  }
  function setSyncBrut(t, ko) {
    const el=$('#sync');
    const offline=ko||navigator.onLine===false||/hors connexion|hors ligne|réseau indisponible|connexion indisponible/i.test(t);
    const pret=/^(À jour|Enregistré)/.test(t)&&S.accueilVerifie&&!NB&&!S.pending.length&&!attenteBilan()&&!window.NK_REPAS_PENDING?.()&&!window.NK_TRACKING_PENDING?.()&&!window.NK_PHYSIO_PENDING?.()&&
      !(S.tab==='aujourdhui'&&['loading','waiting','unavailable'].includes(etatIndicateurs));
    const cloud=cloudFailed?'À vérifier':window.NK_PRIVATE.state?.status();
    const statutLocal=S.tab==='aujourdhui'&&etatIndicateurs==='unavailable'?'À vérifier':S.cache&&!S.accueilVerifie?'Copie locale · synchro…':'Synchronisation';
    el.textContent=offline?'Hors ligne':cloud|| (extras().length?'En attente':pret&&window.NK_PRIVATE.state?'À jour':statutLocal);
    el.className='sync'+(offline?' ko':'');
    el.setAttribute('role','button');el.tabIndex=0;
    el.style.cssText='cursor:pointer;min-height:44px;margin-block:-7px;display:flex;align-items:center;font-size:clamp(11px,3.3vw,13px)';
    el.onclick=detailSync;
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();detailSync();}};
  }
  /* « À jour » n'apparaît que lorsque plus aucune requête de suivi n'est en cours (tâches, succès, etc.). */
  var NB = 0, tCalme = 0, veutOk = false;
  (function () {
    var f0 = window.fetch; if (!f0) return;
    window.fetch = function (u) {
      var mien = !!(window.NEKRA_API && String(u).indexOf(window.NEKRA_API) === 0);
      // Les aperçus et les médias en lecture seule ont leur propre état.
      if(mien&&typeof arguments[1]?.body==='string'&&arguments[1].body.length<8192)try{
        const q=JSON.parse(arguments[1].body);
        const media=x=>['photo_donnee','photo_liste','media_liste'].includes(x.a)||(x.a==='posing'&&['photo_donnee','photo_liste','acces'].includes(x.op));
        if(media(q)||(q.a==='lot'&&q.l?.length&&q.l.every(media)))mien=false;
      }catch(_){}
      if (mien) NB++;
      var p = f0.apply(this, arguments);
      if (mien) { var fin = function () { NB = Math.max(0, NB - 1); if (veutOk) attendreCalme(); }; p.then(fin, fin); }
      return p;
    };
  })();
  function attendreCalme() {
    clearTimeout(tCalme);
    tCalme = setTimeout(function () {
      if (!veutOk) return;
      if(navigator.onLine===false){veutOk=false;setSyncBrut('Hors connexion');return;}
      if (NB > 0 || S.pending.length || window.NK_REPAS_PENDING?.() || window.NK_TRACKING_PENDING?.() || window.NK_ACC === false) { attendreCalme(); return; }
      veutOk = false; window.NK_PRET2 = true; setSyncBrut('À jour ✓');
    }, 250);
  }
  function setSync(t, ko) {
    if(navigator.onLine===false&&!ko){veutOk=false;setSyncBrut('Hors connexion · copie locale');return;}
    if (t === 'À jour ✓'||t==='Enregistré ✓') { veutOk = true; setSyncBrut('Mise à jour…'); attendreCalme(); return; }
    veutOk = false; setSyncBrut(t, ko);
    if (ko) window.NK_PRET2 = true;
  }
  window.NK_SYNC_REFRESH=function(){
    if(!TOKEN||accesRefuse)return;
    window.NK_INDICATEURS_UI?.reevaluer();
    if(navigator.onLine===false){setSync('Hors connexion');return;}
    if(S.pending.length||window.NK_REPAS_PENDING?.()||window.NK_TRACKING_PENDING?.()||window.NK_PHYSIO_PENDING?.()){setSync(navigator.onLine===false?'Saisies en attente':'Envoi en cours…');return;}
    if(S.accueilVerifie)setSync('À jour ✓');
  };
  function toast(t) { var el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }

  /* ---------- Mémoire locale : affichage instantané, mise à jour en arrière-plan ---------- */
  S.cache = TOKEN && !accesRefuse ? LS.g('nk_cache:' + TOKEN, null) : null;
  function cacheSauve() { if (TOKEN && S.cache) LS.s('nk_cache:' + TOKEN, S.cache); }
  function appliquerPending(c) {
    S.pending.forEach(function (p) {
      var D = c.donnees[p.s];
      if (!D || D.cloturePartielle || p.sem !== c.semaine) return;
      p.cells.forEach(function (x) {
        var ex = D.exos.filter(function (q) { return q.e === x.e; })[0];
        if (!ex || x.nom!=null&&ex.nom!==x.nom) return;
        if (x.c === 'rem') { ex.remarque = String(x.v); return; }
        var sr = ex.series[x.n]; if (!sr || x.serie!=null&&sr.n!==x.serie) return;
        sr[x.c] = x.v === '' ? null : x.v;
      });
    });
  }

  /* ---------- Écriture avec file d'attente ---------- */
  function enPause() { return !(S.etat && S.etat.semaine); }
  function idBrouillonLog(s,ex,n,c){return JSON.stringify([s,ex.e,ex.nom,n==null?null:n,n==null?null:ex.series[n]?.n,c]);}
  function endroitLog(ex,n,c){return {tab:'logbook',s:S.s,e:S.e,nom:ex.nom,ex:ex.e,n:n,c:c};}
  function sauver(cells) {
    if (enPause()) { toast('Semaine clôturée : saisie en pause jusqu’à l’ouverture de la suivante.'); return; }
    S.accRevision=(S.accRevision||0)+1;
    var sem = S.data.semaine, seance = S.s, dateTraining=window.NK_REGULARITE?.aujourdHui(),heureTraining=Date.now();
    cells.forEach(function(x){var ex=S.data.exos.find(function(e){return e.e===x.e;});if(ex){x.nom=ex.nom;if(x.c!=='rem')x.serie=ex.series[x.n]?.n;}});
    var memeCellule = function (a, b) { return a.e === b.e && a.n === b.n && a.c === b.c; };
    var envois = S.pending.filter(function (p) { return p.sem === sem && p.s === seance; });
    var nouveaux = cells.filter(function (x) {
      for (var i = envois.length - 1; i >= 0; i--) {
        var precedent = envois[i].cells.find(function (p) { return memeCellule(p, x); });
        if (precedent) return precedent.v !== x.v;
      }
      return true;
    });
    if (nouveaux.length) {
      var dernier = S.pending[S.pending.length - 1];
      if (dernier && dernier.sem === sem && dernier.s === seance && dernier.dateTraining===dateTraining && !dernier.started && !dernier.bloque && (!enCours || S.pending.length > 1)) {
        nouveaux.forEach(function(x){var old=dernier.cells.find(function(y){return memeCellule(x,y);});if(old&&Object.prototype.hasOwnProperty.call(old,'avant'))x.avant=old.avant;});
        dernier.heureTraining=heureTraining;
        dernier.cells = dernier.cells.filter(function (p) {
          return !nouveaux.some(function (x) { return memeCellule(p, x); });
        }).concat(nouveaux);
      } else S.pending.push({ sem: sem, s: seance, dateTraining:dateTraining, heureTraining:heureTraining, cells: nouveaux });
      if(!garderLog()){toast('Mémoire du téléphone indisponible : garde l’application ouverte.');return;}
    }
    cells.forEach(function(x){var ex=S.data.exos.find(function(z){return z.e===x.e;});if(ex)window.NK_DRAFT?.remove('logbook',idBrouillonLog(seance,ex,x.n,x.c));});
    cacheSauve();
    // Seul le départ réseau attend. Les cellules sont déjà journalisées.
    if(S.pending.length&&!departLog)departLog=setTimeout(vider,240);
  }
  var departLog;
  function viderAvantPause(){if(departLog)vider();}
  window.addEventListener('pagehide',viderAvantPause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)viderAvantPause()});
  function garderLog(){return window.NK_SYNC.durable(localStorage,cleFileLogbook(),S.pending,false);}
  var enCours = false, erreurLog = '', repriseLog, logEchecs = 0, serieAcceptee = true;
  function etatLogbook() {
    var zone = $('#log-sync');
    if (!zone) return;
    var texte = zone.querySelector('span'), bouton = zone.querySelector('button');
    texte.textContent = erreurLog || (S.pending.length ? 'Enregistrement des séries…' : '');
    texte.dataset.etat = erreurLog ? 'attente' : '';
    bouton.hidden = !erreurLog || !S.pending.length || enCours;
    zone.hidden = !texte.textContent;
    bouton.onclick = function () {
      logEchecs = 0; vider();
    };
  }
  function vider() {
    clearTimeout(departLog);departLog=null;
    if (enCours || !S.pending.length) return;
    // Une ancienne saisie bloquée ne doit jamais bloquer les saisies de la nouvelle semaine.
    if(S.accueilVerifie&&S.etat?.semaine&&S.pending[0].sem!==S.etat.semaine){
      var ancien=S.pending[0].sem,files=S.pending.filter(function(x){return x.sem===ancien;});
      if(!window.NK_SYNC.archive(localStorage,cleFileLogbook()+':cloture:'+ancien,files)){erreurLog='Archivage impossible : saisies conservées.';etatLogbook();return;}
      var precedente=S.pending;S.pending=S.pending.filter(function(x){return x.sem!==ancien;});
      if(!garderLog()){S.pending=precedente;erreurLog='Mémoire du téléphone indisponible : saisies conservées.';etatLogbook();return;}
      erreurLog='Ancienne semaine : saisies archivées.';setSync(S.accueilVerifie?'À jour ✓':'Mise à jour…');etatLogbook();vider();return;
    }
    if(S.pending[0].bloque){S.pending[0].bloque=false;delete S.pending[0].conflit;} // ancien conflit : un nouvel essai, sans rien écraser
    if(S.cache?.semaine===S.pending[0].sem && S.cache.donnees[S.pending[0].s]?.cloturePartielle)return;
    clearTimeout(repriseLog);
    if (navigator.onLine === false) {
      erreurLog = 'Saisies en attente de connexion.';
      etatLogbook();
      return;
    }
    enCours = true; erreurLog = ''; etatLogbook(); setSync('Envoi…');
    var p = S.pending[0], debut = performance.now();
    p.started=true;
    if(!garderLog()){enCours=false;erreurLog='Mémoire du téléphone indisponible : garde l’application ouverte.';etatLogbook();return;}
    window.NK_SYNC.locked(TOKEN,async function(){
      // Vérification, écriture et confirmation en une demande ; ancien serveur : trois demandes, comme avant.
      if(serieAcceptee){
        try{
          var confirme=await api({a:'serie',sem:p.sem,s:p.s,cells:p.cells},25000);
          if(window.NK_SYNC.training(confirme,p).state!=='done')throw {err:'CONFLIT'};
          return confirme;
        }catch(e){if(!window.NK_CAPACITE.inconnue(e))throw e;serieAcceptee=false;}
      }
      var distant=await api({a:'tout'},18000),controle=window.NK_SYNC.training(distant,p);
      if(controle.state==='closed')throw {err:'SEMAINE'};
      if(controle.state==='conflict')throw {err:'CONFLIT',remote:controle.remote,local:controle.local};
      if(controle.state==='write'){
        await api({a:'ecrire',sem:p.sem,s:p.s,cells:controle.items},18000);
        distant=await api({a:'tout'},18000);
        if(window.NK_SYNC.training(distant,p).state!=='done')throw {err:'CONFLIT'};
      }
      return distant;
    }).then(async function (distant) {
      await window.NK_REGULARITE?.noterTraining(TOKEN,distant,p);
      window.NK_MESURE('logbook-serie-serveur', debut);
      S.pending.shift(); if(!garderLog()){S.pending.unshift(p);throw {err:'STOCKAGE'};} enCours = false; logEchecs = 0;
      // Réconcilier la copie locale avec la lecture distante, puis rejouer les saisies suivantes.
      if(S.cache?.semaine===distant.semaine)cacheSauve();
      if (S.pending.length) vider(); else { setSync('Enregistré ✓'); etatLogbook(); majAccomplissements(); traiterAccomplissements(); at10Planifier(); }
    }).catch(function (e) {
      enCours = false;
      if (e && (e.err === 'SEMAINE' || e.err === 'PAUSE')) {
        var archivage = cleFileLogbook() + ':cloture:' + p.sem;
        var aConserver = S.pending.filter(function (x) { return x.sem === p.sem; });
        if(!window.NK_SYNC.archive(localStorage,archivage,aConserver)){erreurLog='Archivage impossible : saisies conservées.';etatLogbook();return;}
        S.pending = S.pending.filter(function (x) { return x.sem !== p.sem; });
        if(!garderLog()){S.pending=aConserver.concat(S.pending);return;}
        erreurLog = 'La semaine a été clôturée avant l’enregistrement des séries.';
        toast(erreurLog);
        setTimeout(function () { charger(true); }, 1500);
      } else if(e?.err==='CONFLIT'){
        // La valeur du suivi fait foi : la saisie est mise de côté sur le téléphone, puis on relit.
        if(window.NK_SYNC.archive(localStorage,cleFileLogbook()+':conflits', [p])){
          var reste=S.pending;S.pending=S.pending.filter(function(x){return x!==p;});
          if(garderLog()){erreurLog='';toast('Série conservée sur ce téléphone. Touche le statut en haut pour la retrouver.');S.derniereMaj=0;charger(false);}else S.pending=reste;
        }
      } else if (e && e.err === 'SEANCE_CLOTUREE') {
        erreurLog='Séance clôturée sur un autre appareil. Rouvre-la pour envoyer les saisies en attente.';toast(erreurLog);S.derniereMaj=0;charger(false);
      } else if (e && (e.err === 'ACCES' || e.err === 'CONFIG')) {
        setSync('Lien invalide', true);
        erreurLog = 'Envoi en attente. Vérifie ton accès.';
      } else {
        var occupe=window.NK_CAPACITE.estOccupe(e);
        erreurLog = occupe ? 'Ta saisie est gardée, elle part automatiquement dans un instant.' : 'Envoi en attente. Tu peux réessayer.';
        setSync('Envoi en attente');
        if (navigator.onLine !== false && ++logEchecs <= (occupe?8:3)) repriseLog = setTimeout(vider, Math.min(30000, 3000 * logEchecs) * (occupe ? .7+Math.random()*.6 : 1));
      }
      etatLogbook();
    });
  }
  /* Lot 10 : ne jamais transmettre de performance ni d'identifiant au registre coach.
     Le serveur relit les cellules confirmées. La file locale ne contient que la semaine. */
  var at10Timer, at10Busy=false, at10Failures=0, at10Memo='';
  function at10Cle(){return 'nk_at10_pending:'+TOKEN;}
  function at10Planifier(){
    if(!TOKEN||!S.accueilVerifie||!S.cache?.semaine||S.pending.length||enCours)return;
    var c=S.cache, etat=JSON.stringify([TOKEN,c.semaine,Object.entries(c.donnees||{}).map(function(pair){
      var d=pair[1],series=(d.exos||[]).flatMap(function(e){return e.series||[];});
      return series.length&&((series.every(fait)&&finExplicite(d,pair[0]))||d.cloturePartielle)?[pair[0],!!d.cloturePartielle,(d.exos||[]).map(function(e){return [e.nom,e.series.map(function(x){return [x.reps,x.kg];})];})]:[pair[0],false];
    })]);
    if(etat!==at10Memo){at10Memo=etat;LS.s(at10Cle(),{sem:c.semaine,rev:Date.now()+':'+Math.random()});at10Failures=0;}
    clearTimeout(at10Timer);at10Timer=setTimeout(at10Vider,1200);
  }
  async function at10Vider(){
    if(!TOKEN||!S.accueilVerifie||S.pending.length||enCours||at10Busy||navigator.onLine===false)return;
    var compte=TOKEN,cle=at10Cle(),p=LS.g(cle,null);if(!p)return;
    if(numSem(p.sem)!==numSem(S.cache?.semaine)){LS.s(cle,null);return;}
    at10Busy=true;
    try{
      var r=await api({a:'alertes_training_sync',sem:p.sem},25000);
      if(!r.synchronise)throw Error('Synchronisation non confirmée');
      if(TOKEN===compte&&LS.g(cle,null)?.rev===p.rev)LS.s(cle,null);
      at10Failures=0;
    }catch(e){
      if(TOKEN===compte&&LS.g(cle,null)?.rev===p.rev&&e?.err==='SEMAINE')LS.s(cle,null);
      else if(TOKEN===compte&&++at10Failures<=3){clearTimeout(at10Timer);at10Timer=setTimeout(at10Vider,5000*at10Failures);}
    }finally{
      at10Busy=false;
      if(TOKEN===compte&&LS.g(cle,null)?.rev!==p.rev&&LS.g(cle,null)){clearTimeout(at10Timer);at10Timer=setTimeout(at10Vider,1200);}
    }
  }
  window.addEventListener('online',function(){at10Failures=0;at10Vider();});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){at10Failures=0;at10Vider();}});
  window.addEventListener('offline', function () { if (TOKEN) { window.NK_INDICATEURS_UI?.invalider();revisionIndicateurs++;lectureIndicateursEnCours=null;etatIndicateurs='unavailable'; S.accueilVerifie=false;setSync('Hors connexion'); etatLogbook(); } });
  window.addEventListener('online', vider);
  // Rien ne doit rester en attente après une panne : reprise automatique des séries, du tracking et des repas.
  var derniereReprise=0;
  function reprendreAttente(){
    if(document.hidden||!TOKEN||accesRefuse||verificationAcces||navigator.onLine===false||Date.now()-derniereReprise<20000)return;
    if(!S.accueilVerifie){if(S.etat||S.cache){derniereReprise=Date.now();S.essaisTout=0;charger(false);}return;}
    if(!S.etat?.semaine)return;
    derniereReprise=Date.now();
    if(!S.pending.length&&!enCours)traiterAccomplissements();
    if(S.pending.length&&!enCours){logEchecs=0;vider();}
    if(window.NK_TRACKING_PENDING?.())window.NK_TRACKING_REPRENDRE?.(api,esc,TOKEN,S.etat.semaine);
    if(window.NK_REPAS_PENDING?.())window.NK_REPAS_REPRENDRE?.(api,esc,TOKEN,S.etat.semaine);
  }
  setInterval(reprendreAttente,30000+Math.floor(Math.random()*15000));
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(reprendreAttente,1500);});
  window.addEventListener('online', function () {
    if (TOKEN) {S.derniereMaj=0;lecturesSuivi.clear();charger(false);compteDemarrage='';prechargerSuivi();}
    if (S.bilan || S.tab === 'bilan') signalerBilan(true);
  });

  /* ---------- Chargement ---------- */
  function montrerCache() {
    var c = S.cache;
    S.etat = { semaine: c.semaine, seances: c.seances }; window.NK_DRAFT?.context(TOKEN,c.semaine);
    if (S.s != null && !c.donnees[S.s]) { S.s = null; S.e = 0; }
    S.data = S.s != null ? c.donnees[S.s] : null;
    lireRetour(c,true);
    $('#sem').textContent = c.semaine || '—';
    $('#sem').classList.add('nk-perime');
    rendre();
  }
  /* Corrections du coach non lues : pastilles rouges sur Training et sur Corrections, carte sur l'Accueil. */
  function pastille(el, n, cls) {
    if (!el) return; var e = el.querySelector('.' + cls);
    if (!n) { if (e) e.remove(); return; }
    if (!e) {
      e = document.createElement('span'); e.className = 'bulle ' + cls;
      e.style.cssText = 'position:absolute;top:' + (cls === 'bc-s' ? '-6px;right:-4px' : '4px;right:4px') + ';min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font:700 11px/18px sans-serif;text-align:center;box-sizing:border-box;z-index:2;pointer-events:none';
      el.style.position = 'relative'; el.insertBefore(e, el.firstChild);
    }
    e.textContent = String(n);
  }
  function badgesCorr() {
    var n = window.NK_CORR_N || 0;
    pastille(document.querySelector('#tabs [data-t="logbook"]'), n, 'bc-t');
    pastille(document.querySelector('#st-bar [data-st="medias"]'), n, 'bc-s');
  }
  window.addEventListener('nk-corr', function () {
    var n = window.NK_CORR_N || 0;
    if (S.corrPrec != null && n > S.corrPrec) { try { if (window.NK_SON) window.NK_SON.jouer('envoye'); } catch (e) {} }
    S.corrPrec = n; badgesCorr();
  });
  function majCorr(force) {
    if (!TOKEN || !window.NK_CORR) return;
    if (!force && S.corrT && Date.now() - S.corrT < 60000) { badgesCorr(); return; }
    S.corrT = Date.now();
    window.NK_CORR.liste(api).catch(function () { S.corrT = 0; });
  }
  function charger(reset) {
    if (!TOKEN) {
      $('#vue').innerHTML = '<h1>Bienvenue</h1><div class="card"><p class="notes">Ouvre ton lien personnel NEYKRA, ou colle ici ton code personnel :</p>' +
        '<label class="f"><input id="code" type="password" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Lien ou code personnel"></label>' +
        '<button class="p" id="codeok" style="width:100%;margin-top:10px">Valider</button></div>';
      $('#codeok').onclick = function () {
        var c = codePersonnel($('#code').value);
        if (!c) { toast('Code incomplet.'); return; }
        LS.s('nk_token', c);
        try{history.replaceState(null,'',location.pathname+'#k='+c);}catch(_){}
        // Nouveau compte : recharge complète, aucun brouillon ou cache mémoire de l'ancien compte.
        if (TOKEN !== c) { location.replace(location.pathname + '#k=' + c); location.reload(); return; }
        TOKEN = c; accesRefuse=LS.g('nk_acces_refuse:'+TOKEN,false);accesIncertain=accesRefuse==='incertain';
        S.cache = accesRefuse?null:LS.g('nk_cache:' + TOKEN, null);
        S.pending = LS.g(cleFileLogbook(), []);
        demarrage.training = 'attente';
        charger(!S.cache);
        prechargerSuivi();
      };
      return;
    }
    if (navigator.onLine===false) {
      window.NK_PRET=true; window.NK_PRET2=true;
      demarrage.training=S.cache&&!accesRefuse?'pret':'erreur';
      setSync(accesRefuse?(accesIncertain?'Accès à vérifier':'Lien invalide'):'Hors connexion · copie locale',!!accesRefuse);
      if(accesRefuse){ecranAcces();return;}
      if(S.cache&&!accesRefuse){appliquerPending(S.cache);montrerCache();}
      else $('#vue').innerHTML='<div class="vide">Connexion nécessaire pour télécharger ton programme.</div>';
      return;
    }
    /* Données déjà téléchargées il y a moins de 90 s : on affiche tout de suite, sans recharger. */
    if (!reset && S.cache && S.accueilVerifie && S.derniereMaj && Date.now() - S.derniereMaj < 90000 && !S.pending.length) {
      if (S.tab === 'aujourdhui') rendre();
      majCorr(); return;
    }
    if (S.chargementTout === TOKEN || verificationAcces) return;
    S.chargementTout = TOKEN;
    if (S.tab === 'aujourdhui') {
      S.accueilErreur = '';
      if (!S.accueilVerifie) {
        if (S.cache && !reset) montrerCache();
        else rendre();
      }
    } else if (S.cache && !reset) montrerCache();
    if (!reset && S.tab !== 'aujourdhui') signalerBilan();
    setSync('Mise à jour…');
    var avant = S.cache ? JSON.stringify(S.cache) : '';
    var lecture = S.lectureTout = (S.lectureTout || 0) + 1;
    api({ a: 'tout' }, 35000).then(function (j) {
      if (lecture !== S.lectureTout) return;
      S.chargementTout = null;
      S.accueilVerifie = true; S.derniereMaj = Date.now(); anticiperPhotos();
      sansGuideChimie=j.sansGuideChimie===true;
      if(sansGuideChimie){
        document.querySelectorAll('button.gc-launch').forEach(b=>b.remove());
        document.querySelector('#nk-guide-chimie[open]')?.close();
      }
      LS.s('nk_peptides_seuls:'+TOKEN,j.outilsPeptides===true);
      window.nkOptionsOutils?.(TOKEN,j.outilsPeptides===true);
      reglerChimieCompte(j.chimieVisible===true);
      const compteFiches=TOKEN;
      setTimeout(()=>{if(compteFiches===TOKEN&&lecture===S.lectureTout&&S.accueilVerifie)window.nkPreparerFiches?.(compteFiches,j.chimieVisible===true);},1600);
      window.NK_THEME_V3?.contexte(TOKEN,api,j);
      window.NK_RGPD?.verifier(TOKEN,j.rgpd,api);
      window.NK_PRIVATE.state?.checkAccess();
      prechargerSuivi();
      demarrage.training = 'pret';
      S.essaisTout = 0;
      S.accueilErreur = '';
      var c = { semaine: j.semaine, seances: j.seances, donnees: j.donnees };
      const journal=window.NK4?.plan(j,api);
      if(journal&& !S.pending.length && !enCours){
        const valide=JSON.parse(JSON.stringify(c)),rev=S.accRevision||0;
        const avantFin=etatSeances().restantes;
        journal.then(ok=>{
          if(!ok||TOKEN!==compteFiches||lecture!==S.lectureTout)return;
          if(avantFin!==etatSeances().restantes&&(S.tab==='aujourdhui'||(S.tab==='logbook'&&S.s==null)))rendre();
          return reparerJournal(valide,compteFiches,lecture,rev);
        }).catch(()=>{});
      }
      appliquerPending(c);
      rgAppliquer(c); S.cache = c; cacheSauve(); rgReprendre(); setTimeout(prechargerToutes,4000);
      if (reset || S.s == null || !c.donnees[S.s]) { S.s = null; S.e = 0; }
      S.etat = { semaine: c.semaine, seances: c.seances }; window.NK_DRAFT?.context(TOKEN,c.semaine);
      if(!S.repriseInitialisee && bilanLocal.cle){S.repriseInitialisee=true;noterReprise();}
      S.data = S.s != null ? c.donnees[S.s] : null;
      lireRetour(c,false);
      $('#sem').textContent = c.semaine || '—';
      $('#sem').classList.remove('nk-perime');
      window.NK_PRET = true;
      setSync(S.pending.length ? 'Mise à jour…' : 'À jour ✓');
      cloudConnect();
      window.NK_REPAS_REPRENDRE?.(api,esc,TOKEN,c.semaine);
      window.NK_TRACKING_REPRENDRE?.(api,esc,TOKEN,c.semaine);
      vider(); at10Planifier();
      if (S.tab === 'logbook' || S.tab === 'seance') chargerHisto().then(majHisto).catch(majHisto);
      if (reset || S.tab === 'aujourdhui') signalerBilan();
      majCorr(true);
      if(S.tab==='medias')window.NK_CORR_MINIATURES?.($('#vue'));
      window.NK_SUCCES?.charger(false);
      var ae = document.activeElement;
      var saisie = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
      if (S.tab === 'aujourdhui' || reset || !avant || (JSON.stringify(c) !== avant && !saisie)) rendre();
    }).catch(function (e) {
      if (lecture !== S.lectureTout) return;
      S.chargementTout = null;
      S.derniereMaj = 0;
      var acces = e && e.err === 'ACCES';
      if (acces) { window.NK_PRET = true; lecturesSuivi.clear(); }
      var reessai = !acces && !accesIncertain && navigator.onLine !== false && (S.essaisTout || 0) < 3;
      if (!reessai) demarrage.training = 'erreur';
      if (reessai) { S.essaisTout = (S.essaisTout || 0) + 1; setSync('Mise à jour…'); clearTimeout(S.retTout); S.retTout = setTimeout(function () { charger(false); }, 4000); }
      else {S.accueilVerifie=false;setSync(acces ? 'Lien invalide' : S.cache?'Hors ligne · dernières données':'Connexion indisponible', !!acces);}
      if (e && e.err === 'ACCES') {
        S.etat=null;S.cache=null;S.data=null;S.bilan=null;S.accueilVerifie=false;S.histo=null;
        ecranAcces();
      }
      else if (reessai) { /* nouvel essai en cours */ }
      else if(accesIncertain){setSync('Accès à vérifier',true);ecranAcces();planifierRepriseAcces(false);}
      else if (S.tab === 'aujourdhui') {
        signalerBilan();
        S.accueilErreur = 'Impossible d’actualiser ton suivi.';
        rendre();
      } else if (!S.etat) rendre();
    });
  }

  function seanceAReprendre() {
    if (enPause() || !S.cache) return null;
    var seances = S.etat.seances.slice();
    if (S.s != null) seances.sort(function (a, b) { return Number(+b.i === S.s) - Number(+a.i === S.s); });
    for (var seance of seances) {
      var d = S.cache.donnees[seance.i];
      if (!d || d.semaine !== S.etat.semaine || d.cloturePartielle) continue;
      var series = d.exos.flatMap(function (ex) { return ex.series; });
      if (!series.some(fait) || series.every(fait)) continue;
      var incomplet = function (ex) { return ex && ex.series.some(function (x) { return !fait(x); }); };
      var e = +seance.i === S.s && incomplet(d.exos[S.e]) ? S.e : d.exos.findIndex(incomplet);
      return { s: +seance.i, e: e, n: d.exos[e].series.findIndex(function (x) { return !fait(x); }),
        titre: seance.titre || d.titre || 'Séance ' + (+seance.i + 1) };
    }
    return null;
  }

  function noterReprise() {
    if (!TOKEN || !S.accueilVerifie || !bilanLocal.cle || document.hidden) return;
    return window.NK_REPRISE?.observer(bilanLocal.cle,true,S.tab,S.etat?.semaine);
  }
  // Position uniquement. Les performances et brouillons restent gérés par le Logbook.
  var retourLu=false, retourInitial=null, retourCache=null;
  function retourActif(){return !!TOKEN && !accesRefuse && LS.g('nk_auto_training:'+TOKEN,true)===true;}
  function oublierRetour(){
    retourInitial=retourCache=null;
    try{if(TOKEN)localStorage.removeItem('nk_retour_training:'+TOKEN);}catch(_){}
  }
  function correspondRetour(c,p){
    const d=c?.donnees?.[p.s], x=d?.exos?.[p.e];
    return !!c?.semaine && p.sem===c.semaine && d?.semaine===p.sem &&
      Number.isInteger(p.s)&&Number.isInteger(p.e)&&p.s>=0&&p.e>=0&&
      c.seances?.some(a=>+a.i===p.s) && !!x && x.nom===p.nom && x.e===p.id &&
      x.series?.length===p.nb && !d.cloturePartielle && !finExplicite(d,p.s);
  }
  function lireRetour(c,local){
    if(retourLu){
      if(!local && retourCache){
        if(S.tab==='logbook' && S.s===retourCache.s && S.e===retourCache.e && !correspondRetour(c,retourCache)){
          S.tab='aujourdhui';S.s=null;S.data=null;S.e=0;oublierRetour();
        }
        retourCache=null;
      }
      return;
    }
    retourLu=true;
    const p=LS.g('nk_retour_training:'+TOKEN,null);
    if(!p)return;
    const age=Date.now()-p.date;
    if(!retourActif()||S.tab!=='aujourdhui'||!(age>=0&&age<14400000)||
       !Array.isArray(p.ouvertes)||!Number.isFinite(p.y)||!correspondRetour(c,p))return oublierRetour();
    S.s=p.s;S.e=p.e;S.data=c.donnees[p.s];S.tab='logbook';
    retourInitial=p;if(local)retourCache=p;
    if('scrollRestoration' in history)history.scrollRestoration='manual';
  }
  function noterRetour(){
    if(!retourLu||S.tab!=='logbook'||!retourActif()||S.s==null)return;
    const d=S.data,x=d?.exos?.[S.e],v=$('#vue');
    if(!x||d.semaine!==S.etat?.semaine||v.dataset.logFiche!==[d.semaine,S.s,x.e].join('|'))return;
    if(d.cloturePartielle||finExplicite(d,S.s))return oublierRetour();
    LS.s('nk_retour_training:'+TOKEN,{date:Date.now(),sem:d.semaine,s:S.s,e:S.e,id:x.e,nom:x.nom,nb:x.series.length,
      y:Math.max(0,Math.round(scrollY)),serie:+v.dataset.crSerie,
      ouvertes:Array.from(v.querySelectorAll('details[data-sr][open]'),el=>el.dataset.sr),
      notes:!!v.querySelector('#log-remarques[open]'),chrono:!!v.querySelector('#cr-menu[open]')});
  }
  document.addEventListener('toggle',function(ev){
    if(ev.target.matches?.('#vue details[data-sr],#log-remarques,#cr-menu'))noterRetour();
  },true);
  function memoriserPosition(){
    noterRetour();
    if(!TOKEN||accesRefuse||!S.etat?.semaine||S.tab==='aujourdhui')return;
    if(!['logbook','seance','tracking','repas','plan','bilan','photos','roadmap','communaute'].includes(S.tab))return;
    var where={tab:S.tab,y:Math.max(0,Math.round(scrollY||0))};
    if(S.tab==='logbook'||S.tab==='seance'){
      if(!S.data||S.data.semaine!==S.etat.semaine)return;
      var ex=S.data.exos[S.e];where.s=S.s;where.e=S.e;where.nom=ex?.nom;where.ex=ex?.e;
      var sr=$('#vue details[data-sr][open]');if(sr)where.n=+sr.dataset.sr;
    }
    if(S.tab==='tracking')where.j=window.NK_TRACKING_JOUR?.();
    if(S.tab==='repas')where.j=window.NK_REPAS_JOUR?.();
    if(S.tab==='bilan')where.champ=bilanLocal.dernier;
    window.NK_DRAFT?.remember(where);
  }
  function reprendrePosition(where,draft){
    if(!where||!S.etat||accesRefuse)return;
    if(where.tab==='logbook'||where.tab==='seance'){
      var d=S.cache?.donnees[where.s],ex=d?.exos?.[where.e];
      if(!d||d.semaine!==S.etat.semaine||d.cloturePartielle||!ex||ex.nom!==where.nom||ex.e!==where.ex){toast('Le programme a changé. Brouillon non appliqué.');return;}
      choisirSeance(where.s,where.e);
      if(where.tab==='seance') {S.tab='seance';rendre();}
      var sr=Number.isInteger(where.n)?$('#vue details[data-sr="'+where.n+'"]'):null;
      if(sr){sr.open=true;requestAnimationFrame(function(){sr.scrollIntoView({block:'start'});});}
      else if(where.c==='rem'){$('#log-remarques')?.setAttribute('open','');$('#log-remarques')?.scrollIntoView({block:'start'});}
      else if(where.y)requestAnimationFrame(function(){scrollTo(0,where.y);});
      return;
    }
    if(!ongletDispo(where.tab)){toast('Cet écran n’est plus disponible.');return;}
    if(['repas','tracking'].includes(where.tab))S.accueilEntree={onglet:where.tab,j:where.j,reprise:draft||null,y:where.y};
    if(where.tab==='bilan'){if(where.special==='mesures')S.bilanFocusMesures=numSem(S.etat.semaine);else S.repriseBilan26=true;}
    if(where.tab==='photos'&&draft?.kind==='mesures')S.photoReprise26=true;
    ouvrirOnglet(where.tab);


    if(!draft&&where.y&&!['repas','tracking','bilan'].includes(where.tab))requestAnimationFrame(function(){scrollTo(0,where.y);});
  }
  function afficherReprise26(v){
    if(!S.etat?.semaine||accesRefuse||S.tab!=='aujourdhui')return;
    v.querySelector('#aj-brouillons26')?.remove();
    var drafts=window.NK_DRAFT?.list()||[];
    var labels={logbook:'Training',tracking:'Tracking',repas:'Repas',recette:'Recette',mesures:'Mensurations S0',bilan:'Bilan',photos:'Photos',plan:'Plan alimentaire',seance:'Séance',roadmap:'Roadmap',communaute:'Communauté',messages:'Rappels'};
    var items=[],vus=new Set();
    drafts.forEach(function(d){var k=d.kind+'|'+JSON.stringify(d.where);if(!vus.has(k)&&items.length<4){items.push({label:'Reprendre · '+(d.kind==='mesures'&&d.where?.special==='mesures'?'Mensurations S'+numSem(S.etat.semaine):labels[d.kind]||d.kind),where:d.where,draft:d});vus.add(k);}});
    if(!items.length)return;
    // Uniquement les véritables brouillons non enregistrés, pas le dernier écran visité.
    var bloc=document.createElement('details');bloc.id='aj-brouillons26';bloc.className='aj-brouillons-discrets';
    var h=document.createElement('summary');h.textContent='Brouillons non enregistrés';bloc.append(h);
    items.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='s';b.style.cssText='width:100%;margin-top:6px;min-height:44px;text-align:left';b.textContent=x.label;b.onclick=function(){reprendrePosition(x.where,x.draft);};bloc.append(b);if(x.draft){var ign=document.createElement('button');ign.type='button';ign.className='s';ign.textContent='Ignorer ce brouillon';ign.onclick=function(){if(confirm('Supprimer cette saisie locale non enregistrée ?')){window.NK_DRAFT.remove(x.draft.kind,x.draft.id);afficherReprise26(v);}};bloc.append(ign);}});
    v.append(bloc);
  }
  // Dédupliquer seulement les lectures identiques en cours, jamais les écritures.
  function lireAccueil(req) {
    if(req.a==='repas'||req.a==='tracking') return lireSuivi(req.a);
    if(!window.NK_ACCESS_READY?.() || !['photo_liste','soutien_etat','maladie_etat'].includes(req.a) || Object.keys(req).length!==1) return api(req,18000);
    var cle=TOKEN+':'+req.a, existant=accueilEnCours.get(cle);
    if(existant)return existant;
    var promesse=api(req,18000).finally(function(){if(accueilEnCours.get(cle)===promesse)accueilEnCours.delete(cle);});
    accueilEnCours.set(cle,promesse);
    return promesse;
  }
  function rendreAujourdhui(v) {
    if(!numSem(S.etat?.semaine)||S.accueilErreur){window.NK_INDICATEURS_UI?.invalider();etatIndicateurs='';}
    if (!S.etat) {
      v.innerHTML = '<h1>Aujourd’hui</h1><p class="notes" role="status">' +
        esc(S.accueilErreur || 'Chargement…') + '</p>' +
        (S.accueilErreur ? '<button class="s" id="aj-reessayer" type="button">Actualiser</button>' : '');
      if(!accesRefuse&&window.NK_SUCCES?.pret()){
        const score=document.createElement('div');v.prepend(score);window.NK_SUCCES.tuile(score);
      }
      var bouton = v.querySelector('#aj-reessayer');
      if (bouton) bouton.onclick = function () { charger(false); };
      return;
    }
    var reprise = seanceAReprendre(), seance = reprise?.s ?? S.s ?? +S.etat.seances[0]?.i;
    var donneesSeance = S.cache.donnees[seance];
    var exercice = donneesSeance?.exos[reprise?.e ?? (seance === S.s ? S.e : 0)] || donneesSeance?.exos[0];
    prechargerIllustration('aujourdhui', donneesSeance, seance, exercice, 1200);
    window.NK_AUJOURDHUI.ouvrir(v, function (req) {
      return lireAccueil(req);
    }, esc, {
      verifie: S.accueilVerifie,
      indicateursRead: lireIndicateursAccueil, indicateursBloques: indicateursBloques, indicateursEtat: statutIndicateurs,
      scopeRetour: bilanLocal.cle,
      memoire: TOKEN ? 'nk_aj:' + TOKEN : '',
      suivi: function () { var bs = etatSeances(); return { semaine: S.etat.semaine, seance: seanceAReprendre(), restantes: bs.total ? bs.restantes : null, total: bs.total, pause: enPause(), confirme: S.accueilVerifie && !S.pending.length }; },
      actualiser: function () { S.derniereMaj = 0; charger(false); },
      bilanValide: function () { return S.bilan?.valide ? S.bilan : null; },
      story: function (b) { return ouvrirStoryBilan(b, false); },
      storyAPartager: function (b) { return window.NK_BILAN_STORY?.aPartager(b, bilanLocal.cle); },
      naviguer: function (action, jour, donnees) {
        if (action === 'seance') {
          var reprise = seanceAReprendre();
          if (!reprise) return charger(false);
          parcours.sauver();
          choisirSeance(reprise.s, reprise.e);
          chargerHisto().then(majHisto).catch(majHisto);
          var serie = v.querySelector('[data-ok="' + reprise.n + '"]');
          if (serie) { serie.closest('details').open = true; window.NK_CIBLER_SAISIE?.(serie.closest('details').querySelector('.serie')); }
          return;
        }
        if (action === 'photos') return ouvrirOnglet('photos', 'ph-jalon-' + numSem(S.etat.semaine));
        if (action === 'mesures') return ouvrirMesuresBilan(numSem(S.etat.semaine));
        if (donnees) {
          var j = window.NK_AUJOURDHUI.indiceJour(donnees.jours, jour);
          if (j >= 0) S.accueilEntree = { onglet: action, donnees: donnees, j: j };
        }
        ouvrirOnglet(action);
      }
    });
    afficherReprise26(v);
    var infos = v.querySelector('#aj-infos');
    if (infos && window.rendreInfosAccueil) window.rendreInfosAccueil(infos, esc, ouvrirOnglet);
  }
  function choisirSeance(i, e) {
    S.s = i; LS.s('nk_s:'+TOKEN, i); S.data = S.cache.donnees[i]; S.e = e || 0; LS.s('nk_e:'+TOKEN, S.e); S.vid = -1; S.tab = S.data?.cloturePartielle ? 'seance' : 'logbook'; noterReprise(); rendre(); chargerHisto().then(majHisto).catch(majHisto);
  }

  /* ---------- Rendu ---------- */
  var GR = { seance: 'logbook', evolution: 'logbook', medias: 'logbook', physio: 'chimie', protocole: 'chimie', sante: 'chimie', outils: 'chimie', calculateur: 'chimie', plan: 'repas', roadmap: 'progression', photos: 'progression', posing:'progression', bilan: 'progression', communaute: 'aujourdhui', messages: 'aujourdhui' };
  var SO = {
    logbook: [['logbook', 'Logbook'], ['medias', 'Corrections']],
    chimie: [['physio', 'Physio'], ['protocole', 'Protocole'], ['outils', 'Outils'], ['calculateur', 'Calculateur']],
    repas: [['repas', 'Repas'], ['plan', 'Plan']],
    progression: [['roadmap', 'Roadmap'], ['photos', 'Photos'], ['posing','Posing'], ['bilan', 'Bilan']]
  };
  var CL = { logbook: '#5b9cff', evolution: '#8bbcff', medias: '#8bbcff', physio: '#2fd0c8', protocole: '#a78bfa', sante: '#ff6b8b', outils: '#f2c14e', calculateur: '#76cff5', repas: '#58b9b2', plan: '#8bd5d2', roadmap: '#d878ad', photos: '#eda8ce', posing:'#eda8ce', bilan: '#e18ebc', messages: '#bdc9d8', communaute: '#a8b7c8', tracking: '#e6b955', organisation: '#38bdf8' };
  var stg = document.createElement('style');
  stg.textContent = '#tabs button,#top,#st-bar button[data-st]{touch-action:manipulation}#tabs button:active{opacity:.55}#tabs button.grp{color:var(--acc2);box-shadow:inset 0 3px 0 var(--acc)}#tabs button.sub{display:none}#rp-maj{display:none}';
  document.head.appendChild(stg);
  // Préférence visuelle locale, indépendante des droits du compte.
  var cleDiscretion='nk_chimie_masquee_v1';
  var chimieMasquee=LS.g(cleDiscretion,false)===true;
  var semaineDiscretion=$('#sem');
  var modeCompteChimie=false;
  function reglerChimieCompte(autorise){
    if(modeCompteChimie===autorise)return;
    modeCompteChimie=autorise;
    cleDiscretion=autorise?'nk_chimie_session_v2':'nk_chimie_masquee_v1';
    chimieMasquee=autorise?false:LS.g(cleDiscretion,false)===true;
    window.NK_CHIMIE_COMPTE?.(autorise);
    majChimie();
  }
  stg.textContent+=`
    .nk-sem-action{position:relative;touch-action:manipulation;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
    .nk-sem-action::after{content:"";position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:max(100%,44px);height:max(100%,44px)}
    .nk-sem-action:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    .nk-grand .nk-sem-action{float:right;position:sticky;top:10px;z-index:6;margin:10px 6px}
  `;
  function configurerSemaine(el,actif){
    if(!el)return;
    const label=actif?el.textContent+' · '+(chimieMasquee?'Réafficher':'Masquer')+' l’onglet Chimie':null;
    if(el.getAttribute('aria-label')===label)return;
    el.classList.toggle('nk-sem-action',actif);
    if(actif){
      el.setAttribute('role','button');el.tabIndex=0;
      el.setAttribute('aria-label',label);
      el.onclick=basculerChimie;
      el.onkeydown=e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)el.click();}
      };
    }else{
      el.removeAttribute('role');el.removeAttribute('tabindex');el.removeAttribute('aria-label');
      el.onclick=el.onkeydown=null;
    }
  }
  function basculerChimie(){
    if(!TOKEN||accesRefuse||!SO.chimie.some(x=>ongletDispo(x[0])))return;
    chimieMasquee=!chimieMasquee;
    if(!modeCompteChimie) LS.s(cleDiscretion,chimieMasquee);
    majChimie();
    if(chimieMasquee&&GR[S.tab]==='chimie'){
      document.querySelector('.nk-grand[data-etape="docs"] .nk-revenir')?.click();
      ouvrirOnglet('aujourdhui');
    }
  }
  function btnTab(t) { return document.querySelector('#tabs [data-t="' + t + '"]'); }
  function ongletDispo(t) { var b = btnTab(t); return !!b && !b.hidden; }
  function groupeDe(t) { return SO[t] && SO[t][0][0] === t ? t : (GR[t] || null); }
  function majChimie() {
    ['chimie', 'progression'].forEach(function (g) {
      var b = btnTab(g); if (!b) return;
      var oui = SO[g].some(function (x) { return ongletDispo(x[0]); });
      if(g==='chimie'){
        configurerSemaine(semaineDiscretion,oui&&!!TOKEN&&!accesRefuse);
        oui=oui&&!chimieMasquee;
      }
      if (b.hidden === oui) b.hidden = !oui;
    });
  }
  setInterval(majChimie, 1500);
  function majSousOnglets(v) {
    var bar = document.getElementById('st-bar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'st-bar'; v.parentNode.insertBefore(bar, v); }
    if (S.tab === 'seance' && S.data?.exos?.length && finExplicite(S.data,S.s) && S.data.exos.every(e=>e.series.every(fait))) {bar.innerHTML='';return;}
    if ((S.tab === 'logbook' || S.tab === 'seance') && S.s != null && S.data && !accesRefuse) {
      bar.innerHTML = '<div class="seances log29-bar-retour"><button type="button" class="on" data-st="logbook" id="logbook-retour" aria-label="Retour au Logbook"><span aria-hidden="true">←</span> Logbook</button></div>';
      bar.querySelector('button').onclick = retourChoix;
      return;
    }
    var gk = groupeDe(S.tab), liste = SO[gk] ? SO[gk].filter(function (x) { if(x[0]==='posing')return posingPermis()||posingEnAttente();return gk !== 'chimie' || ongletDispo(x[0]); }) : [];
    var ok = liste.length > 1;
    if (!gk && S.tab === 'tracking') { liste = [[S.tab, S.tab === 'tracking' ? 'Tracking' : 'Organisation']]; ok = true; }
    if (S.tab === 'messages' || S.tab === 'communaute') {
      bar.innerHTML = '<button class="s" id="nk-retour-accueil" type="button" style="min-height:44px;margin:6px 12px">← Accueil</button>';
      bar.querySelector('button').onclick = function () { ouvrirOnglet('aujourdhui'); };
      return;
    }
    if (!ok) { bar.innerHTML = ''; return; }
    bar.innerHTML = '<div class="seances" style="display:grid;grid-template-columns:repeat(' + liste.length + ',minmax(0,1fr));gap:8px;margin:10px 0">' + liste.map(function (x) {
      const bleu=x[0]==='outils'&&window.nkFichesBleues?.();
      var on = S.tab === x[0], col = bleu?'#91caff':CL[x[0]] || '#5b9cff';
      return '<button data-st="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" style="min-height:44px;padding:6px;font-size:14px;text-align:center;font-weight:700;' + 'color:' + col + ';border:1.5px solid ' + col + (on ? '' : '66') + ';background:' + (on ? col + '36' : gk === 'chimie' ? 'var(--card)' : col + '19') + '">' + (bleu?'Fiches':x[1]) + '</button>';
    }).join('') + '</div>';
    bar.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { if(b.dataset.st===S.tab)parcours.onglet(S.tab,true);else ouvrirOnglet(b.dataset.st,null,true); }; });
    if(gk==='progression'&&!accesRefuse)window.NK_THEME_V3?.monterProgression(bar);
    badgesCorr();
  }
  // Maintien de l’écran uniquement pendant le Logbook visible.
  var verrouEcran = null, demandeEcran = false;
  function ecranSouhaite() { return !!TOKEN && S.tab === 'logbook' && !!S.data && !enPause() && document.visibilityState === 'visible'; }
  function actualiserEcran() {
    if (!ecranSouhaite()) {
      if (verrouEcran) { var ancien = verrouEcran; verrouEcran = null; ancien.release().catch(function(){}); }
      return;
    }
    if (!navigator.wakeLock || verrouEcran || demandeEcran) return;
    demandeEcran = true;
    navigator.wakeLock.request('screen').then(function(v) {
      if (!ecranSouhaite()) { v.release().catch(function(){}); return; }
      verrouEcran = v;
      v.addEventListener('release', function(){ if(verrouEcran === v) verrouEcran = null; });
    }).catch(function(){}).finally(function(){ demandeEcran = false; });
  }
  document.addEventListener('visibilitychange', actualiserEcran);
  window.addEventListener('pageshow',actualiserEcran);
  window.addEventListener('pagehide', function(){ if(verrouEcran) { verrouEcran.release().catch(function(){}); verrouEcran=null; } });
  var autorisePosing=null,controlePosing=0,lecturePosing=null,dernierPosing=0;
  // Le souvenir d’un onglet ne donne aucun droit de consulter les images.
  function reperePosing(){return bilanLocal.cle && 'nk_pose_visible:'+bilanLocal.cle;}
  function posingEnAttente(){
    try{return !!reperePosing()&&navigator.onLine!==false&&!accesRefuse&&localStorage.getItem(reperePosing())==='1';}
    catch(_){return false;}
  }
  function posingPermis(){
    return !!TOKEN&&autorisePosing===TOKEN&&navigator.onLine!==false&&!accesRefuse;
  }
  function masquerPosing(){
    controlePosing++;lecturePosing=null;dernierPosing=0;
    autorisePosing=null;
    if(btnTab('posing'))btnTab('posing').hidden=true;
    window.nkFermerPosing?.();
    if(S.g_progression==='posing')S.g_progression='roadmap';
    if(S.tab==='posing'){
      S.tab='roadmap'; $('#vue').replaceChildren();
      if(!accesRefuse&&TOKEN)rendre();
    }else if(GR[S.tab]==='progression')majSousOnglets($('#vue'));
  }
  function verifierPosing(anticiper){
    if((anticiper!==true&&GR[S.tab]!=='progression')||document.hidden||!window.NK_ACCESS_READY()||!bilanLocal.cle||navigator.onLine===false)return;
    if(lecturePosing?.compte===TOKEN)return lecturePosing.promesse;
    if(Date.now()-dernierPosing<15000)return;
    const seq=++controlePosing,compte=TOKEN,cle=bilanLocal.cle;
    const req=lecturePosing={compte};
    req.promesse=api({a:'posing',op:'acces'},15000).catch(()=>null).then(rep=>{
      if(seq!==controlePosing||compte!==TOKEN||cle!==bilanLocal.cle||!window.NK_ACCESS_READY())return;
      if(rep?.ok!==true||rep.visible!==true){
        if(rep?.ok===true)try{localStorage.removeItem(reperePosing());}catch(_){}
        if(autorisePosing)masquerPosing();
        else if(GR[S.tab]==='progression')majSousOnglets($('#vue'));
        if(rep?.ok===true)dernierPosing=Date.now();
        return;
      }
      dernierPosing=Date.now();
      try{localStorage.setItem(reperePosing(),'1');}catch(_){}
      if(autorisePosing!==TOKEN){
        autorisePosing=TOKEN;btnTab('posing').hidden=false;
        if(GR[S.tab]==='progression')majSousOnglets($('#vue'));
      }
      if(S.tab!=='posing')window.nkPreparerPosing?.(cle,api,masquerPosing);
    }).finally(()=>{if(lecturePosing===req)lecturePosing=null;});
    return req.promesse;
  }
  window.addEventListener('nk-acces-revoque',masquerPosing);
  window.addEventListener('offline',masquerPosing);
  window.addEventListener('online',verifierPosing);
  document.addEventListener('visibilitychange',verifierPosing);
  setInterval(verifierPosing,30000);
  function rendre() {
    if(retourLu && (S.tab!=='logbook'||!S.data||S.data.cloturePartielle))oublierRetour();
    if(S.tab==='posing'&&!posingPermis())S.tab='roadmap';
    if(GR[S.tab]==='progression')verifierPosing();
    var v = $('#vue'); if(S.tab!=='aujourdhui'){window.NK_INDICATEURS_UI?.invalider();etatIndicateurs='';} v.setAttribute('data-tab', S.tab); actualiserEcran();
    window.NK_MENSUEL?.context(TOKEN,S.etat?.semaine,S.accueilVerifie && !!S.etat && !enPause());
    if (!S.phy && TOKEN && window.nkPhysioInit) { S.phy = 1; window.nkPhysioInit(api, esc, TOKEN, LS.g('nk_peptides_seuls:'+TOKEN,false)===true); if (window.nkProtocoleInit) window.nkProtocoleInit(api, esc); }
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === S.tab); b.classList.toggle('grp', !!GR[S.tab] && b.dataset.t === GR[S.tab]); });
    var gk0 = groupeDe(S.tab); if (gk0) S['g_' + gk0] = S.tab;
    majChimie();
    majSousOnglets(v);
    var ongletOn = document.querySelector('#tabs button.grp') || document.querySelector('#tabs button.on'); if (ongletOn && ongletOn.scrollIntoView) { try { ongletOn.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    if(accesRefuse){ecranAcces();return;}
    if (S.tab === 'aujourdhui') return rendreAujourdhui(v);
    var entree = S.accueilEntree && S.accueilEntree.onglet === S.tab ? S.accueilEntree : null;
    S.accueilEntree = null;
    if (!S.etat && S.tab !== 'bilan') { if (TOKEN) v.innerHTML = '<div class="vide">Chargement…</div>'; return; }
    if (S.tab === 'communaute') return window.NK_COMMUNAUTE.ouvrir(v, api, esc);
    if (S.tab === 'bilan') return rendreBilan(v);
    if (S.tab === 'medias') return window.rendreMedias ? window.rendreMedias(v, api, esc) : rendreAcademie(v);
    if (S.tab === 'plan') return window.rendrePlan ? window.rendrePlan(v, api, esc, lireSuivi, TOKEN) : null;
    if (S.tab === 'repas') return window.rendreRepas ? window.rendreRepas(v, api, esc, entreeSuivi('repas', entree), TOKEN, S.etat.semaine, lireSuivi) : null;
    if (S.tab === 'tracking') return window.rendreTracking ? window.rendreTracking(v, api, esc, entreeSuivi('tracking', entree), TOKEN, S.etat.semaine, lireSuivi) : null;
    if (S.tab === 'physio') return window.rendrePhysio ? window.rendrePhysio(v, api, esc, entree?.j) : null;
    if (S.tab === 'protocole') return window.rendreProtocole ? window.rendreProtocole(v, api, esc) : null;
    if (S.tab === 'sante') return window.rendreSante ? window.rendreSante(v, api, esc) : null;
    if (S.tab === 'calculateur') return window.rendreCalculateur?.(v, api, esc);
    if (S.tab === 'outils') return window.rendreOutils ? window.rendreOutils(v, api, esc) : null;
    if (S.tab === 'messages') return window.rendreMessagerie ? window.rendreMessagerie(v, api, esc, { naviguer: ouvrirOnglet, videoBilan: ytId(window.NK_VIDEO_BILAN || '') }) : null;
    if (S.tab === 'roadmap') return window.rendreRoadmap ? window.rendreRoadmap(v, api, esc, TOKEN, function(){return window.NK_ACCESS_READY() && navigator.onLine!==false ? api({a:'tracking',indicateursV3:1},18000) : Promise.reject({err:'ACCES'});}) : null;
    if (S.tab === 'evolution') return window.rendreEvolution?.(v, api, esc, function () { return S.etat.seances; });
    if(S.tab==='posing')return window.rendrePosing(v,api,esc,{scope:bilanLocal.cle,semaine:numSem(S.etat?.semaine),ouvrirMesures:ouvrirMesuresBilan,masquer:masquerPosing});
    if (S.tab === 'photos') return window.rendrePhotos ? window.rendrePhotos(v, apiPhotos, esc, { scope: bilanLocal.cle, semaine: numSem(S.etat && S.etat.semaine), ancre: S.photoAncre, repriseS0: (S.photoReprise26?(S.photoReprise26=false,true):false), ouvrirMesures: ouvrirMesuresBilan }) : null;
    if (S.s == null || !S.data) return rendreChoix(v);
    if (S.tab === 'seance' || S.data.cloturePartielle) return rendreSeance(v);
    rendreExo(v);
  }

  function retourChoix(){
    // Les brouillons et la file permanente appartiennent à leur séance, pas à l'écran.
    S.s=null;S.data=null;S.e=0;S.vid=-1;S.tab='logbook';LS.s('nk_s:'+TOKEN,null);
    noterReprise();rendre();scrollTo(0,0);
  }

  function rendreChoix(v) {
    var h = (enPause() ? '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>' : '') + '<div class="seances">';
    var bs = etatSeances();
    h = h.replace('<div class="seances">', bs.html + '<div class="seances">');
    var prochaine=S.etat.seances.find(x=>bs.par[x.i]==='encours')||S.etat.seances.find(x=>bs.par[x.i]==='afaire');
    S.etat.seances.forEach(function(x,i){var st=bs.par[x.i],d=S.cache?.donnees?.[x.i],a=d?avancementSeance(d):null;
      var label=({faite:'✓ Terminée',partielle:'◐ Partielle',encours:'◐ En cours',afaire:'À faire'})[st];
      if(!S.accueilVerifie||S.pending.some(p=>p.s===+x.i&&p.sem===S.etat.semaine)) label+=' · en attente d’envoi';
      var titre=x.titre||'Séance '+(i+1), detail=x.nbExo+' exercices'+(a?.total?' · '+a.faites+'/'+a.total+' séries':'')+(prochaine===x?' · Priorité':'');
      h+='<div class="log29-choix-ligne"><button type="button" class="log28-choice" data-state="'+st+'" data-s="'+x.i+'" aria-label="'+esc(NUM(i)+' '+titre+' · '+detail+' · '+label)+'"><span class="log29-titre"><span aria-hidden="true">'+NUM(i)+'</span><b title="'+esc(titre)+'">'+esc(titre)+'</b></span><small>'+esc(detail)+'</small><span class="log28-state">'+esc(label)+'</span></button><button type="button" class="log29-apercu" data-vue-seance="'+x.i+'" aria-label="'+esc('Voir les exercices de '+titre)+'"'+(!d?.exos?.length?' disabled':'')+'>🔍</button></div>';
    });
    v.innerHTML = '<button type="button" class="s log-tutoriel" id="log-tutoriel"><span aria-hidden="true">▶</span><span>Consulter le tutoriel</span><small>1 min 30</small></button><button type="button" class="s log-tutoriel" data-lexique><span aria-hidden="true">📖</span><span>Lexique de l’entraînement</span><small>En savoir plus</small></button>' + h + '</div>';
    v.insertAdjacentHTML('beforeend','<label class="card" style="display:flex;align-items:center;gap:12px;padding:14px"><input type="checkbox" id="log-auto-retour" style="width:20px;height:20px;flex:none"><span>Reprendre ma séance à la réouverture<br><small>Sur cet appareil, pendant 4 h</small></span></label>');
    const autoRetour=v.querySelector('#log-auto-retour');
    autoRetour.checked=retourActif();
    autoRetour.onchange=function(){
      LS.s('nk_auto_training:'+TOKEN,this.checked);
      if(!this.checked)oublierRetour();
      if(this.checked!==retourActif()){this.checked=retourActif();toast('Réglage non enregistré. Vérifie le stockage.');}
    };
    v.querySelector('#log-tutoriel').onclick = function () { window.nkGuideTrainingOuvrir?.(); };
    v.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { choisirSeance(+b.dataset.s); }; });
    proposerElastiques();
  }

  function fait(x) { return x.reps != null; }
  function estElastique(nom){return !!window.NK_TRAINING_PROGRESSION?.elastique.est(nom);}
  function texteCharge(nom,v){
    if(v==null||v==='')return '—';
    return (estElastique(nom)&&window.NK_TRAINING_PROGRESSION.elastique.nom(v))||Number(v).toLocaleString('fr-FR')+' kg';
  }
  /* Classement des élastiques : gardé sur le téléphone et dans les réglages personnels de chaque exercice concerné. */
  function exosElastiques(){
    var vus=new Map();
    Object.values(S.cache?.donnees||{}).concat(S.data?[S.data]:[]).forEach(d=>(d?.exos||[]).forEach(e=>{if(estElastique(e.nom)&&!vus.has(rgNom(e.nom)))vus.set(rgNom(e.nom),e);}));
    return [...vus.values()];
  }
  // Le classement le plus récent gagne, avec SES kilos (téléphone ou réglages du serveur).
  function classementElastiques(){
    var sources=[[TOKEN&&LS.g('nk_elast:'+TOKEN,null),TOKEN&&LS.g('nk_elast_kg:'+TOKEN,null)]].concat(exosElastiques().map(e=>[e.reglages?.champs?.nk_elast,e.reglages?.champs?.nk_elast_kg]));
    var t=0,ids='',kg='';
    sources.forEach(function(x){var m=String(x[0]||'').split('|');if(m.length===2&&+m[0]>t){t=+m[0];ids=m[1];kg=String(x[1]||'');}});
    return {ids:ids.split(',').map(Number).filter(id=>window.NK_ELASTIQUES?.couleur(id)),kg:kg.split(',')};
  }
  function listeElastiques(){return classementElastiques().ids;}
  window.NK_ELASTIQUES_LISTE=listeElastiques;
  // Séries des semaines précédentes, pour savoir si un élastique a déjà été tenté sans succès.
  window.NK_ELASTIQUES_HISTORIQUE=function(ex){
    return (histoExo(ex)||[]).flatMap(function(l){var t=[];for(var i=0;i+1<l.v.length&&i<12;i+=2)t.push([l.v[i],l.v[i+1]]);return t;});
  };
  function sauverElastiques(ids,kg){
    if(!TOKEN)return;
    var val=Date.now()+'|'+ids.join(','),kilos=(kg||[]).join(',');LS.s('nk_elast:'+TOKEN,val);LS.s('nk_elast_kg:'+TOKEN,kilos);
    exosElastiques().forEach(e=>{
      var r={champs:{...(e.reglages?.champs||{}),nk_elast:val,nk_elast_kg:kilos},note:e.reglages?.note||''};
      e.reglages=r;rgSauver(e,r);
    });
    toast('Élastiques enregistrés.');rendre();
  }
  var elastiquesPlusTard='';
  function classerElastiques(direct){
    window.NK_ELASTIQUES?.ouvrir({liste:listeElastiques(),kg:classementElastiques().kg,direct:direct,valider:sauverElastiques,plusTard:()=>{elastiquesPlusTard=TOKEN;}});
  }
  // Ouverture automatique : au moins 3 exercices différents à l'élastique et aucun classement.
  function proposerElastiques(){
    if(!TOKEN||S.tab!=='logbook'||elastiquesPlusTard===TOKEN||enPause()||!S.accueilVerifie||exosElastiques().length<3||listeElastiques().length)return;
    if(document.querySelector('dialog[open],#nk-tuto,#nk-splash'))return;
    classerElastiques(false);
  }
  function champCharge(ex,x,n){
    if(!estElastique(ex.nom))return '<label class="f"><span>Poids (kg)</span><input inputmode="decimal" type="text" enterkeyhint="done" autocomplete="off" data-n="' + n + '" data-c="kg" value="' + (x.kg == null ? '' : x.kg) + '"></label>';
    var opts=window.NK_TRAINING_PROGRESSION.elastique.options(),v=x.kg==null?'':String(x.kg);
    // Une ancienne valeur saisie en kilos reste visible et n'est jamais écrasée.
    if(v&&!opts.some(o=>o[0]===v))opts.unshift([v,window.NK_TRAINING_PROGRESSION.elastique.nom(v)||v+' (ancienne saisie)']);
    return '<label class="f"><span>Élastique · cran</span><select data-n="'+n+'" data-c="kg"><option value="">Choisir</option>'+opts.map(o=>'<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';
  }
  function noteElastique(ex){
    if(!estElastique(ex.nom))return '';
    var aide=window.NK_TRAINING_PROGRESSION.elastique.aide(ex.nom),classes=listeElastiques().length;
    return '<div class="card lib">'+(aide?'Ici l’élastique t’aide : progresser, c’est avoir moins d’aide. ':'')+(classes?'Cran 1 à 4 = tension de départ. Garde les mêmes repères et 1 à 2 répétitions en réserve.':'Classe d’abord tes élastiques pour noter ton réglage.')+
      '<button type="button" class="'+(classes?'s':'p')+'" data-elastiques style="width:100%;margin-top:8px">'+(classes?'Mes élastiques':'Classer mes élastiques')+'</button></div>';
  }
  function avancementSeance(D) {
    var series = (D.exos || []).flatMap(function(e){return e.series || [];});
    return {faites:series.filter(fait).length,total:series.length};
  }
  function valeurSerie(brut, c) {
    var t=String(brut??'').trim();
    if(!t)return null;
    if(!(c==='reps'? /^\d+$/:/^\d+(?:[.,]\d+)?$/).test(t))return undefined;
    var n=Number(t.replace(',','.'));
    return Number.isFinite(n)&&n>=0&&(c!=='reps'||n<=200)?n:undefined;
  }
  var chargeIgnoree=new Set();
  function reposAuto(D,index,n,relance){
    if(relance)return true;
    if(index===D.exos.length-1&&n===D.exos[index].series.length-1)return false;
    return D.exos.some(e=>e.series.some(x=>!fait(x)));
  }
  function prochaineSerie(series,n) {
    for(var i=1;i<series.length;i++){var q=(n+i)%series.length;if(!fait(series[q]))return q;}
    return -1;
  }
  function annulationSerie(ex,n) {
    if(!ex.series[n]||!fait(ex.series[n]))return null;
    ex.series[n].reps=null;
    return [{e:ex.e,n:n,c:'reps',v:''}];
  }
  function majAvancementSeance(v,D) {
    var zone=v.querySelector('#log-avancement');if(!zone)return;
    var a=avancementSeance(D);
    zone.querySelector('output').innerHTML='<b class="log29-nombre">'+a.faites+'</b> / '+a.total+' séries';
    var p=zone.querySelector('progress');p.max=a.total||1;p.value=a.faites;
    const row=zone.querySelector('.log-exercices');
    const done=(D.exos||[]).filter(e=>e.series?.length).map(e=>e.series.every(fait));
    row.hidden=!done.length;
    row.style.display=done.length?'flex':'none';
    row.querySelector('span').innerHTML=done.map(ok=>
      '<i style="flex:1;height:7px;border-radius:4px;background:'+(ok?'var(--nk-train,#819ec2)':'currentColor;opacity:.19')+'"></i>'
    ).join('');
    row.querySelector('output').textContent=done.filter(Boolean).length+' / '+done.length;
  }

  // Le journal des performances peut être reconstruit depuis une périodisation.
  // Seule l'action de fin explicite (ou l'ancien reçu AF_FIN) fait foi.
  function finExplicite(d,idx){
    if(!TOKEN||!d?.semaine)return false;
    const id=d.semaine+'|'+idx;
    return !!LS.g('nk_muscu_fin:'+TOKEN,{})?.[id] ||
      !!LS.g('nk_training_v4:'+TOKEN,{})?.actions?.some(a=>a.type==='fin_explicite'&&a.seance===id&&a.confirmee===true);
  }
  function terminerDepuisBouton(d){
    if(d!==S.data||S.s==null||!TOKEN||d.semaine!==S.etat?.semaine||d.cloturePartielle)return;
    const series=d.exos.flatMap(e=>e.series||[]);
    const ok=!enPause()&&series.length&&series.every(fait);
    if(ok){
      window.NK4?.action('fin_explicite',{seance:d.semaine+'|'+S.s},TOKEN);
      if(!finExplicite(d,S.s)){toast('Validation impossible. Vérifie le stockage et réessaie.');return;}
    }
    S.tab='seance';rendre();scrollTo(0,0);
    if(ok){window.NK_REGULARITE?.finTraining?.(TOKEN,d,S.s,S.etat.seances);planifierAccomplissements(d,S.s);at10Planifier();}
  }
  function etatSeances() {
    var par = {}, restantes = 0, liste = (S.etat && S.etat.seances) || [], total = liste.length;
    liste.forEach(function (x) {
      var d = S.cache && S.cache.donnees && S.cache.donnees[x.i], st = 'afaire';
      if (d && d.semaine === S.etat.semaine && Array.isArray(d.exos)) {
        var series = d.exos.flatMap(function (ex) { return ex.series || []; });
        if (d.cloturePartielle) st = 'partielle';
        else if (series.length && series.every(fait)) st = finExplicite(d,x.i) ? 'faite' : 'afaire';
        else if (series.some(fait)) st = 'encours';
      }
      par[x.i] = st; if (st !== 'faite' && st !== 'partielle') restantes++;
    });
    var html = '';
    if (!enPause() && total) {
      var reste = 6 - new Date().getDay();
      var fin = 'fin samedi (' + (reste === 0 ? 'aujourd’hui' : reste === 1 ? 'demain' : 'dans ' + reste + ' jours') + ')';
      html = '<div class="card log29-resume"><b>'+restantes+' / '+total+' séances restantes</b><span>'+esc(fin)+'</span></div>';
    }
    return { par: par, html: html, restantes: restantes, total: total };
  }

  function statsProfilEntrainement() {
    var seances = S.etat?.seances || [];
    if (!seances.length || !seances.every(function (s) { return S.cache?.donnees?.[s.i]?.semaine === S.etat.semaine; })) return null;
    var etat = etatSeances();
    var series = seances.reduce(function (total, s) {
      var exercices = S.cache.donnees[s.i].exos || [];
      return total + exercices.flatMap(function (ex) { return ex.series || []; }).filter(fait).length;
    }, 0);
    return { faites:Object.values(etat.par).filter(function(x){return x==='faite';}).length, prevues:etat.total, series:series };
  }

  if (window.NK_SUCCES) window.NK_SUCCES.statsEntrainement = statsProfilEntrainement;

  function ytId(u) {
    var r = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/.exec(u || '');
    return r ? r[1] : '';
  }
  // Une entrée par vidéo : titre, video (lien YouTube), et consigne facultative.
  var videosAcademie = [];

  function rendreAcademie(v) {
    var videos = videosAcademie.filter(function (video) { return ytId(video.video); });
    v.innerHTML = '<h1>Académie NEYKRA</h1>' + (videos.length ? videos.map(function (video, i) {
      return '<details class="card" data-academie="' + i + '"><summary>' + esc(video.titre) +
        '</summary>' + (video.consigne ? '<p class="notes">' + esc(video.consigne) + '</p>' : '') +
        '<div data-lecteur></div></details>';
    }).join('') : '<p class="notes">Les premières vidéos seront bientôt disponibles.</p>');
    v.querySelectorAll('[data-academie]').forEach(function (fiche) {
      fiche.addEventListener('toggle', function () {
        var video = videos[Number(fiche.dataset.academie)];
        fiche.querySelector('[data-lecteur]').innerHTML = fiche.open ? videoHtml(video.video, ytId(video.video)) : '';
      });
    });
  }

  function videoHtml(url, id, titre) {
    var h = '';
    if (id) h += '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?rel=0&playsinline=1" title="' + esc(titre || 'Vidéo d’exécution') + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000"></iframe>';
    h += '<p><a href="' + esc(url) + '" target="_blank" rel="noopener" style="color:var(--acc)">Ouvrir la vidéo dans YouTube</a></p>';
    return h;
  }

  var titresEchauffement = ['Haut du corps', 'Bas du corps'];

  function echauffementHtml() {
    return '<div class="log-echauffements" aria-label="Échauffements">' + titresEchauffement.map(function (titre, i) {
      var zone=esc(titre.toLowerCase().replace(" du corps",""));
      return '<div class="log-zone"><button type="button" class="s" data-log-echauffement="'+i+'">Échauffement '+zone+'</button>'+
        '<label><input type="checkbox" aria-label="Valider l’échauffement '+zone+'" data-validation-echauffement="'+i+'"'+(enPause()?' disabled':'')+'></label></div>';
    }).join('') + '</div>';
  }

  function echauffementValide(compte,semaine,slot){
    var etat=LS.g('nk_echauffement:'+JSON.stringify([compte,semaine,slot]),false);
    return etat===true||etat===1||etat===2||etat===3;
  }

  function connecterEchauffement(v) {
    var boxes=v.querySelectorAll('[data-validation-echauffement]');
    if(boxes.length&&TOKEN&&S.data){
      var semaine=S.data.semaine,slot=S.s,compte=TOKEN;
      var key='nk_echauffement:'+JSON.stringify([compte,semaine,slot]);
      // Ancienne validation sans zone connue. Le premier choix précise la zone.
      function afficher(){
        var etat=LS.g(key,0);
        boxes.forEach(function(box,i){
          box.indeterminate=etat===true;
          box.checked=etat!==true&&!!(etat & (1<<i));
        });
      }
      afficher();
      boxes.forEach(function(box,i){
        box.onchange=function(){
          if(enPause()||TOKEN!==compte||S.s!==slot||S.data?.semaine!==semaine){afficher();return;}
          var etat=LS.g(key,0),bit=1<<i;
          if(etat===true)etat=0;
          var suivant=box.checked?etat|bit:etat&~bit;
          LS.s(key,suivant);afficher();
          if(LS.g(key,null)!==suivant){toast('Validation non enregistrée.');return;}
          window.dispatchEvent(new CustomEvent('nk-echauffement',{detail:{semaine:semaine,seance:slot,echauffement:suivant!==0}}));
        };
      });
    }
    v.querySelectorAll('[data-log-echauffement]').forEach(function (b) {
      b.onclick = function () {
        var zone = titresEchauffement[Number(b.dataset.logEchauffement)];
        var titre = 'Échauffement ' + zone.toLowerCase();
        var routine = (window.NEYKRA_ECHAUFFEMENTS || []).find(function (x) { return x.titre === zone; });
        var id = ytId(routine && routine.video);
        var panneau = document.createElement('dialog');
        panneau.className = 'log-video-dialogue';
        panneau.setAttribute('aria-label', titre);
        panneau.innerHTML = '<div class="log-video-entete"><h2>' + esc(titre) +
          '</h2><button class="s" type="button" autofocus>Fermer</button></div>' +
          (routine && routine.consigne ? '<p class="notes">' + esc(routine.consigne) + '</p>' : '') +
          (id ? videoHtml(routine.video, id, titre) : '<div class="log-video-vide">Vidéo à venir.</div>');
        document.body.appendChild(panneau);
        panneau.querySelector('button').onclick = function () { panneau.close(); };
        panneau.addEventListener('click', function (e) {
          if (e.target !== panneau) return;
          var cadre = panneau.getBoundingClientRect();
          if (e.clientX < cadre.left || e.clientX > cadre.right || e.clientY < cadre.top || e.clientY > cadre.bottom) panneau.close();
        });
        panneau.addEventListener('close', function () {
          panneau.remove();
          if (b.isConnected) b.focus();
        }, { once: true });
        panneau.showModal();
        if(id||routine?.consigne?.trim())window.NK4?.action(zone==='Haut du corps'?'haut':'bas');
      };
    });
  }

  /* Images d'exercices : gardées sur l'appareil (ce ne sont pas des données du client) pour s'afficher sans attendre.
     La source reste le serveur ; une image de plus d'une semaine est redemandée en arrière-plan. */
  var illusBase=new Promise(function(ok){
    try{var r=indexedDB.open('nk-illustrations',1);r.onupgradeneeded=function(){r.result.createObjectStore('i');};r.onsuccess=function(){ok(r.result);};r.onerror=r.onblocked=function(){ok(null);};}catch(_){ok(null);}
  });
  function illusNom(ex){return String(ex?.nom||'').normalize('NFKC').replace(/\s+/g,' ').trim().toLocaleLowerCase('fr-FR');}
  function illusLire(nom){return illusBase.then(function(b){return b&&nom?new Promise(function(ok){try{var q=b.transaction('i').objectStore('i').get(nom);q.onsuccess=function(){ok(q.result||null);};q.onerror=function(){ok(null);};}catch(_){ok(null);}}):null;});}
  function illusGarder(nom,src){if(nom&&src)illusBase.then(function(b){try{b?.transaction('i','readwrite').objectStore('i').put({src:src,t:Date.now()},nom);}catch(_){}});}
  var illustrationsToutes='';
  function prechargerToutes(){
    var token=TOKEN;
    if(!token||illustrationsToutes===token||navigator.connection?.saveData)return;
    illustrationsToutes=token;
    var vus=new Set(),liste=[];
    Object.keys(S.cache?.donnees||{}).forEach(function(k){var d=S.cache.donnees[k];(d?.exos||[]).forEach(function(ex){var n=illusNom(ex);if(n&&!vus.has(n)){vus.add(n);liste.push({d:d,s:+k,ex:ex,n:n});}});});
    (function suivant(){
      var x=liste.shift();
      if(!x)return;
      if(TOKEN!==token||navigator.onLine===false){illustrationsToutes='';return;}
      illusLire(x.n).then(function(hit){
        if(hit){suivant();return;}
        if(document.hidden){liste.unshift(x);setTimeout(suivant,5000);return;}
        illustrationPour(x.d,x.s,x.ex).finally(function(){setTimeout(suivant,700);});
      });
    })();
  }

  var illustrationsExercice = new Map(), attenteIllustration, illustrationAnticipee = false;
  var fileIllustrations=[], illustrationsActives=0;
  function lancerIllustrations(){
    while(illustrationsActives<2 && fileIllustrations.length){
      var t=fileIllustrations.shift(); illustrationsActives++;
      (function(t){
        function lire(n){
          if(t.token!==TOKEN||t.generation!==generationAcces||accesRefuse||verificationAcces)return Promise.resolve('');
          return api({a:'illustration_exercice',s:t.seance,e:t.ex.e},25000).then(function(rep){
            return /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(rep.image)?rep.image:'';
          }).catch(function(e){
            if(n===0&&!['ACCES','SESSION_CHANGE','CONFIG'].includes(e?.err)&&navigator.onLine!==false)
              return new Promise(function(ok){setTimeout(ok,500);}).then(function(){return lire(1);});
            return '';
          });
        }
        lire(0).then(function(src){illusGarder(illusNom(t.ex),src);t.resoudre(src);}).finally(function(){illustrationsActives--;lancerIllustrations();});
      })(t);
    }
  }
  function illustrationPour(d, seance, ex, priorite) {
    if(!d||!ex||!TOKEN||accesRefuse||verificationAcces)return Promise.resolve('');
    var cle=JSON.stringify([TOKEN,d.semaine,seance,ex.e,ex.nom]), chargement=illustrationsExercice.get(cle);
    if(chargement){
      if(priorite){var i=fileIllustrations.findIndex(function(t){return t.cle===cle;});if(i>=0)fileIllustrations.unshift(fileIllustrations.splice(i,1)[0]);}
      return chargement;
    }
    var token=TOKEN,generation=generationAcces;
    var t={cle:cle,token:token,generation:generation,seance:seance,ex:ex};
    function demander(urgent){return new Promise(function(resoudre){
      t.resoudre=resoudre;
      if(urgent)fileIllustrations.unshift(t);else fileIllustrations.push(t);
      lancerIllustrations();
    });}
    chargement=illusLire(illusNom(ex)).then(function(hit){
      if(!hit)return demander(priorite);
      if(Date.now()-hit.t>7*86400000)demander(false);
      return hit.src;
    }).then(function(source){
      if(token!==TOKEN||generation!==generationAcces||accesRefuse||verificationAcces)source='';
      if(!source&&illustrationsExercice.get(cle)===chargement)illustrationsExercice.delete(cle);
      return source;
    });
    if(illustrationsExercice.size>=32)illustrationsExercice.delete(illustrationsExercice.keys().next().value);
    illustrationsExercice.set(cle,chargement);return chargement;
  }

  window.NK_CORR_EXERCICE = function(semaine,seance,nom){
    if(!window.NK_ACCESS_READY?.() || !nom || !S.cache)return null;
    var norm=x=>String(x||'').normalize('NFKC').replace(/^[0-9]\ufe0f?\u20e3\s*|^\d+[.)]\s+/u,'').trim().replace(/\s+/g,' ').replace(/\s*([/,])\s*/g,'$1').toLocaleLowerCase('fr-FR');
    var matches=[];
    (S.etat?.seances||[]).forEach(sc=>{
      var d=S.cache.donnees?.[sc.i];if(!d||d.semaine!==S.cache.semaine)return;
      (d.exos||[]).forEach((ex,i)=>{if(norm(ex.nom)===norm(nom))matches.push({sc,d,ex,i});});
    });
    var same=matches.filter(x=>norm(x.sc.titre||x.d.titre)===norm(seance));
    var chosen=same.length===1?same[0]:same.length===0&&matches.length===1?matches[0]:null;
    if(!chosen)return null;
    var current=numSem(chosen.d.semaine)===Number(semaine),sameSession=same.length===1;
    return {seance:current&&sameSession?NUM(+chosen.sc.i):'',exercice:current&&sameSession?chosen.i+1:'',source:()=>illustrationPour(chosen.d,+chosen.sc.i,chosen.ex)};
  };

  const lecteursPrepares=new Map();
  function prechargerVideo(ex){
    const id=ytId(ex?.video);
    if(!id||lecteursPrepares.has(id)||document.hidden||navigator.onLine===false||
       navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
    const link=document.createElement('link');
    link.rel='prefetch';link.as='document';link.referrerPolicy='no-referrer';
    link.href='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1';
    const img=new Image();
    img.referrerPolicy='no-referrer';img.fetchPriority='low';
    img.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
    document.head.append(link);
    lecteursPrepares.set(id,{link,img});
    if(lecteursPrepares.size>4){
      const first=lecteursPrepares.keys().next().value;
      lecteursPrepares.get(first).link.remove();lecteursPrepares.delete(first);
    }
  }
  function prechargerIllustration(onglet, d, seance, ex, delai) {
    clearTimeout(attenteIllustration);
    if (!d || !ex || navigator.connection?.saveData) return;
    var token = TOKEN;
    attenteIllustration = setTimeout(function () {
      if (document.hidden || S.tab !== onglet || TOKEN !== token || S.cache?.donnees[seance] !== d || illustrationAnticipee) return;
      illustrationAnticipee = true;
      illustrationPour(d, seance, ex).finally(function () { illustrationAnticipee = false; });
    }, delai);
  }

  function afficherIllustration(image, d, seance, ex, priorite) {
    if(!image)return;
    var token=TOKEN,generation=generationAcces, cadre=image.parentElement, statut=cadre.querySelector('.exo-photo-absente');
    if(statut)statut.textContent='Chargement…';
    cadre.dataset.imageEtat='chargement';
    function valide(){return image.isConnected&&TOKEN===token&&generation===generationAcces&&!accesRefuse&&!verificationAcces;}
    function absent(){if(!valide())return;image.hidden=true;cadre.dataset.imageEtat='absente';if(statut)statut.textContent='Illustration indisponible';}
    illustrationPour(d,seance,ex,priorite!==false).then(function(source){
      if(!valide())return;
      if(!source){
        const preview=lecteursPrepares.get(ytId(ex.video))?.img;
        if(!preview?.naturalWidth){absent();return;}
        image.referrerPolicy='no-referrer';source=preview.src;
      }
      image.onload=function(){if(valide()){image.hidden=false;cadre.dataset.imageEtat='prete';}};
      image.onerror=absent;
      image.decoding='async';image.src=source;
      if(image.complete&&image.naturalWidth)image.onload();
    });
  }

  /* Corrections du coach pour l'exercice affiché : vidéos envoyées depuis le logbook, rapprochées par nom d'exercice (donc visibles aussi la semaine suivante). */
  var CORR = { t: 0, liste: LS.g('nk_corr:' + TOKEN, null), charge: null };
  function normNom(x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function jourCourt(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
  function afficherCorrection(v, ex) {
    var zone = v.querySelector('#corr-ex');
    if (!zone || !window.NK_CORR) return;
    function dessiner() {
      if (!zone.isConnected) return;
      var l = (CORR.liste || []).filter(function (x) { return x.corr && x.exo && normNom(x.exo) === normNom(ex.nom) && avantSemaine(x.date); });
      if (!l.length) { zone.innerHTML = ''; return; }
      var neuf = l.some(function (x) { return !x.vue; });
      var h = '<details' + (zone.dataset.ouvert === '1' ? ' open' : '') + '><summary>🎥 Correction du coach' + (neuf ? ' <span class="corr-new">nouveau</span>' : '') + '</summary>';
      l.forEach(function (x) {
        h += '<div class="card"><div class="lib">' + (x.serie ? 'Série ' + x.serie + ' · ' : '') + esc(jourCourt(x.date)) + '</div>' + window.NK_CORR.blocHtml(x, esc) +
          '<button class="' + (x.vue ? 's' : 'p') + '" style="width:100%;margin-top:8px" data-lire="' + esc(x.corr) + '" data-src="' + esc(x.id) + '">' + (x.vue ? '✓ ' : '') + 'Voir la vidéo de correction</button></div>';
      });
      zone.innerHTML = h + '</details>';
      var d = zone.querySelector('details');
      d.addEventListener('toggle', function () { zone.dataset.ouvert = d.open ? '1' : '0'; });
      zone.querySelectorAll('[data-lire]').forEach(function (b) { b.onclick = function () { window.NK_CORR.lire(b.dataset.lire, b.dataset.src, esc, api); }; });
    }
    dessiner();
    if (CORR.charge) { CORR.charge.then(dessiner); return; }
    if (Date.now() - CORR.t < 45000) return;
    CORR.charge = window.NK_CORR.liste(api).then(function (l) {
      CORR.liste = l; CORR.t = Date.now(); CORR.charge = null;
      LS.s('nk_corr:' + TOKEN, l.filter(function (x) { return x.corr; }));
      dessiner();
    }).catch(function () { CORR.charge = null; });
  }

  var PT = ['🔵', '🟣', '🟠', '🟢', '🔴', '🟡', '🟤', '⚪'], PC = ['#4d9bff', '#a78bfa', '#fb923c', '#4ade80', '#f87171', '#facc15', '#c08a5a', '#cbd5e1'];
  function NUM(i) { return i < 9 ? (i + 1) + '\uFE0F\u20E3' : i === 9 ? '\uD83D\uDD1F' : (i + 1) + '.'; }
  function avantSemaine(d) { var t = new Date(d); if (isNaN(t)) return true; var n = new Date(); n.setHours(0, 0, 0, 0); n.setDate(n.getDate() - ((n.getDay() + 6) % 7)); return t < n; }
  // L'état du volet personnel est indépendant de la fenêtre technique.
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (d && d.id === 'exo-det') window.__nkRegl = d.open;
  }, true);
  /* File des réglages : persiste séparément des performances et résiste à la navigation. */
  var rgTimers=new Map(), rgEnCours=new Set();
  function rgCle(){return 'nk_reglages_pending:'+TOKEN;}
  function rgFile(){return TOKEN?LS.g(rgCle(),{})||{}:{};}
  function rgNom(n){return window.NK_REGLAGES.norm(n);}
  function rgAppliquer(c){
    if(!window.NK_REGLAGES||!c?.donnees)return;
    var file=rgFile();
    Object.values(c.donnees).forEach(function(d){
      (d.exos||[]).forEach(function(ex){var r=file[rgNom(ex.nom)];if(r)ex.reglages=r.reglages;});
    });
  }
  function rgStat(nom,msg,erreur){
    if(!S.data||!S.data.exos[S.e]||rgNom(S.data.exos[S.e].nom)!==nom)return;
    var el=document.querySelector('[data-reg-status]'),b=document.querySelector('[data-reg-retry]');
    if(el)el.textContent=msg;if(b)b.hidden=!erreur;
  }
  function rgEnvoyer(nom,compte){
    if(compte!==TOKEN||rgEnCours.has(compte+':'+nom))return;
    var file=rgFile(), item=file[nom];if(!item)return;
    // Si l'exercice a changé de position depuis la sauvegarde, retrouver sa ligne actuelle.
    var cible;
    Object.keys(S.cache?.donnees||{}).some(function(s){
      var ex=(S.cache.donnees[s].exos||[]).find(function(e){return rgNom(e.nom)===nom;});
      if(ex){cible={s:Number(s),e:ex.e,nom:ex.nom};return true;}return false;
    });
    if(!cible){rgStat(nom,'En attente : exercice absent du programme.',true);return;}
    var key=compte+':'+nom;rgEnCours.add(key);rgStat(nom,'Enregistrement…',false);
    api(Object.assign({a:'reglages_ecrire',reglages:item.reglages},cible),25000).then(function(){
      if(compte!==TOKEN)return;
      if(Object.entries(item.reglages?.champs||{}).filter(x=>!x[0].startsWith('nk_elast')).map(x=>x[1]).some(x=>String(x??'').trim()))window.NK4?.action('registre',{exercice:nom,seance:String(S.etat?.semaine)+'|'+S.s,valeur:'ok'});
      var f=rgFile();
      if(f[nom]&&f[nom].revision===item.revision){delete f[nom];LS.s(rgCle(),f);rgStat(nom,'Enregistré ✓',false);}
      cacheSauve();
    }).catch(function(){if(compte===TOKEN)rgStat(nom,'Pas encore enregistré · réessayer',true);}).finally(function(){
      rgEnCours.delete(key);
      if(compte===TOKEN&&rgFile()[nom]&&rgFile()[nom].revision!==item.revision)rgEnvoyer(nom,compte);
    });
  }
  function rgSauver(ex,r){
    var nom=rgNom(ex.nom),compte=TOKEN;if(!compte)return;
    var f=rgFile();
    f[nom]={reglages:r,revision:Date.now()+':'+Math.random()};LS.s(rgCle(),f);
    rgAppliquer(S.cache);cacheSauve();rgStat(nom,'Modification…',false);
    var key=compte+':'+nom;clearTimeout(rgTimers.get(key));
    rgTimers.set(key,setTimeout(function(){rgTimers.delete(key);rgEnvoyer(nom,compte);},350));
  }
  function rgReprendre(){if(!TOKEN)return;Object.keys(rgFile()).forEach(function(nom){rgEnvoyer(nom,TOKEN);});}
  window.addEventListener('online',rgReprendre);
  setInterval(()=>{if(!document.hidden&&window.NK_ACCESS_READY()&&navigator.onLine!==false){
    rgReprendre();if(LS.g(at10Cle(),null))at10Vider();cloudConnect();
  }},60000);
  var CMUS = ['#0770F9', '#38bdf8', '#34d399', '#facc15', '#fb923c'];
  function musHtml(ex) {
    var l = [];
    if (ex.muscle) l.push([1, ex.muscle]);
    (ex.ind || []).forEach(function (m, k) { if (m) l.push([k + 2, m]); });
    var h = l.map(function (p) { return '<span class="mus" style="--mc:' + CMUS[p[0] - 1] + '"><i>' + p[0] + '</i>' + esc(p[1]) + '</span>'; }).join('');
    if (ex.variante) h += '<span class="mus var">' + esc(ex.variante) + '</span>';
    if (l.length > 1) h += '<small class="mus-leg">1 = muscle principal · 2 à 5 = muscles sollicités ensuite</small>';
    return h;
  }
  function titreSeanceHtml(D) {
    var seance = S.etat.seances.find(function(x){return +x.i===S.s;});
    var titre = seance?.titre || D.titre || 'Séance '+(S.s+1);
    return '<div class="log29-titre-detail"><h1 id="log-seance-titre"><span aria-hidden="true">'+NUM(S.s)+'</span><b>'+esc(titre).replace(/\//g,'/<wbr>')+'</b></h1><button type="button" id="vue-seance" class="vue-b" aria-label="Voir toute la séance">🔍</button></div>';
  }
  function ouvrirVueSeance(index) {
    if (accesRefuse || !TOKEN) return;
    var seance = index == null ? S.s : index;
    var D = S.cache?.donnees?.[seance]; if (!D || !D.exos || !D.exos.length) return;
    var vieux = document.getElementById('nk-vs'); if (vieux) vieux.remove();
    var r = document.createElement('div'); r.id = 'nk-vs';
    var h = '<div class="vs-b"></div><div class="vs-x"><div class="vs-h"><b>' + esc(D.titre || 'Séance') + '</b><button type="button" class="vs-f">Fermer</button></div><div class="vs-l">';
    D.exos.forEach(function (ex, i) {
      var vus = [];
      ex.series.forEach(function (x) { if (x.cible && vus.indexOf(x.cible) < 0) vus.push(x.cible); });
      h += '<button type="button" class="vs-e' + (seance === S.s && i === S.e ? ' cur' : '') + '" data-vi="' + i + '"><span class="vs-im"><img hidden alt=""><span class="exo-photo-absente">Chargement…</span></span><span class="vs-t"><b>' + (i + 1) + '. ' + esc(ex.nom) + '</b><em>' + ex.series.length + ' × ' + esc(vus.length ? vus.join(' / ') : '—') + '</em></span></button>';
    });
    r.innerHTML = h + '</div></div>';
    document.body.appendChild(r);
    function fermer() { if (r.parentNode) r.parentNode.removeChild(r); }
    r.querySelector('.vs-b').onclick = fermer; r.querySelector('.vs-f').onclick = fermer;
    [].forEach.call(r.querySelectorAll('.vs-e'), function (bt) {
      var i = +bt.dataset.vi, ex = D.exos[i], im = bt.querySelector('img');
      bt.onclick = function () { fermer(); if (seance === S.s && i === S.e && S.tab==='logbook') return; choisirSeance(seance,i); scrollTo(0, 0); };
      afficherIllustration(im, D, seance, ex, false);
    });
  }
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('#vue-seance,[data-vue-seance]') : null; if (b&&!b.disabled) ouvrirVueSeance(b.hasAttribute('data-vue-seance')?+b.dataset.vueSeance:undefined); });
  function repartitionDisques(total,mode){
    total=valeurSerie(total,'kg');
    if(total==null)return null;
    var barre=mode==='barre'?20:0,nb=2;
    if(!['barre','machine'].includes(mode)||!Number.isFinite(total)||total<barre)return null;
    return {barre:barre,cote:(total-barre)/nb,nb:nb};
  }
  window.NK_REPARTITION_DISQUES=repartitionDisques;
  function typeDisques(ex){
    var t=String(ex.nom||'').toLowerCase();
    if(/\[(?:pin-l|poulie[^\]]*|h|pdc[^\]]*|élastique[^\]]*)\]|élastique|poulie|assist[ée]|d[ée]lest/.test(t))return '';
    if(/\[bl\]/.test(t))return 'barre';
    if(/\[sm\]|smith|plate.?loaded|\[pl\]|pendulum|hack squat|presse à cuisses/.test(t))return 'machine';
    if(/barre/.test(t)&&!/poulie|guidée|guidée|ez|haltère/.test(t))return 'barre';
    return '';
  }
  window.NK_TYPE_DISQUES=typeDisques;
  function actualiserProgression(v,D,ex) {
    var P=window.NK_TRAINING_PROGRESSION;
    if(!P||enPause())return;
    function kg(n){return n.toLocaleString('fr-FR')+' kg';}
    v.querySelectorAll('[data-prog]').forEach(function(el){
      var i=+el.dataset.prog,x=ex.series[i];
      var r=v.querySelector('[data-n="'+i+'"][data-c="reps"]'),k=v.querySelector('[data-n="'+i+'"][data-c="kg"]');
      var a=P.advice(ex,r?.value,k?.value,x.cible);
      el.hidden=!a;
      el.textContent=!a?'':a.texte?a.texte:a.dir==='reps'?'→ Prochaine fois : progresser en répétitions'+(a.kg!=null?' · '+kg(a.kg):''):
        (a.dir==='up'?'↑ Prochaine fois : augmenter la charge':'↓ Prochaine fois : réduire la charge')+(a.kg!=null?' · '+kg(a.kg):' · palier à confirmer avec ton coach');
    });
    var meg=v.querySelector('#nk-meg');if(!meg)return;
    // Lire aussi la saisie en cours : le calcul ne doit pas attendre onChange ni écrire dans le carnet.
    var live={...ex,series:ex.series.map(function(x,i){
      var input=v.querySelector('[data-n="'+i+'"][data-c="kg"]');
      return input?{...x,kg:valeurSerie(input.value,'kg')??null}:x;
    })};
    var state=P.warmupState(live);
    meg.hidden=!state;if(!state)return;
    var b=meg.querySelector('[data-meg-body]');
    var exos=D.exos.map(function(x,i){return i===S.e?live:x;});
    var m=P.warmup(exos,S.e);
    if(!m){
      b.innerHTML='<p class="meg-note">'+(state.status==='missing'?'Renseigne la charge de travail pour calculer tes séries.':state.status==='below'?'Montée en gamme spécifique non prévue à cette charge (seuil : '+kg(state.threshold)+').':'Les paliers disponibles ne permettent pas trois charges distinctes en dessous de la charge de travail.')+'</p>';
      return;
    }
    b.innerHTML=(m.previous?'<p class="meg-note">Famille déjà travaillée : '+esc(m.previous)+'. À refaire si nécessaire.</p>':'')+
      '<p class="meg-note">Charge de référence : <b>'+kg(m.kg)+'</b> · Palier : '+kg(m.step)+'</p>'+
      m.sets.map(function(x,i){return '<div class="meg-ligne"><span class="meg-num">'+(i+1)+'</span><span>'+esc(x.reps)+' reps <small>· '+x.pct+' %</small></span><b>'+kg(x.kg)+'</b></div>';}).join('');
  }
  function rendreExo(v) {
    var D = S.data, ex = D.exos[S.e]; if (!ex) { S.e = 0; ex = D.exos[0]; }
    if (!ex) return rendreChoix(v);
    var cleFiche = [D.semaine, S.s, ex.e].join('|');
    var memeFiche = v.dataset.logFiche === cleFiche && !!v.querySelector('details[data-sr]');
    var ouvertes = new Set(memeFiche ? Array.from(v.querySelectorAll('details[data-sr][open]'), function (serie) { return serie.dataset.sr; }) : []);
    if (!memeFiche) {
      var premiere = ex.series.findIndex(function (x) { return !fait(x); });
      if (premiere >= 0) ouvertes.add(String(premiere));
    }
    var remarques = memeFiche && !!v.querySelector('#log-remarques[open]');
    // La série ouverte est prioritaire ; sinon la première série non renseignée.
    var crSerie = memeFiche && v.dataset.crSerie !== undefined ? Number(v.dataset.crSerie) : -1;
    const position=retourInitial;retourInitial=null;
    if(position){
      ouvertes=new Set(position.ouvertes);remarques=position.notes===true;
      S.crOpen=position.chrono===true;crSerie=position.serie;
    }
    if (!ex.series[crSerie]) crSerie = ex.series.findIndex(function (x) { return !fait(x); });
    if (crSerie < 0 && ex.series.length) crSerie = ex.series.length - 1;
    v.dataset.logFiche = cleFiche; v.dataset.crSerie = crSerie;
    var h = titreSeanceHtml(D);
    h += '<div id="log-avancement" class="log-avancement"><div><span>Avancement de la séance</span><output aria-live="polite"></output></div><progress aria-label="Séries renseignées" max="1" value="0"></progress><div class="log-exercices" style="margin-top:7px">Exercices<span aria-hidden="true" style="display:flex;flex:1;gap:4px"></span><output aria-label="Exercices terminés" aria-live="polite"></output></div></div>';
    h += echauffementHtml();
    if (enPause()) h += '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>';
    var prochainExo = D.exos[S.e + 1];
    h += '<div class="exo-apercus"><div class="exo-apercu"><span class="exo-apercu-label">Exercice actuel · ' + (S.e+1) + '</span><div class="exo-photo-cadre"><img hidden id="illustration-exercice" alt="Illustration de ' + esc(ex.nom) + '"><span class="exo-photo-absente">Chargement…</span></div><b class="exo-apercu-nom">' + esc(ex.nom) + '</b></div>' +
      (prochainExo ? '<div class="exo-apercu exo-apercu-suivant"><span class="exo-apercu-label">À suivre · ' + (S.e+2) + '</span><div class="exo-photo-cadre"><img hidden id="illustration-suivante" alt="Illustration de ' + esc(prochainExo.nom) + '"><span class="exo-photo-absente">Chargement…</span></div><b class="exo-apercu-nom">' + esc(prochainExo.nom) + '</b></div>' : '<div class="exo-apercu exo-apercu-fin"><span class="exo-apercu-label">Dernier exercice</span><span class="notes">Fin de la séance après cet exercice.</span></div>') + '</div>';
    h += '<div class="nav log-nav-compact"><button class="s" id="exo-avant"'+(S.e===0?' disabled':'')+'>← Précédent</button><button class="s" id="exo-apres"'+(S.e===D.exos.length-1?' disabled':'')+'>Suivant →</button></div>';
    var yid = ytId(ex.video);
    if (ex.video) {
      h += '<details id="vid"' + (S.vid === ex.e ? ' open' : '') + '><summary>▶ Vidéo d’exécution</summary><div id="vid-b">' +
        (S.vid === ex.e ? videoHtml(ex.video, yid) : '') + '</div></details>';
    }
    h += '<details class="exo-nt card" id="exo-det"' + (window.__nkRegl ? ' open' : '') + '><summary>Mes réglages personnels<span class="exo-chv" aria-hidden="true">▾</span></summary>' +
      (window.NK_REGLAGES ? window.NK_REGLAGES.html(ex,esc) : '') + '</details>';
    h += '<button type="button" class="s log-consignes-bouton" id="exo-consignes" aria-haspopup="dialog">Consignes d’exécution <span aria-hidden="true">›</span></button>';
    h += '<div id="corr-ex"></div>';
    if(!enPause()) {
      var megOpen=memeFiche&&!!v.querySelector('#nk-meg[open]');
      h+='<details class="card" id="nk-meg"'+(megOpen?' open':'')+' hidden><summary>🔥 Montée en gamme</summary><div data-meg-body aria-live="polite"></div></details>';
    }
    var typeCharge=typeDisques(ex);
    if(typeCharge) h+='<details class="card" id="charge-disques"'+(memeFiche&&v.querySelector('#charge-disques[open]')?' open':'')+'><summary>⚖️ Calculateur de chargement</summary><div class="charge-grille"><label class="charge-champ"><span>Charge totale (kg)</span><input id="charge-totale" inputmode="decimal" type="text" autocomplete="off" value="'+esc(ex.series[crSerie]?.kg??'')+'"></label><label class="charge-champ"><span>Type de chargement</span><select id="charge-type"><option value="machine"'+(typeCharge==='machine'?' selected':'')+'>Machine · 2 côtés</option><option value="barre"'+(typeCharge==='barre'?' selected':'')+'>Barre libre · 20 kg</option></select></label></div><div class="lib" id="charge-resultat" role="status"></div></details>';


    h += '<details class="card" id="cr-menu" style="padding:10px 12px"' + (S.crOpen ? ' open' : '') + '><summary class="cr-resume">⏱ Chrono de repos <span id="cr-prevu-label" class="cr-prevu-label">' + esc(labelRepos(ex.series[crSerie])) + '</span></summary><div id="cr-choix" class="cr-choix">' + htmlRepos(ex.series[crSerie]) + '</div></details>';
    ex.series.forEach(function (x, n) {
      h += '<details class="card sr" data-sr="' + n + '"' + (ouvertes.has(String(n)) ? ' open' : '') + '><summary style="font-weight:700;cursor:pointer;min-height:24px">Série ' + x.n + (fait(x) ? ' ✓ · ' + x.reps + ' × ' + texteCharge(ex.nom,x.kg) : '') + '</summary><div class="serie' + (fait(x) ? ' ok' : '') + '"><div class="n">' + x.n + '</div>' +
        '<label class="f"><span>Reps</span><input inputmode="numeric" type="text" enterkeyhint="next" autocomplete="off" pattern="[0-9]*" data-n="' + n + '" data-c="reps" value="' + (x.reps == null ? '' : x.reps) + '"></label>' +
        champCharge(ex,x,n) +
        '<div class="info">Objectif <b>' + esc((estElastique(ex.nom)?window.NK_TRAINING_PROGRESSION.elastique.cible(ex.nom,x.cible):x.cible) || '—') + '</b> · <b class="rir">' + esc(x.rir || '') + '</b> · repos ' + esc(x.repos || '—') + (enPause() && x.indic ? '<br>' + esc(x.indic) : '') + '<div class="lib" data-hs="' + n + '" style="margin-top:5px"></div><div class="lib" data-prog="' + n + '" style="font-weight:700;color:var(--txt);margin-top:5px" hidden></div></div></div>' +
        '<button class="p" style="width:100%" data-ok="' + n + '">' + (fait(x) ? 'Relancer le repos' : 'Série terminée') + '</button><button class="s" style="width:100%;margin-top:8px" data-film="' + n + '">🎥 Envoyer une vidéo à mon coach</button>'+(enPause()?'':'<button type="button" class="log-annuler-serie" data-annuler-sr="'+n+'"'+(fait(x)?'':' hidden')+'>Annuler cette série</button>')+'</details>';
    });
    h += noteElastique(ex);
    h += '<div id="log-sync" class="nk-etat-saisie" role="status" hidden><span></span><button class="s" type="button" hidden>Réessayer</button></div>';
    h += '<details class="card sr" id="log-remarques"' + (remarques ? ' open' : '') + '><summary>Remarques pour ton coach</summary>' +
      '<label class="f"><textarea id="rem" aria-label="Remarques pour ton coach" placeholder="Ex. gêne, ressenti, question à ton coach…">' +
      esc(ex.remarque) + '</textarea></label></details>';
    h += '<div id="log-exercice-fini" class="log-exercice-fini" role="status"'+(ex.series.every(fait)?'':' hidden')+'>✓ Exercice terminé</div>';
    h += '<div class="nav"><button class="s" id="prec"' + (S.e === 0 ? ' disabled' : '') + '>← Précédent</button><button class="p" id="suiv">' + (S.e >= D.exos.length - 1 ? 'Terminer ma séance' : 'Suivant →') + '</button></div>';
    if(!enPause() && S.e < D.exos.length - 1) h += '<button class="s log-fin-partielle" id="log-fin-partielle" type="button">✓ Terminer ma séance</button>';
    v.innerHTML = h;
    if(window.NK_REGLAGES){window.NK_REGLAGES.connecter(v.querySelector('#nk-reglages'),ex,esc,function(r){for(var k of ['nk_elast','nk_elast_kg'])if(ex.reglages?.champs?.[k]!=null)r.champs[k]=ex.reglages.champs[k];rgSauver(ex,r);});if(rgFile()[rgNom(ex.nom)])rgStat(rgNom(ex.nom),'En attente d’envoi',true);}
    var boutonConsignes=v.querySelector('#exo-consignes');
    boutonConsignes.onclick=function(){
      window.NK_REGLAGES.ouvrirConsignes(ex,esc,musHtml(ex),boutonConsignes,
        LS.g((window.NK_PRIVATE?.key('nk_zoom_consigne')||'nk_zoom_consigne'),18),function(n){LS.s((window.NK_PRIVATE?.key('nk_zoom_consigne')||'nk_zoom_consigne'),n);});
    };
    var finPartielle=v.querySelector('#log-fin-partielle');
    if(finPartielle)finPartielle.onclick=function(){terminerDepuisBouton(D);};

    etatLogbook(); majAvancementSeance(v,D);
    function aller(i){if(!D.exos[i])return;S.e=i;LS.s('nk_e:'+TOKEN,S.e);S.vid=-1;rendre();scrollTo(0,0);}
    v.querySelector('#exo-avant').onclick=function(){aller(S.e-1);};
    v.querySelector('#exo-apres').onclick=function(){aller(S.e+1);};
    remplirHisto(v, ex);
    actualiserProgression(v,D,ex);
    var ct=v.querySelector('#charge-totale'),cmode=v.querySelector('#charge-type'),cres=v.querySelector('#charge-resultat');
    function chargeAffiche(){if(!ct)return;var r=repartitionDisques(ct.value,cmode.value);cres.textContent=r?(r.cote.toLocaleString('fr-FR',{maximumFractionDigits:6})+' kg à gauche · '+r.cote.toLocaleString('fr-FR',{maximumFractionDigits:6})+' kg à droite')+(r.barre?' (+ barre de 20 kg)':''):'Indique une charge compatible avec le matériel.';}
    if(ct){ct.oninput=cmode.onchange=chargeAffiche;chargeAffiche();}
    connecterEchauffement(v);
    var crChoix = v.querySelector('#cr-choix');
    function ciblerRepos(n) {
      if (!ex.series[n]) return;
      crSerie = n; v.dataset.crSerie = n;
      v.querySelector('#cr-prevu-label').textContent = labelRepos(ex.series[n]);
      crChoix.innerHTML = htmlRepos(ex.series[n]);
      if(ct){ct.value=ex.series[n].kg??'';chargeAffiche();}
    }
    crChoix.onclick = function (ev) {
      var b = ev.target.closest('[data-cr]'); if (!b) return;
      var x = ex.series[crSerie];
      chrono(b.hasAttribute('data-cr-prevu') && x ? x.repos : b.dataset.cr + 's', x ? x.repos : '');
    };
    v.querySelectorAll('details[data-sr]').forEach(function (d) {
      d.querySelector('summary').addEventListener('click', function () { if (!d.open) ciblerRepos(+d.dataset.sr); });
      d.addEventListener('focusin', function (ev) { if (ev.target.tagName === 'INPUT' && crSerie !== +d.dataset.sr) ciblerRepos(+d.dataset.sr); });
    });
    afficherIllustration(v.querySelector('#illustration-exercice'), D, S.s, ex);
    if (prochainExo) afficherIllustration(v.querySelector('#illustration-suivante'), D, S.s, prochainExo);
    prechargerVideo(prochainExo);
    prechargerIllustration('logbook',D,S.s,D.exos[S.e+2],600);
    afficherCorrection(v, ex);
    var cm = $('#cr-menu');
    if (cm) cm.addEventListener('toggle', function () { S.crOpen = cm.open; });
    var vd = $('#vid');
    if (vd) vd.addEventListener('toggle', function () {
      S.vid = vd.open ? ex.e : -1;
      if (vd.open && !$('#vid-b').firstChild) $('#vid-b').innerHTML = videoHtml(ex.video, yid);
    });
    if (enPause()) v.querySelectorAll('input,textarea,[data-ok]').forEach(function (x) { x.disabled = true; });
    function majSerie(n,forcerBouton) {
      var x=ex.series[n], dt=v.querySelector('details[data-sr="'+n+'"]');
      if(!dt)return;
      dt.querySelector('.serie').classList.toggle('ok',fait(x));
      dt.querySelector('summary').textContent='Série '+x.n+(fait(x)?' ✓ · '+x.reps+' × '+texteCharge(ex.nom,x.kg):'');
      var b=dt.querySelector('[data-ok]'),a=dt.querySelector('[data-annuler-sr]');
      if(b&&(forcerBouton||!fait(x)))b.textContent=fait(x)?'Relancer le repos':'Série terminée';
      if(a)a.hidden=!fait(x);
      majAvancementSeance(v,D);
      v.querySelector('#log-exercice-fini').hidden=!ex.series.every(fait);
    }
    function lireChamp(inp,signaler) {
      var val=valeurSerie(inp.value,inp.dataset.c);
      inp.setAttribute('aria-invalid',val===undefined?'true':'false');
      if(val===undefined&&signaler)toast(inp.dataset.c==='reps'?'Saisis un nombre entier de répétitions (0–200).':'Saisis une charge positive ou nulle.');
      return val;
    }
    v.querySelectorAll('input[data-n][data-c],select[data-n][data-c]').forEach(function (inp) {
      inp.oninput = function(){if(inp.dataset.c==='kg'){inp.dataset.nkChargeModifiee='1';delete inp.dataset.nkChargeProposee;chargeIgnoree.add(cleCharge(D,ex,+inp.dataset.n));}lireChamp(inp,false);remplirHisto(v,ex);actualiserProgression(v,D,ex);if(ct&&inp.dataset.c==='kg'&&crSerie===+inp.dataset.n){ct.value=inp.value.replace(',','.');chargeAffiche();}};
      inp.onchange = function () {
        var n=+inp.dataset.n,c=inp.dataset.c,val=lireChamp(inp,true);
        if(val===undefined)return;
        if(ex.series[n][c]!==val){var avant=ex.series[n][c]??'';ex.series[n][c]=val;sauver([{e:ex.e,n:n,c:c,v:val===null?'':val,avant:avant}]);}
        majSerie(n,false);remplirHisto(v,ex);actualiserProgression(v,D,ex);
        if(ct&&c==='kg'&&crSerie===n){ct.value=inp.value.replace(',','.');chargeAffiche();}
      };
      inp.onkeydown=function(ev){
        if(ev.key!=='Enter')return;
        ev.preventDefault();if(lireChamp(inp,true)===undefined)return;
        if(inp.dataset.c==='reps'){var k=v.querySelector('[data-n="'+inp.dataset.n+'"][data-c="kg"]');k?.focus();}
        else inp.blur();
      };
    });
    v.querySelectorAll('[data-annuler-sr]').forEach(function(b){
      b.onclick=function(){
        var n=+b.dataset.annulerSr;
        if(enPause()||!fait(ex.series[n])||!confirm('Annuler cette série ? Les répétitions seront effacées, la charge restera renseignée.'))return;
        var avant=ex.series[n].reps??'';var cells=annulationSerie(ex,n);if(!cells)return;cells[0].avant=avant;
        var r=v.querySelector('[data-n="'+n+'"][data-c="reps"]');r.value='';r.setAttribute('aria-invalid','false');
        sauver(cells);
        if(CR.serie===cleFiche+'|'+n)$('#cr-stop').click();
        majSerie(n,true);remplirHisto(v,ex);actualiserProgression(v,D,ex);
        window.NK_CIBLER_SAISIE?.(r);
        toast('Série annulée. Charge conservée.');
      };
    });
    v.querySelectorAll('[data-ok]').forEach(function (b) {
      b.onclick = function () {
        var debut = performance.now(), n = +b.dataset.ok, x = ex.series[n], relance = b.textContent === 'Relancer le repos';
        var ri=v.querySelector('[data-n="'+n+'"][data-c="reps"]'),ki=v.querySelector('[data-n="'+n+'"][data-c="kg"]');
        var r=lireChamp(ri,true),k=lireChamp(ki,true);
        if(r===undefined||k===undefined)return;
        if(r===null){toast('Renseigne les répétitions.');return;}
        var avantR=x.reps??'',avantK=x.kg??'';delete ki.dataset.nkChargeProposee;x.reps=r;x.kg=k;marquerTemps();
        sauver([{ e: ex.e, n: n, c: 'reps', v: r, avant:avantR }, { e: ex.e, n: n, c: 'kg', v: k===null?'':k, avant:avantK }]);
        // Repos prescrit entre séries/exercices, jamais automatiquement après la dernière série.
        if(reposAuto(D,S.e,n,relance)){
          chrono(x.repos, x.repos, true);
          if(parseRepos(x.repos))CR.serie=cleFiche+'|'+n;
        }else if(!$('#chrono').hidden)$('#cr-stop').click();
        ciblerRepos(n);actualiserProgression(v,D,ex);
        // Mise à jour sur place (sans recharger l'écran, pour ne pas relancer la vidéo)
        majSerie(n,true);
        window.NK_MESURE('logbook-serie-interface', debut);
        var dt = b.parentNode, sm = dt.querySelector('summary');
        if (sm) sm.textContent = 'Série ' + x.n + ' ✓ · ' + x.reps + ' × ' + texteCharge(ex.nom,x.kg);
        dt.open = false;
        if (relance) return; // Réouvrir un repos ne change pas la série ou l’exercice affiché.
        var prochaine=prochaineSerie(ex.series,n);
        if(prochaine>=0){
          var nx=v.querySelector('details.sr[data-sr="'+prochaine+'"]');
          if(nx){nx.open=true;ciblerRepos(prochaine);window.NK_CIBLER_SAISIE?.(nx.querySelector('[data-c="reps"]'));}
        }
        // La dernière série reste sur cet exercice : remarques et navigation explicite.
        if (prochaine < 0 && ex.series.every(fait)) toast('Exercice terminé.');
      };
    });
    v.querySelectorAll('[data-elastiques]').forEach(function(b){b.onclick=function(){classerElastiques(true);};});
    proposerElastiques();
    v.querySelectorAll('[data-film]').forEach(function (b) {
      b.onclick = function () {
        var n = +b.dataset.film, x = ex.series[n];
        if (!window.envoyerVideo) { toast('Envoi vidéo indisponible. Recharge l’application.'); return; }
        var sc = S.etat.seances.filter(function (q) { return +q.i === S.s; })[0] || {};
        window.envoyerVideo({
          api: api,
          info: function () { return { exo: ex.nom, seance: sc.titre || D.titre || 'Séance ' + (S.s + 1), serie: x.n, kg: x.kg == null ? '' : x.kg, reps: x.reps == null ? '' : x.reps, cible: x.cible || '', rir: x.rir || '', remarque: ex.remarque || '' }; },
          maj: function (kg, reps) {
            var ch = [];
            if (reps !== '' && reps != null && parseFloat(reps) !== x.reps) { var av=x.reps??'';x.reps = parseFloat(reps); ch.push({ e: ex.e, n: n, c: 'reps', v: x.reps, avant:av }); var i1 = v.querySelector('[data-n="' + n + '"][data-c="reps"]'); if (i1) i1.value = x.reps; }
            if (kg !== '' && kg != null && parseFloat(kg) !== x.kg) { var av=x.kg??'';x.kg = parseFloat(kg); ch.push({ e: ex.e, n: n, c: 'kg', v: x.kg, avant:av }); var i2 = v.querySelector('[data-n="' + n + '"][data-c="kg"]'); if (i2) i2.value = x.kg; }
            if (ch.length) { sauver(ch); majSerie(n,true); remplirHisto(v,ex); actualiserProgression(v,D,ex); }
          },
          fin: function () { toast('Vidéo envoyée à ton coach.'); }
        });
      };
    });
    $('#rem').onchange = function () { var av=ex.remarque??'';ex.remarque = this.value; sauver([{ e: ex.e, c: 'rem', v: this.value, avant:av }]); };
    if(!enPause()&&!D.cloturePartielle){
      v.querySelectorAll('input[data-n][data-c],select[data-n][data-c]').forEach(function(inp){var n=+inp.dataset.n,c=inp.dataset.c;window.NK_DRAFT?.field(inp,'logbook',idBrouillonLog(S.s,ex,n,c),endroitLog(ex,n,c));});
      window.NK_DRAFT?.field($('#rem'),'logbook',idBrouillonLog(S.s,ex,null,'rem'),endroitLog(ex,null,'rem'));
      if(position)window.scrollTo({top:position.y,behavior:'instant'});
      memoriserPosition();
    }
    $('#prec').onclick = function () { aller(S.e-1); };
    $('#suiv').onclick = function () {
      if (S.e >= D.exos.length - 1) { terminerDepuisBouton(D); } else { aller(S.e+1); }
    };
  }

  /* ---------- Récap de séance partageable ---------- */
  // Heure de la première et de la dernière série validées : sert à calculer la durée de la séance.
  function marquerTemps() {
    var k = (S.data && S.data.semaine) + '|' + S.s, t = LS.g('nk_tm:'+TOKEN, null), n = Date.now();
    if (!t || t.k !== k || n - t.t1 > 4 * 3600000) t = { k: k, t0: n };
    t.t1 = n; LS.s('nk_tm:'+TOKEN, t);
  }
  function donneesRecap(D, H, ensemble, acc) {
    D=D||S.data; var seances=(S.etat&&S.etat.seances)||[], idx=seances.findIndex(x=>+x.i===S.s), exos=[];
    // Les comparaisons exigent exactement les mêmes séries et une identité non ambiguë.
    var noms=Object.values(ensemble||{0:D}).flatMap(x=>(x?.exos||[]).map(e=>String(e.nom).trim().normalize('NFC').toLowerCase()));
    D.exos.forEach(function(ex){
      var fs=ex.series.filter(fait).map(x=>({reps:nombreHisto(x.reps,'reps'),kg:nombreHisto(x.kg,'kg')})).filter(x=>x.reps!==null);
      if(!fs.length)return;
      var nom=String(ex.nom).trim().normalize('NFC').toLowerCase(), prev=null;
      var l=(H?.lignes||[]).filter(x=>String(x.nom).trim().normalize('NFC').toLowerCase()===nom&&numSem(x.sem)===numSem(D.semaine)-1&&Array.isArray(x.v));
      if(noms.filter(x=>x===nom).length===1&&!/assist[ée]|d[ée]lest|élastique/i.test(nom)&&l.length===1&&fs.length===ex.series.length&&!l[0].v.slice(fs.length*2).some(x=>String(x??'').trim()!=='')&&fs.every((x,n)=>x.reps>0&&x.kg>0&&nombreHisto(l[0].v[2*n],'reps')>0&&nombreHisto(l[0].v[2*n+1],'kg')>0)){
        prev=fs.reduce((t,x,n)=>t+nombreHisto(l[0].v[2*n],'reps')*nombreHisto(l[0].v[2*n+1],'kg'),0);
      }
      exos.push({nom:ex.nom,series:fs,prev});
    });
    var d=null, M=['JANV.','FÉVR.','MARS','AVR.','MAI','JUIN','JUIL.','AOÛT','SEPT.','OCT.','NOV.','DÉC.'];
    var tm=LS.g('nk_tm:'+TOKEN,null), dur=null;
    if(tm&&tm.k===(D.semaine+'|'+S.s)&&Number.isFinite(tm.t1)){d=new Date(tm.t1);if(tm.t1-tm.t0>=60000)dur=Math.round((tm.t1-tm.t0)/60000);}
    return {titre:D.titre||'Ma séance',num:idx>=0?idx+1:0,total:seances.length,dateTxt:d?d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear():'SEMAINE '+D.semaine,duree:dur,exos,accomplissements:acc||[],partielle:!!D.cloturePartielle};
  }
  function moyennePoidsStory(d,sem){
    if(!sem||!d?.ok||numSem(d.sem)!==sem||!Array.isArray(d.champs)||!Array.isArray(d.v))return null;
    const i=d.champs.findIndex(ch=>ch.c==='I');
    if(i<0)return null;
    const poids=d.v.slice(0,7).map(row=>nombreHisto(row?.[i],'kg')).filter(v=>v>0);
    return poids.length?poids.reduce((sum,v)=>sum+v,0)/poids.length:null;
  }
  function ouvrirPartageSeance(){
    if(!window.recapSeance){toast('Recharge l’application.');return;}
    var compte=TOKEN, D=S.data, revision=S.accRevision||0, H=S.histoVerifie===compte&&!S.histoErreur?S.histo:null;
    var confirme=S.accueilVerifie&&!S.pending.length&&!enCours&&navigator.onLine!==false;
    var a=confirme&&window.NK_ACCOMPLISSEMENTS?window.NK_ACCOMPLISSEMENTS.detecter(D,S.s,H,S.cache?.donnees):[];
    const recap=donneesRecap(D,confirme?H:null,S.cache?.donnees,a);
    recap.semaine=numSem(D.semaine);
    const valide=()=>TOKEN===compte&&(S.accRevision||0)===revision;
    recap.lirePoids=async()=>{
      if(!valide()||!window.NK_ACCESS_READY?.()||window.NK_TRACKING_PENDING?.())return null;
      const d=await lireSuivi('tracking');
      return valide()&&!window.NK_TRACKING_PENDING?.()?moyennePoidsStory(d,recap.semaine):null;
    };
    window.recapSeance.ouvrir(recap,valide);
  }

  /* Lot 7 : réception différée après synchronisation, jamais sur une saisie non confirmée. */
  function cleAccomplissements(){return 'nk_acc_intentions:'+TOKEN;}
  async function reporterMuscu(D,idx){
    if(!D?.exos?.length||!D.exos.every(e=>e.series?.length&&e.series.every(x=>Number(x.reps)>0)))return;
    const compte=TOKEN,sem=D.semaine,dateFin=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'});
    const j=new Date(dateFin+'T12:00:00Z').getUTCDay(),cle='nk_muscu_fin:'+compte;
    const ident=sem+'|'+idx;
    if(LS.g(cle,{})[ident])return;
    try{
      for(let i=0;i<90&&(S.pending.length||enCours);i++)await new Promise(r=>setTimeout(r,500));
      if(TOKEN!==compte||S.cache?.semaine!==sem)return;
      if(S.pending.length||enCours||navigator.onLine===false)throw Error();
      const ret=await api({a:'tracking_ecrire',sem,j,c:'AF_FIN',sessionFin:idx,dateFin,v:D.titre},45000);
      if(TOKEN!==compte)return;
      if(!ret.ok)throw Error();
      const etat=LS.g(cle,{});etat[ident]=dateFin;LS.s(cle,etat);
    }catch(e){
      if(TOKEN===compte)toast(e?.err==='CONFLIT'?'Tracking déjà renseigné. Ta saisie est conservée.':'Séance non reportée automatiquement. Vérifie ton Tracking.');
    }
  }
  var finVue=null, attenteFin;
  function dejaVue(id){return finVue?.compte===TOKEN&&finVue.id===id;}
  function rejouerFin(id,detailsSeuls=false){
    if(!TOKEN||S.tab!=='seance'||S.data?.semaine+'|'+S.s!==id||document.hidden)return false;
    if(document.querySelector('#nk-acc-scene[open]'))return true;
    if(!window.NK4?.replay(id,detailsSeuls)){
      var compte=TOKEN, D=S.data, idx=S.s, ensemble=S.cache?.donnees;
      var H=S.histoVerifie===compte&&!S.histoErreur?S.histo:null;
      var total=window.NK_ACCOMPLISSEMENTS?.detecter(D,idx,H,ensemble)||[];
      if(!window.NK4?.preview?.({
        detailsSeuls,semaine:D.semaine,seance:idx,slots:(S.etat?.seances||S.cache?.seances||[]).map(x=>x.i),
        total,story:donneesRecap(D,H,ensemble,total),echauffement:echauffementValide(compte,D.semaine,idx),
        storyValide:()=>TOKEN===compte&&S.tab==='seance'&&S.data?.semaine+'|'+S.s===id
      }))return false;
    }
    finVue={compte:TOKEN,id};
    return true;
  }
  function planifierAccomplissements(D,idx){
    if(!TOKEN||!D?.semaine)return;
    reporterMuscu(D,idx);
    var file=LS.g(cleAccomplissements(),{}), id=D.semaine+'|'+idx;
    if(!D.cloturePartielle){
      var compte=TOKEN;
      clearTimeout(attenteFin);
      // Laisser la priorité aux médailles confirmées, même sur une connexion lente.
      attenteFin=setTimeout(function(){
        if(TOKEN===compte&&!dejaVue(id)&&document.querySelector('#log-rejouer'))rejouerFin(id);
      },1400);
    }
    file[id]={sem:D.semaine,s:idx};LS.s(cleAccomplissements(),file);
    traiterAccomplissements();
  }
  function majAccomplissements(confirmes){
    var el=$('#log-accomplissements'), A=window.NK_ACCOMPLISSEMENTS;
    if(!el||!A||!S.data)return;
    if(!S.data.cloturePartielle&&!finExplicite(S.data,S.s)){el.hidden=true;return;}
    var attente=LS.g(cleAccomplissements(),{})[S.data.semaine+'|'+S.s];
    var a= confirmes||(!attente&&S.accueilVerifie&&!S.pending.length&&!enCours?A.detecter(S.data,S.s,S.histoVerifie===TOKEN&&!S.histoErreur?S.histo:null,S.cache?.donnees):[]);
    el.hidden=!a.length;
    function fr(n){return Number(n).toLocaleString('fr-FR',{maximumFractionDigits:2});}
    function perf(x){return fr(x.reps)+' × '+fr(x.kg)+' kg';}
    el.innerHTML=a.length?'<h2>Accomplissements</h2>'+a.map(function(x){
      var d=x.details, texte=x.exercice?esc(x.exercice)+' · '+esc(perf(d.avant)+' → '+perf(d.actuel)):x.type==='volume'?esc('+'+fr(d.pct)+' % · '+fr(d.avant)+' → '+fr(d.actuel)+' kg'):esc(d.series+' / '+d.total+' séries renseignées');
      return '<div class="acc-ligne"><b>'+ (x.type==='record'?'🏆 ':'✓ ')+esc(x.titre)+'</b><small>'+texte+'</small></div>';
    }).join(''):'';
  }
  // Uniquement depuis la réponse serveur, avant application des brouillons.
  async function reparerJournal(c,compte,lecture,rev){
    const A=window.NK_ACCOMPLISSEMENTS, moteur=window.NK4;
    const actif=()=>A&&moteur&&TOKEN===compte&&window.NK_ACCESS_READY()&&moteur.owner()===compte&&lecture===S.lectureTout&&
      rev===(S.accRevision||0)&&!S.pending.length&&!enCours&&!S.accEnCours&&S.etat?.semaine===c.semaine;
    if(!actif())return;
    let h={lignes:[]};
    for(const {i} of c.seances){
      const id=c.semaine+'|'+i,d=c.donnees[i];
      if(!actif())return;
      if(d?.semaine!==c.semaine||(!d.cloturePartielle&&!finExplicite(d,i))||moteur.recorded(id)||!A.detecter(d,i,h,c.donnees).length)continue;
      if(numSem(c.semaine)>1&&!h.verifie)h={...await chargerHisto(),verifie:true};
      if(!actif()||!Array.isArray(h.lignes)||moteur.recorded(id))return;
      const total=A.detecter(d,i,h,c.donnees);
      const detail={recovery:true,semaine:c.semaine,seance:i,total,story:donneesRecap(d,h,c.donnees,total),
        echauffement:echauffementValide(compte,c.semaine,i),storyValide:()=>false};
      if(moteur.finish(detail)){
        A.nouveaux(localStorage,compte,total);
        const file=LS.g(cleAccomplissements(),{});delete file[id];LS.s(cleAccomplissements(),file);window.NK_SYNC_REFRESH?.();
      }
    }
  }
  async function traiterAccomplissements(){
    var A=window.NK_ACCOMPLISSEMENTS;
    if(!A||!window.NK_ACCESS_READY()||S.accEnCours||S.pending.length||enCours||navigator.onLine===false)return;
    var compte=TOKEN,cle=cleAccomplissements(),file=LS.g(cle,{}),id=Object.keys(file).find(k=>file[k]?.sem===S.etat?.semaine),p=file[id];
    if(!p)return;
    var revision=S.accRevision||0;
    S.accEnCours=true;
    try{
      const premiere=numSem(p.sem)===1;
      var j=await Promise.all([api({a:'tout'},35000),premiere?{lignes:[]}:chargerHisto()]);
      if(TOKEN!==compte||!window.NK_ACCESS_READY()||S.pending.length||enCours||(S.accRevision||0)!==revision)return;
      if(j[0].semaine!==p.sem||!j[0].donnees?.[p.s]||!Array.isArray(j[1]?.lignes))return;
      var d=j[0].donnees[p.s], a=A.detecter(d,p.s,j[1],j[0].donnees);
      if(!a.length){file=LS.g(cle,{});delete file[id];LS.s(cle,file);return;} // séance modifiée ou rouverte
      const ident=String(p.sem)+'|'+p.s;
      if(d.exos.some(x=>String(x.remarque||'').trim()))window.NK4?.action('note',{seance:ident,texte:'ok'});
      for(const ex of d.exos)if(Object.entries(ex.reglages?.champs||{}).filter(x=>!x[0].startsWith('nk_elast')).map(x=>x[1]).some(x=>String(x??'').trim()))window.NK4?.action('reutilisation',{exercice:rgNom(ex.nom),seance:ident});
      var n=A.nouveaux(localStorage,compte,a);
      const visible=()=>TOKEN===compte&&window.NK_ACCESS_READY()&&(S.accRevision||0)===revision&&S.tab==='seance'&&S.s===p.s&&S.data?.semaine===p.sem&&!document.hidden;
      const detail={echauffement:echauffementValide(compte,p.sem,p.s),semaine:p.sem,seance:p.s,items:n,total:a,story:donneesRecap(d,j[1],j[0].donnees,a),storyValide:visible};
      const jouer=n.length&&visible()&&!dejaVue(id);
      if(!window.NK4?.finish(jouer?detail:{...detail,storyValide:()=>false}))return;
      file=LS.g(cle,{});delete file[id];LS.s(cle,file);
      if(visible())majAccomplissements(a);
      if(jouer&&document.querySelector('#nk-acc-scene[open]'))finVue={compte,id};
    }catch(_){/* L'intention reste disponible pour la prochaine synchronisation. */}
    finally{S.accEnCours=false;if(TOKEN===compte&&window.NK_ACCESS_READY())window.NK_SYNC_REFRESH?.();if(!S.pending.length&&!enCours&&(TOKEN!==compte||(S.accRevision||0)!==revision||!LS.g(cle,{})[id]))traiterAccomplissements();}
  }

  function rendreSeance(v) {
    var D = S.data, ton = 0, tot = 0, fts = 0, partielle=!!D.cloturePartielle;
    var complet=D.exos.length>0&&D.exos.some(e=>e.series.length)&&D.exos.every(e=>e.series.every(fait));
    if(complet&&finExplicite(D,S.s)){
      v.innerHTML='<section class="log-fin29g"><h1>SÉANCE TERMINÉE<br>BRAVO !</h1><p class="lib">'+esc(D.titre||'Ma séance')+'</p><button class="p" id="rcp" type="button">Partager ma séance</button><button class="s" id="log-details" type="button" aria-haspopup="dialog">Voir le détail des accomplissements</button><button class="s" id="log-rejouer" type="button">Rejouer la fin de séance</button><button class="s" id="log-fin-retour" type="button">Retour au Logbook</button></section>';
      v.querySelector('#rcp').onclick=ouvrirPartageSeance;
      v.querySelector('#log-details').onclick=function(){
        if(!rejouerFin(S.data.semaine+'|'+S.s,true))toast('Impossible d’ouvrir les accomplissements. Réessaie.');
      };
      v.querySelector('#log-rejouer').onclick=function(){
        if(!rejouerFin(S.data.semaine+'|'+S.s))toast('Impossible d’ouvrir le récapitulatif. Réessaie.');
      };
      v.querySelector('#log-fin-retour').onclick=retourChoix;
      traiterAccomplissements();return;
    }
    var h = titreSeanceHtml(D) + (partielle?'<div class="card lib">✓ Séance clôturée partiellement</div>':'');
    D.exos.forEach(function (ex, i) {
      var f = ex.series.filter(fait).length; tot += ex.series.length; fts += f;
      if(!estElastique(ex.nom))ex.series.forEach(function (x) { if (fait(x) && x.kg != null) ton += x.reps * x.kg; });
      h += '<div class="card row" data-i="' + i + '" style="cursor:pointer"><div class="grow"><b>' + (i + 1) + '. ' + esc(ex.nom) + '</b><div class="lib">' + f + '/' + ex.series.length + ' séries' + (f<ex.series.length?' · '+(ex.series.length-f)+(partielle?' non réalisées':' à renseigner'):'') + '</div></div><span class="tag">' + (f === ex.series.length ? 'Fait' : partielle?'Non réalisées':'Ouvrir') + '</span></div>';
    });

    h += (complet && !enPause() && !partielle ? '<button class="p" id="log-confirmer-fin" type="button">Terminer ma séance</button>' : '') + '<div class="card"><h2>Bilan de la séance</h2><div><b>' + fts + '</b> / ' + tot + ' séries · tonnage <b>' + Math.round(ton).toLocaleString('fr-FR') + ' kg</b></div><div id="log-tonnage-prev" class="lib"></div></div><div id="log-accomplissements" class="card" hidden></div>';
    if(!enPause() && fts<tot && !partielle)h += '<button class="p" id="log-continuer" type="button" style="width:100%;margin-bottom:8px">Continuer ma séance</button>';
    if(!enPause() && fts<tot)h += partielle?'<button class="p" id="log-reprendre-partielle" type="button">Reprendre ma séance</button>':fts?'<button class="s log-fin-partielle" id="log-cloturer-partielle" type="button">Clôturer cette séance</button>':'';
    h += (fts ? '<button class="p" id="rcp" style="width:100%;margin-bottom:8px">📤 Partager ma séance</button>' : '') + '<button class="s" id="rl" style="width:100%">Actualiser</button>';
    v.innerHTML = h;
    if(!partielle)v.querySelectorAll('[data-i]').forEach(function (c) { c.onclick = function () { S.e = +c.dataset.i; LS.s('nk_e:'+TOKEN, S.e); S.tab = 'logbook'; rendre(); scrollTo(0, 0); }; });
    const confirmer=v.querySelector('#log-confirmer-fin');
    if(confirmer)confirmer.onclick=()=>terminerDepuisBouton(D);
    var cloturer=v.querySelector('#log-cloturer-partielle'), reprendre=v.querySelector('#log-reprendre-partielle');
    var continuer=v.querySelector('#log-continuer');if(continuer)continuer.onclick=function(){choisirSeance(S.s,Math.max(0,D.exos.findIndex(e=>e.series.some(x=>!fait(x)))));scrollTo(0,0);};
    if(cloturer)cloturer.onclick=function(){if(confirm('Clôturer la séance ? '+(tot-fts)+' série(s) seront indiquées comme non réalisées. Tes performances restent enregistrées.')) changerCloture(D,true,cloturer);};
    if(reprendre)reprendre.onclick=function(){changerCloture(D,false,reprendre);};
    majTonnage(v); majAccomplissements(); traiterAccomplissements();
    $('#rl').onclick = function () { S.derniereMaj=0; charger(false); };
    var bp = $('#rcp'); if (bp) bp.onclick = ouvrirPartageSeance;
  }

  async function changerCloture(D,fermer,b) {
    if(S.clotureEnCours || enPause())return;
    if(fermer && (S.pending.length || enCours)){vider();toast('Attends l’enregistrement de tes séries avant de clôturer.');return;}
    if(navigator.onLine===false){toast('Connexion nécessaire pour modifier la clôture.');return;}
    var idx=S.s,sem=D.semaine; S.accRevision=(S.accRevision||0)+1; S.clotureEnCours=true; b.disabled=true;
    try{
      var j=await api({a:'seance_cloture',s:idx,sem:sem,fermer:fermer},25000);
      if(j.cloturePartielle!==fermer)throw new Error('État non confirmé');
      // Annule une lecture antérieure qui pourrait écraser la confirmation.
      S.lectureTout=(S.lectureTout||0)+1;S.chargementTout=null;
      if(S.cache?.semaine===sem && S.cache.donnees[idx]){
        var d=S.cache.donnees[idx];d.cloturePartielle=fermer;cacheSauve();
        if(!fermer){appliquerPending(S.cache);cacheSauve();vider();}
        if(S.s===idx && (S.tab==='logbook'||S.tab==='seance')){S.data=d;if(!fermer){S.e=Math.max(0,d.exos.findIndex(function(e){return e.series.some(function(x){return !fait(x);});}));LS.s('nk_e:'+TOKEN,S.e);S.tab='logbook';}else S.tab='seance';rendre();scrollTo(0,0);}
      }
      if(fermer)planifierAccomplissements(D,idx);
      at10Planifier();
      S.derniereMaj=0;toast(fermer?'Séance clôturée. Tes performances sont conservées.':'Séance rouverte.'); 
    }catch(e){toast(e?.err==='SEMAINE'?'La semaine a changé. Actualise ton suivi.':'La clôture n’est pas passée. Actualise puis réessaie.');}
    finally{S.clotureEnCours=false;b.disabled=false;}
  }

  // Comparaison seulement si les séries chargées sont toutes documentées et appariées.
  function comparaisonTonnage(D) {
    var cur=numSem(D.semaine), actuel=0, precedent=0;
    if(cur<2 || !D.exos.length || new Set(D.exos.map(e=>String(e.nom).trim().toLowerCase())).size!==D.exos.length)return null;
    function n(x){return x==null||String(x).trim()===''?NaN:Number(String(x).replace(',','.'));}
    for(var ex of D.exos){
      if(typeof estElastique==="function"&&estElastique(ex.nom))continue; // un réglage d'élastique n'est pas un poids
      var prev=(histoExo(ex)||[]).filter(l=>numSem(l.sem)===cur-1);
      if(prev.length!==1||!ex.series.length)return null;
      var vals=prev[0].v;
      if(vals.slice(ex.series.length*2).some(x=>x!=null&&String(x).trim()!==''))return null;
      for(var i=0;i<ex.series.length;i++){
        var x=ex.series[i], a=n(x.reps), b=n(x.kg), c=n(vals[2*i]), d=n(vals[2*i+1]);
        if(![a,b,c,d].every(k=>Number.isFinite(k)&&k>=0))return null;
        actuel+=a*b;precedent+=c*d;
      }
    }
    return precedent>0?{precedent:precedent,pct:(actuel/precedent-1)*100}:null;
  }
  function majTonnage(v){
    var el=v.querySelector('#log-tonnage-prev');if(!el)return;
    var c=comparaisonTonnage(S.data);
    el.textContent=c?'S−1 (mêmes exercices renseignés) : '+Math.round(c.precedent).toLocaleString('fr-FR')+' kg · écart de volume '+(c.pct>0?'+':'')+Math.round(c.pct).toLocaleString('fr-FR')+' %':numSem(S.data.semaine)<2?'Première semaine · pas de comparaison':'Comparaison S−1 disponible si les séries sont comparables et renseignées.';
  }

  /* ---------- Historique des séries (intégré au logbook) ---------- */
  function chargerHisto() {
    var compte=TOKEN;
    if(!compte)return Promise.reject({err:'ACCES'});
    S.histoErreur=false;
    return lireSuivi('historique').then(function(j){
      if(TOKEN!==compte)return null;
      if(!Array.isArray(j?.lignes))throw {err:'HISTORIQUE'};
      S.histo=j; S.histoVerifie=compte; S.histoErreur=false; LS.s('nk_histo:'+compte,j);return j;
    }).catch(function(e){if(TOKEN===compte)S.histoErreur=true;throw e;});
  }
  function numSem(t) { var m = /(\d+)/.exec(String(t)); return m ? +m[1] : 0; }
  function histoExo(ex) {
    var H = S.histo || (S.histo = LS.g('nk_histo:' + TOKEN, null));
    if (!H || !Array.isArray(H.lignes)) return null;
    var nom = String(ex.nom).trim().toLowerCase(), cur = S.data && S.data.semaine;
    return H.lignes.map(function (l, i) { return { l: l, i: i }; })
      .filter(function (o) { return o.l && Array.isArray(o.l.v) && String(o.l.nom).trim().toLowerCase() === nom && numSem(o.l.sem)>0 && numSem(o.l.sem)<numSem(cur); })
      .sort(function (a, b) { return numSem(a.l.sem) - numSem(b.l.sem) || a.i - b.i; })
      .map(function (o) { return o.l; });
  }
  function nombreHisto(v,champ) {
    if(v==null||!/^\d+(?:[.,]\d+)?$/.test(String(v).trim()))return null;
    var n=Number(String(v).replace(',','.'));
    return Number.isFinite(n)&&(champ!=='reps'||Number.isInteger(n)&&n<=200)?n:null;
  }
  function serieTxt(l,n) {
    var r=nombreHisto(l.v[2*n],'reps'), k=nombreHisto(l.v[2*n+1],'kg');
    return r!==null?r.toLocaleString('fr-FR')+' × '+texteCharge(l.nom,k):'';
  }
  function historiqueAmbigu(ex) {
    var seances=S.cache?.donnees&&numSem(S.cache.semaine)===numSem(S.data?.semaine)?Object.values(S.cache.donnees):[S.data];
    var nom=String(ex.nom).trim().toLowerCase(), n=0;
    seances.forEach(d=>(d?.exos||[]).forEach(e=>{if(String(e.nom).trim().toLowerCase()===nom)n++;}));
    return n>1;
  }
  function cleCharge(D,ex,n){return JSON.stringify([TOKEN,D?.semaine,S.s,ex.e,n]);}
  function proposerCharge(v,ex,n,prev){
    var D=S.data,k=v.querySelector('[data-n="'+n+'"][data-c="kg"]'),r=v.querySelector('[data-n="'+n+'"][data-c="reps"]');
    if(!D||!k||!r||!prev||!S.accueilVerifie||S.histoVerifie!==TOKEN||S.histoErreur||enPause()||D.cloturePartielle)return '';
    var serie=ex.series[n],id=cleCharge(D,ex,n);
    if(k.dataset.nkChargeProposee&&k.value===k.dataset.nkChargeProposee)return (estElastique(ex.nom)?'Réglage':'Charge')+' proposé'+(estElastique(ex.nom)?'':'e')+' depuis S−1 · modifiable avant validation.';
    if(chargeIgnoree.has(id)||k.dataset.nkChargeModifiee||k.value.trim()||r.value.trim()||document.activeElement===k||window.NK_DRAFT?.get('logbook',idBrouillonLog(S.s,ex,n,'kg'))||window.NK_DRAFT?.get('logbook',idBrouillonLog(S.s,ex,n,'reps'))||S.pending.some(p=>p.sem===D.semaine&&p.s===S.s&&p.cells.some(c=>c.e===ex.e&&c.n===n&&(c.c==='kg'||c.c==='reps'))))return '';
    var a=window.NK_TRAINING_PROGRESSION?.nextCharge(ex,serie,prev.v[2*n],prev.v[2*n+1]);
    if(!a)return '';
    k.value=String(a.kg);k.dataset.nkChargeProposee=k.value;
    return (estElastique(ex.nom)?'Réglage':'Charge')+' proposé'+(estElastique(ex.nom)?'':'e')+' depuis S−1 · modifiable avant validation.';
  }
  function remplirHisto(v, ex) {
    var L=histoExo(ex), cur=numSem(S.data&&S.data.semaine);
    var candidates=(L||[]).filter(function(l){return numSem(l.sem)===cur-1;});
    var ambigu=candidates.length>1||historiqueAmbigu(ex), prev=!ambigu&&candidates.length===1?candidates[0]:null;
    v.querySelectorAll('[data-hs]').forEach(function(el){
      var n=+el.dataset.hs,t=prev?serieTxt(prev,n):'',delta=[];
      function ajouter(a,b,unite,champ){
        a=nombreHisto(a,champ);b=nombreHisto(b,champ);
        if(a===null||b===null)return;
        var d=Math.round((a-b)*100)/100;
        delta.push('<span class="log-ecart'+(d>0?' hausse':d<0?' baisse':'')+'">'+esc((d>0?'+':d===0?'=':'')+d.toLocaleString('fr-FR')+' '+unite)+'</span>');
      }
      var propose=proposerCharge(v,ex,n,prev);
      if(t){
        var r=v.querySelector('[data-n="'+n+'"][data-c="reps"]'),k=v.querySelector('[data-n="'+n+'"][data-c="kg"]');
        if(r)ajouter(r.value,prev.v[2*n],'reps','reps');
        if(!estElastique(ex.nom)&&k&&r&&nombreHisto(r.value,'reps')!==null)ajouter(k.value,prev.v[2*n+1],'kg','kg');
      }
      el.innerHTML=t?'S'+esc(numSem(prev.sem))+' : <b>'+esc(t)+'</b>'+(delta.length?'<div class="log-ecarts" aria-label="Écarts par rapport à la semaine précédente">'+delta.join('')+'</div>':''):
        cur<=1?'Première semaine · pas de comparaison':L===null?(S.histoErreur?'Historique indisponible · réouvre Training pour réessayer':'Historique en cours de chargement…'):ambigu?'S'+(cur-1)+' · plusieurs performances, comparaison indisponible':'S'+(cur-1)+' · aucune référence pour cette série';
      if(propose)el.insertAdjacentHTML('beforeend','<div class="lib log-charge-suggestion">'+esc(propose)+'</div>');
    });
    var b=v.querySelector('#hx-b');if(!b)return;
    if(L===null){b.textContent=S.histoErreur?'Historique indisponible':'Chargement…';return;}
    if(!L.length){b.textContent='Aucune semaine clôturée pour cet exercice.';return;}
    b.innerHTML=L.slice().reverse().slice(0,12).map(function(l){
      var sv=[];for(var i=0;i<6;i++){var t=serieTxt(l,i);if(t)sv.push(esc(t));}
      return '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>Semaine '+esc(l.sem)+'</b><div class="lib">'+(sv.join(' · ')||'—')+'</div></div>';
    }).join('');
  }
  function majHisto() {
    var ex = S.data && S.data.exos && S.data.exos[S.e], v = $('#vue');
    if (S.tab === 'logbook' && ex && v && v.querySelector('[data-hs]')) {remplirHisto(v, ex);actualiserProgression(v,S.data,ex);}
    if(S.tab==='seance'&&v){majTonnage(v);majAccomplissements();traiterAccomplissements();}
  }

  /* ---------- Bilan hebdomadaire ---------- */
  var bilanLocal = { cle: '', base: [], dernier: null, occupe: false, erreur: '', conflit: null };

  function texteBilan(v) { return String(v ?? ''); }
  function reponsesBilan(b) { return b.reponses.map(texteBilan); }
  function reponsesConfirmees(envoyees,recues) {
    var normaliser=function(v){return texteBilan(v).replace(/\r\n/g,'\n').trim();};
    return Array.isArray(recues)&&recues.length===envoyees.length&&envoyees.every(function(v,i){var a=normaliser(v),b=normaliser(recues[i]);return a===b||(i===3&&/^\d+$/.test(a)&&/^\d+$/.test(b)&&Number(a)===Number(b));});
  }
  function lireBilanLocal(sem) { return bilanLocal.cle ? LS.g(bilanLocal.cle + ':' + sem, null) : null; }

  function enregistrerBilanLocal() {
    var b = S.bilan;
    if (!b) return;
    if (!bilanLocal.cle) { bilanLocal.stockageImpossible = true; return; }
    var copie = { semaine: b.semaine, questions: b.questions, notes: b.notes, reponses: reponsesBilan(b),
      valide: b.valide, revision: b.revision, base: bilanLocal.base, dernier: bilanLocal.dernier,
      confirmation: bilanLocal.notification };
    var cle = bilanLocal.cle + ':' + b.semaine;
    try {
      localStorage.setItem(cle, JSON.stringify(copie));
      localStorage.setItem(bilanLocal.cle, String(b.semaine));
      bilanLocal.stockageImpossible = false;
    } catch (e) { bilanLocal.stockageImpossible = true; }
  }

  function aSynchroniserBilan() {
    return S.bilan && reponsesBilan(S.bilan).some(function (v, i) { return v !== bilanLocal.base[i]; });
  }

  function integrerBilan(j, brouillon, choixLocal) {
    var base = reponsesBilan(j);
    var compatible = brouillon && brouillon.semaine === j.semaine &&
      JSON.stringify(brouillon.questions) === JSON.stringify(j.questions);
    var conflit = false;
    bilanLocal.notification = j.notification || (brouillon && brouillon.confirmation) || '';
    bilanLocal.dernier = compatible ? brouillon.dernier : null;
    bilanLocal.base = base;
    bilanLocal.conflit = null;
    bilanLocal.erreur = '';
    if (brouillon && !compatible && brouillon.reponses.some(function (v, i) { return v !== brouillon.base[i]; })) {
      bilanLocal.incompatible = brouillon;
    }
    if (compatible) {
      j.reponses = base.map(function (v, i) {
        var local = brouillon.reponses[i], initial = brouillon.base[i];
        if (local === initial) return v;
        if (v !== initial && v !== local && !choixLocal) conflit = true;
        return local;
      });
      if (conflit) {
        bilanLocal.conflit = { serveur: Object.assign({}, j, { reponses: base }), brouillon: brouillon };
        bilanLocal.base = brouillon.base;
      }
    }
    j.horsLigne = false;
    S.bilan = j;
    if (!conflit) enregistrerBilanLocal();
  }

  async function signalerBilan(actualiser) {
    if (!TOKEN || S.bilanEnCours || bilanLocal.occupe || (S.bilan && !actualiser)) return;
    S.bilanEnCours = true;
    S.bilanErreur = '';
    if (S.tab === 'bilan') afficherEtatBilan($('#vue'));
    var token = TOKEN;
    try {
      if (!bilanLocal.cle && window.crypto && crypto.subtle) {
        var empreinte = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
        if (token !== TOKEN) return;
        bilanLocal.cle = 'nk_bilan18:' + Array.from(new Uint8Array(empreinte), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        anticiperPhotos();
      }
      if(S.accueilVerifie && bilanLocal.cle && !S.repriseInitialisee){S.repriseInitialisee=true;noterReprise();if(S.tab==='aujourdhui')rendreAujourdhui($('#vue'));}
      var semaine = Number(LS.g(bilanLocal.cle, 0));
      var ancien = S.bilan || lireBilanLocal(semaine);
      try {
        var j = await api({ a: 'bilan' });
        if (token !== TOKEN) return;
        var brouillon = ancien && ancien.semaine === j.semaine && S.bilan
          ? { semaine: ancien.semaine, questions: ancien.questions, reponses: reponsesBilan(ancien),
              base: bilanLocal.base, dernier: bilanLocal.dernier, confirmation: bilanLocal.notification }
          : lireBilanLocal(j.semaine);
        if (ancien && ancien.semaine !== j.semaine) {
          var precedent = lireBilanLocal(ancien.semaine);
          if (precedent && precedent.reponses.some(function (v, i) { return v !== precedent.base[i]; })) bilanLocal.incompatible = precedent;
        }
        integrerBilan(j, brouillon);
      } catch (e) {
        if (e && ['BILAN_INDISPONIBLE', 'ACCES', 'SEMAINE'].includes(e.err)) {
          S.bilanErreur = e.err === 'SEMAINE' ? 'Le bilan de cette semaine n’est pas encore ouvert.' : 'Ton bilan n’est pas accessible pour le moment.';
          if (!S.bilan || !aSynchroniserBilan()) S.bilan = null;
        } else if (ancien && !S.bilan) {
          S.bilan = Object.assign({}, ancien, { horsLigne: true });
          bilanLocal.base = ancien.base;
          bilanLocal.dernier = ancien.dernier;
          bilanLocal.notification = ancien.confirmation;
        } else if (S.bilan) {
          S.bilan.horsLigne = true;
        } else if (!ancien) {
          S.bilanErreur = 'Impossible de charger ton bilan pour le moment.';
        }
      }
      if (S.bilan) $('[data-t="bilan"]').hidden = false;
    } catch (e) {
      S.bilanErreur = 'Impossible de charger ton bilan pour le moment.';
    } finally {
      S.bilanEnCours = false;
      if (S.tab === 'bilan') {
        var champ = document.activeElement;
        var id = champ && champ.matches('#bilan-form [data-bilan]') ? champ.id : '';
        var debut = id ? champ.selectionStart : null, fin = id ? champ.selectionEnd : null;
        rendreBilan($('#vue'));
        var focus = id && document.getElementById(id);
        if (focus && !focus.disabled) {
          focus.focus({ preventScroll: true });
          if (debut != null) focus.setSelectionRange(debut, fin);
        }
      }
      if(S.tab==='aujourdhui')afficherReprise26($('#vue'));
      if(S.tab==='bilan'&&S.repriseBilan26&&S.bilan&&!S.bilan.valide){S.repriseBilan26=false;reprendreBilan($('#vue'));}
      if (S.bilan && !S.bilan.horsLigne && !S.bilanErreur && !bilanLocal.conflit && aSynchroniserBilan()) programmerBrouillon();
    }
  }

  function afficherEtatBilan(v) {
    if(S.accueilVerifie)setSync(attenteBilan()?'Synchronisation':'À jour ✓');
    var b = S.bilan, statut = v.querySelector('#bilan-etat'), sync = v.querySelector('#bilan-sync');
    if (!b || !statut || !sync) return;
    var attente = aSynchroniserBilan();
    var brouillon = attente || reponsesBilan(b).some(function (x) { return x.trim(); });
    statut.textContent = (b.valide ? 'Envoyé' : brouillon ? 'Brouillon' : 'À faire') + ' · semaine ' + b.semaine;
    statut.dataset.etat = b.valide ? 'envoye' : brouillon ? 'brouillon' : 'a-faire';
    sync.textContent = S.bilanErreur || bilanLocal.erreur || (bilanLocal.occupe ? 'Enregistrement en cours…' :
      b.valide && !attente && !bilanLocal.erreur && !S.bilanErreur ? (bilanLocal.notification === 'ECHEC' ? 'Bilan reçu. La notification par e-mail a échoué.' : 'Ton bilan est disponible pour ton coach.') :
      bilanLocal.stockageImpossible && attente ? 'Le navigateur n’a pas pu garder une copie locale de cette saisie.' :
      attente ? 'Enregistré sur ton téléphone · envoi en attente.' :
      b.horsLigne ? 'Dernier état connu · hors ligne.' : brouillon ? 'Brouillon enregistré.' : '');
    var retry = v.querySelector('#bilan-sync-retry');
    if (retry) retry.hidden = !(S.bilanErreur || b.horsLigne || bilanLocal.erreur) || bilanLocal.occupe || !!bilanLocal.conflit;
    var submit = v.querySelector('#bilan-envoyer');
    if (submit) submit.disabled = S.bilanEnCours || bilanLocal.occupe || b.horsLigne || !!S.bilanErreur || !!bilanLocal.conflit ||
      !reponsesBilan(b).some(function (x) { return x.trim(); });
  }

  function programmerBrouillon() {
    clearTimeout(bilanLocal.delai);
    if (!S.bilan || S.bilan.horsLigne || S.bilanErreur || bilanLocal.conflit) return;
    bilanLocal.delai = setTimeout(function () { sauverBilan(false); }, 900);
  }

  function ouvrirStoryBilan(b, celebration) {
    var compte = TOKEN;
    return window.NK_BILAN_STORY?.ouvrir(b, { api: api, logbook: S.cache, scope: bilanLocal.cle,
      actif: function () { return compte === TOKEN; } }, celebration);
  }
  window.addEventListener('nk-aventure', function () {
    if (S.tab === 'aujourdhui') rendreAujourdhui($('#vue'));
  });
  window.addEventListener('nk-bilan-story', function () {
    if (S.tab === 'aujourdhui') rendreAujourdhui($('#vue'));
  });

  async function sauverBilan(valider) {
    var b = S.bilan;
    if (!b || (valider && b.valide) || b.horsLigne || S.bilanErreur || S.bilanEnCours || bilanLocal.occupe || bilanLocal.conflit ||
        (!valider && !aSynchroniserBilan())) return;
    clearTimeout(bilanLocal.delai);
    var saisies = reponsesBilan(b), rafraichir = false, repartir = false;
    var form = $('#bilan-form');
    if (valider && form) Array.from(form.elements).forEach(function (el) { el.disabled = true; });
    bilanLocal.occupe = true;
    bilanLocal.erreur = '';
    afficherEtatBilan($('#vue'));
    try {
      var j = await api({ a: 'bilan_ecrire', sem: b.semaine, revision: b.revision, reponses: saisies, valider: valider });
      if (j.semaine !== b.semaine) throw { err: 'SEMAINE' };
      if (!reponsesConfirmees(saisies,j.reponses)) {
        enregistrerBilanLocal();
        throw {err:'BILAN_REPONSE_NON_CONFIRMEE'};
      }
      bilanLocal.base = reponsesBilan(j);
      bilanLocal.notification = j.notification || '';
      var courantes = reponsesBilan(b);
      j.reponses = bilanLocal.base.map(function (v, i) {
        return courantes[i] === saisies[i] ? v : courantes[i];
      });
      Object.assign(b, j);
      enregistrerBilanLocal();
      if (valider && j.valide && S.tab === 'bilan') ouvrirStoryBilan(b, true);
      repartir = true;
    } catch (e) {
      rafraichir = e?.err!=='BILAN_REPONSE_NON_CONFIRMEE' && (['BILAN_MODIFIE', 'SEMAINE'].includes(e && e.err) || valider);
      bilanLocal.erreur = e?.err === 'BILAN_REPONSE_NON_CONFIRMEE' ? 'Certaines réponses ne sont pas encore enregistrées. Ta saisie est gardée ; vérifie avant de renvoyer.' : e && e.err === 'REPONSES' ? 'Vérifie la note et le nombre de repas.' :
        valider ? 'Envoi à vérifier. Tes réponses sont conservées sur cet appareil.' :
        'Synchronisation interrompue. Tes réponses sont conservées sur cet appareil.';
    } finally {
      bilanLocal.occupe = false;
      if (valider && !b.valide && form) Array.from(form.elements).forEach(function (el) { el.disabled = false; });
      if (S.tab === 'bilan' && b.valide && valider) rendreBilan($('#vue'));
      else afficherEtatBilan($('#vue'));
      if (rafraichir) signalerBilan(true);
      else if (repartir && aSynchroniserBilan()) programmerBrouillon();
    }
  }

  function reprendreBilan(v) {
    if (!Number.isInteger(bilanLocal.dernier) || !S.bilan) return;
    var cible = v.querySelector('#bilan-' + bilanLocal.dernier);
    if (cible) { cible.focus({ preventScroll: true }); cible.scrollIntoView({ block: 'center' }); }
  }

  var EXEMPLES_BILAN = [
    'Ex. : J’ai fait toutes mes séances malgré une semaine chargée.',
    '',
    'Ex. : Séance 2, développé incliné : mon épaule me gêne en bas du mouvement.',
    'Ex. : 2',
    'Ex. : Samedi soir, une pizza et 2 verres de vin.',
    'Ex. : Préparer mes repas le dimanche m’a aidé à rester régulier.',
    'Ex. : Mariage le 20 mars, déplacement de 3 jours.',
    'Ex. : Préparer mon sac de sport la veille au soir.',
    'Ex. : Une soirée tardive qui me donnerait envie de sauter la séance.',
    'Ex. : Faire une séance plus courte de 30 minutes plutôt que rien.',
    'Ex. : Peux-tu m’expliquer comment ajuster mes charges au développé couché ?'
  ];
  function phBilan(i, b) { return b.valide || !EXEMPLES_BILAN[i] ? '' : ' placeholder="' + esc(EXEMPLES_BILAN[i]) + '"'; }

  function rendreBilan(v) {
    var b = S.bilan;
    if (!b) {
      if (!S.bilanErreur) signalerBilan();
      v.innerHTML = '<h1>📝 Bilan hebdomadaire</h1><p class="notes" role="status">' +
        esc(S.bilanErreur || 'Chargement de ton bilan…') + '</p>' +
        (S.bilanErreur ? '<button class="s" id="bilan-reessayer" type="button">Réessayer</button>' : '') +
        (window.NK_TUTORIEL_BILAN ? window.NK_TUTORIEL_BILAN.carte() : '');
      var reessayer = v.querySelector('#bilan-reessayer');
      if (reessayer) reessayer.onclick = function () { signalerBilan(); };
      return;
    }
    var html = '<style>#bilan-form ::placeholder{color:#8a93a3;opacity:1}#bilan-form select.ph{color:#8a93a3}.nk-bilan-evenements{min-width:0;border:1px solid var(--line);margin:0 0 12px}.nk-bilan-evenements legend{font-weight:700;padding:0 6px;max-width:100%;white-space:normal}.nk-evenements-choix{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:8px 0}.nk-evenement{display:flex;align-items:center;gap:6px;min-height:44px;box-sizing:border-box;padding:5px 7px;font-size:12px;line-height:1.2;overflow-wrap:anywhere;border:1px solid var(--line);border-radius:8px;background:var(--card2);cursor:pointer}.nk-evenement input{width:18px;height:18px;min-height:18px;padding:0;flex:none;accent-color:#70a9ff;margin:0}.nk-evenement-detail{display:block;margin:10px 0 6px;font-weight:600}.nk-bilan-evenements textarea{width:100%;min-height:64px}.nk-bilan-evenements legend{font-size:15px;line-height:1.25}@media(max-width:350px){.nk-evenement{font-size:11px;padding:4px}}</style><h1>📝 Bilan hebdomadaire</h1><p class="pill bilan-etat" id="bilan-etat"></p><p class="notes" id="bilan-sync" role="status"></p>' +
      '<button class="s" id="bilan-sync-retry" type="button" hidden>Réessayer l’envoi</button>';
    if (window.NK_TUTORIEL_BILAN) html += window.NK_TUTORIEL_BILAN.carte();
    if (bilanLocal.conflit) html += '<div class="card"><p class="notes">Certaines réponses ont aussi été modifiées ailleurs. Choisis la version à garder pour ces réponses.</p>' +
      '<button class="s" id="bilan-serveur" type="button">Garder la version en ligne</button> <button class="s" id="bilan-local" type="button">Garder ma saisie</button></div>';
    var ancien = bilanLocal.incompatible;
    if (ancien) html += '<details class="card"><summary>Consulter mon brouillon de la semaine ' + esc(ancien.semaine) + '</summary>' +
      ancien.reponses.map(function (r, i) { return r ? '<p class="notes">' + esc(ancien.questions[i]) + '<br>' + esc(r) + '</p>' : ''; }).join('') + '</details>';
    if (b.valide) html += '<button class="p" id="bilan-story-ouvrir" type="button">Voir mon récapitulatif</button>';
    var retourCoach = b.retourCoach;
    if (!b.horsLigne && Number.isInteger(retourCoach?.semaine) && typeof retourCoach.texte === 'string' && retourCoach.texte.trim()) {
      html += '<section class="card" data-retour-coach><h2>Retour de ton coach · Semaine ' + esc(retourCoach.semaine) +
        '</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(retourCoach.texte) + '</p></section>';
    }
    html += (b.valide ? '<details><summary>Revoir ou modifier mes réponses</summary>' : '') + '<form id="bilan-form">';
    var disabled = '';
    var evenements = window.NK_BILAN_EVENEMENTS, indexEvenements = evenements ? evenements.index(b.questions) : -1;
    b.questions.forEach(function (q, i) {
      if (i === indexEvenements) { html += evenements.rendu(q,i,b.reponses[i],false,esc); return; }
      var value = texteBilan(b.reponses[i]);
      html += '<div class="card bilan-question"><label for="bilan-' + i + '">' + esc(q) + '</label>';
      if (i === 1) {
        html += '<select id="bilan-' + i + '" data-bilan="' + i + '"' + (value || b.valide ? '' : ' class="ph"') + disabled + '><option value="">' + (b.valide ? 'Choisir' : 'Ex. : ⭐⭐⭐⭐') + '</option>';
        b.notes.forEach(function (note) {
          html += '<option' + (note === value ? ' selected' : '') + '>' + esc(note) + '</option>';
        });
        html += '</select>';
      } else if (i === 3) {
        html += '<input id="bilan-' + i + '" data-bilan="' + i + '" type="number" min="0" step="1" value="' + esc(value) + '"' + phBilan(i, b) + disabled + '>';
      } else {
        html += '<textarea id="bilan-' + i + '" data-bilan="' + i + '" maxlength="2000"' + phBilan(i, b) + disabled + '>' + esc(value) + '</textarea>';
      }
      html += '</div>';
    });
    if (!b.valide) html += '<button class="p" id="bilan-envoyer" type="submit">J’ai fini mon bilan</button>';
    var mesuresOuvertes = !!v.querySelector('.bilan-mesures-detail[open]');
    var tutorielConserve = v.querySelector('[data-nk-tuto-bilan]');
    v.innerHTML = html + '</form>' + (b.valide ? '</details>' : '');
    var nouveauTutoriel = v.querySelector('[data-nk-tuto-bilan]');
    if (tutorielConserve && nouveauTutoriel && tutorielConserve.tagName === 'DETAILS')
      nouveauTutoriel.replaceWith(tutorielConserve);
    var semaineSuivi = numSem(S.etat && S.etat.semaine);
    if ([8, 16, 24].includes(Number(b.semaine)) && (!semaineSuivi || semaineSuivi === Number(b.semaine))) {
      rendreBilanPhysique(v, b, mesuresOuvertes);
    }
    if (S.bilanFocusMesures === b.semaine) {
      var mesures = v.querySelector('#bilan-jalon-' + b.semaine);
      if (mesures) { mesures.focus({ preventScroll: true }); mesures.scrollIntoView({ block: 'center' }); S.bilanFocusMesures = null; }
    }
    afficherEtatBilan(v);
    var story = v.querySelector('#bilan-story-ouvrir');
    if (story) story.onclick = function () { ouvrirStoryBilan(b, false); };
    var form = v.querySelector('#bilan-form');
    form.oninput = function (e) {
      if (e.target.tagName === 'SELECT') e.target.className = e.target.value ? '' : 'ph';
      var i = Number(e.target.dataset.bilan), valeur = e.target.value;
      var bloc = e.target.closest('[data-evenements]');
      if (bloc) {
        i = Number(bloc.dataset.evenements);
        var etat = evenements.lire(b.reponses[i]);
        var choix = e.target.dataset.evenement !== undefined
          ? evenements.modifier(etat.choix,e.target.dataset.evenement,e.target.checked) : etat.choix;
        var detail = bloc.querySelector('[data-evenement-detail]');
        valeur = evenements.ecrire(choix,detail.value);
        if (valeur.length > 2000) {
          bloc.querySelector('[data-evenement-erreur]').textContent = 'Réduis la précision pour conserver une réponse de 2 000 caractères maximum.';
          detail.setCustomValidity(detail.value === etat.detail ? '' : 'Réduis la précision.');
          bloc.querySelectorAll('[data-evenement]').forEach(function(el){el.checked=etat.choix.includes(el.dataset.evenement);});
          return;
        }
        detail.setCustomValidity('');
        detail.maxLength = evenements.limite(choix);
        bloc.querySelector('[data-evenement-erreur]').textContent = '';
        bloc.querySelectorAll('[data-evenement]').forEach(function(el){el.checked=choix.includes(el.dataset.evenement);});
      }
      if (!Number.isInteger(i)) return;
      b.reponses[i] = valeur;
      bilanLocal.dernier = i;
      if (bilanLocal.conflit) {
        bilanLocal.conflit.brouillon.reponses[i] = valeur;
        bilanLocal.conflit.brouillon.dernier = i;
      }
      bilanLocal.erreur = '';
      enregistrerBilanLocal();
      afficherEtatBilan(v);
      if (form.checkValidity()) programmerBrouillon();
    };
    form.onsubmit = function (e) {
      e.preventDefault();
      var bouton = form.querySelector('#bilan-envoyer');
      if (!bouton || bouton.disabled) return;
      var panneau = document.createElement('dialog');
      if (typeof panneau.showModal !== 'function') {
        if (window.confirm('Envoyer ton bilan de la semaine ' + b.semaine + ' à ton coach ?')) sauverBilan(true);
        return;
      }
      clearTimeout(bilanLocal.delai);
      panneau.className='log-video-dialogue';
      panneau.setAttribute('aria-labelledby','bilan-confirm-titre');
      panneau.innerHTML='<h2 id="bilan-confirm-titre">Envoyer mon bilan S'+esc(b.semaine)+' ?</h2><p>Ton coach recevra tes réponses. Tu pourras encore corriger tes réponses après l’envoi.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="s" data-bilan-annuler style="min-height:44px;flex:1">Annuler</button><button type="button" class="p" data-bilan-confirmer style="min-height:44px;flex:1">Envoyer le bilan</button></div>';
      var confirme=false;
      panneau.addEventListener('close',function(){panneau.remove();if(!confirme&&aSynchroniserBilan())programmerBrouillon();});
      panneau.querySelector('[data-bilan-annuler]').onclick=function(){panneau.close();};
      panneau.querySelector('[data-bilan-confirmer]').onclick=function(){confirme=true;panneau.close();sauverBilan(true);};
      document.body.appendChild(panneau);
      panneau.showModal();
    };
    v.querySelector('#bilan-sync-retry').onclick = function () { signalerBilan(true); };
    if (bilanLocal.conflit) [false, true].forEach(function (garderLocal) {
      v.querySelector(garderLocal ? '#bilan-local' : '#bilan-serveur').onclick = function () {
        var c = bilanLocal.conflit;
        if (!garderLocal) c.brouillon.reponses = c.brouillon.reponses.map(function (v, i) {
          var serveur = c.serveur.reponses[i], initial = c.brouillon.base[i];
          return serveur !== initial && serveur !== v ? initial : v;
        });
        integrerBilan(c.serveur, c.brouillon, true);
        rendreBilan(v);
        programmerBrouillon();
      };
    });
  }

  function ouvrirMesuresBilan(sem) {
    S.bilanFocusMesures = sem;
    ouvrirOnglet('bilan');
    if (!S.bilan || S.bilan.semaine !== sem) signalerBilan(true);
  }

  function rendreBilanPhysique(v, b, mesuresOuvertes) {
    var p = b.physique, sem = b.semaine;
    var section = document.createElement('section');
    section.className = 'card';
    section.id = 'bilan-jalon-' + sem;
    section.tabIndex = -1;
    section.innerHTML = '<h2>📸 Photos et mensurations · S' + esc(sem) + '</h2>' +
      '<p class="notes" id="bilan-poses" role="status">Recherche des poses enregistrées…</p>' +
      '<button class="s" id="bilan-ouvrir-photos" type="button">Voir mes photos S' + esc(sem) + '</button>' +
      '<p class="notes" id="bilan-mesures-avancement"></p>';
    v.appendChild(section);
    var photos = section.querySelector('#bilan-poses');
    if (!b.horsLigne) api({ a: 'photo_liste' }).then(function (r) {
      photos.textContent = window.visuelsPhotos.avancement(r.photos, Number(sem));
    }).catch(function () { photos.textContent = 'Avancement des photos indisponible.'; });
    else photos.textContent = 'Avancement des photos indisponible hors ligne.';
    section.querySelector('#bilan-ouvrir-photos').onclick = function () { ouvrirOnglet('photos', 'ph-jalon-' + sem); };
    var avancement = section.querySelector('#bilan-mesures-avancement');
    if (!p || !p.champs) {
      avancement.textContent = p && p.erreur === 'PROFIL' ? 'Choisis le profil Homme ou Femme avec ton coach, puis recharge le bilan.' : 'Mensurations indisponibles pour le moment.';
      return;
    }
    function mesurerAvancement() {
      var requis = p.champs.filter(function (c) { return !NK_MES.cache(p,c) && !/mollet/i.test(c.titre || ''); });
      var total = requis.length;
      var remplies = requis.filter(function (c) { return Number(c.valeur) > 0; }).length;
      avancement.textContent = 'Mensurations · ' + remplies + ' sur ' + total + (remplies === total ? ' · Complet' : '');
    }
    mesurerAvancement();
    var html = '<details class="bilan-mesures-detail"' + (S.bilanFocusMesures === sem || mesuresOuvertes ? ' open' : '') + '><summary>Renseigner mes mensurations S' + esc(sem) + '</summary><form id="bilan-mesures">';
    html += NK_MES.guide(p);
    p.champs.forEach(function (champ, i) {
      if (NK_MES.cache(p,champ)) {
        html += '<input type="hidden" disabled>';
        return;
      }
      html += '<div class="bilan-question"><label for="mesure-' + i + '">' + esc(NK_MES.label(p,champ)) +
        ' (cm)' + NK_MES.aide(p,champ) + (/mollet/i.test(champ.titre) ? ' · facultatif' : '') + '</label><input id="mesure-' + i + '" type="number" inputmode="decimal" min="0.1" step="any" value="' +
        esc(champ.valeur) + '"></div>';
    });
    html += '<button class="s" type="submit">Enregistrer les mensurations</button><p class="notes" role="status"></p></form>';
    html += '</details>';
    if (p.photos === 'DISPONIBLES' && /^https:\/\/docs\.google\.com\/forms\//.test(p.lienPhoto)) {
      html += '<a class="s" href="' + esc(p.lienPhoto) + '" target="_blank" rel="noopener noreferrer">Ouvrir le formulaire photo</a>';
    }
    section.insertAdjacentHTML('beforeend', html);
    var form = $('#bilan-mesures');
    var status = form.querySelector('[role="status"]');
    var submit = form.querySelector('button[type=submit]');
    var identMesures='jalon:'+sem, baseMesures=function(){return JSON.stringify([p.revision,p.champs.map(function(c){return [c.titre,c.valeur];})]);};
    var baseInitiale=baseMesures(), draftMesures=window.NK_DRAFT?.get('mesures',identMesures);
    if(draftMesures){if(draftMesures.data.base===baseInitiale){form.querySelectorAll('input').forEach(function(input,i){input.value=draftMesures.data.valeurs[i]??input.value;});form.closest('details').open=true;status.textContent='Brouillon local restauré · non envoyé.';}else{status.textContent='Les mensurations distantes ont changé. Brouillon conservé sans application.';}}
    form.addEventListener('input',function(){window.NK_DRAFT?.save('mesures',identMesures,{base:baseInitiale,valeurs:Array.from(form.querySelectorAll('input')).map(function(x){return x.value;})},{tab:'bilan',special:'mesures'});});
    form.onsubmit = function (e) {
      e.preventDefault();
      if (submit.disabled) return;
      var mesures = Array.from(form.querySelectorAll('input')).map(function (input,i) {
        if (input.disabled) return p.champs[i].valeur ?? '';
        return input.value === '' ? '' : input.valueAsNumber;
      });
      submit.disabled = true;
      status.textContent = 'Enregistrement…';
      api({ a: 'bilan_ecrire', sem: b.semaine, revisionMesures: p.revision, mesures: mesures })
        .then(function (j) {
          p = j.physique;
          b.physique = p;
          baseInitiale=baseMesures();window.NK_DRAFT?.remove('mesures',identMesures);
          mesurerAvancement();
          status.textContent = 'Mensurations enregistrées ✓';
        }).catch(function (err) {
          status.textContent = err && (err.err === 'SEMAINE' || err.err === 'MESURES_MODIFIEES')
            ? 'La semaine, le profil ou les mesures ont changé. Copie tes saisies avant de recharger le bilan.'
            : 'Enregistrement indisponible. Tes saisies restent affichées.';
        }).finally(function () { submit.disabled = false; });
    };
  }

  /* ---------- Chrono (fin réelle horodatée) ---------- */
  var CR = { fin: 0, debut: 0, duree: 0, reco: null, minimum: false, iv: null, actif: false, arretSon: null };
  function formatRepos(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return m ? m + ' min' + (r ? ' ' + ('0' + r).slice(-2) : '') : s + ' s';
  }
  function parseRepos(t) {
    var brut = String(t == null ? '' : t).trim();
    if (!brut) return null;
    var v = brut.toLowerCase().replace(/\s/g, '').replace(/[–—−]/g, '-')
      .replace(/minutes?/g, 'min').replace(/secondes?|seconds?|secs?/g, 's')
      .replace(/[′’']{2}|[″"]/g, 's').replace(/[′’']/g, 'min')
      .replace(/,/g, '.');
    var plus = /^[>≥]/.test(v) || /\+$/.test(v);
    v = v.replace(/^[>≥]=?/, '').replace(/\+$/, '');
    var range = v.split('-');
    if (range.length > 2 || range.some(function (part) { return !part; })) return null;
    function secondes(val) {
      var r;
      if ((r = /^(\d+):([0-5]\d):([0-5]\d)$/.exec(val))) return +r[1] * 3600 + +r[2] * 60 + +r[3];
      if ((r = /^(\d+):([0-5]?\d)$/.exec(val))) return +r[1] * 60 + +r[2];
      if ((r = /^(\d+(?:\.\d+)?)(?:min|m)(?:(\d{1,2})s?)?$/.exec(val))) return +r[1] * 60 + (+r[2] || 0);
      if ((r = /^(\d+)s?$/.exec(val))) return +r[1];
      return NaN;
    }
    var s = Math.round(secondes(range[range.length - 1]));
    if (!Number.isSafeInteger(s) || s <= 0 || s > 86400) return null;
    // Pour une plage de repos, conserver la borne haute comme auparavant.
    if (range.length === 2 && !Number.isFinite(secondes(range[0]))) return null;
    return { s: s, plus: plus, aff: (plus ? '≥ ' : '') + formatRepos(s) };
  }
  function labelRepos(serie) {
    var p = serie && parseRepos(serie.repos);
    return p ? 'Série ' + serie.n + ' · ' + p.aff : '';
  }
  function htmlChoixRepos(p, etiquette, actif) {
    var choix = [30, 60, 90, 120, 150, 180, 240, 300];
    if (p && choix.indexOf(p.s) < 0) choix.push(p.s);
    if (actif > 0 && choix.indexOf(actif) < 0) choix.push(actif);
    choix.sort(function (a, b) { return a - b; });
    return choix.map(function (s) {
      var prevu = p && s === p.s, courant = s === actif;
      return '<button type="button" class="s' + (prevu ? ' cr-recommande' : '') + (courant ? ' cr-courant' : '') + '" data-cr="' + s + '"' +
        (prevu ? ' data-cr-prevu aria-label="Repos prévu, ' + esc(etiquette) + '"' : '') +
        (courant ? ' aria-current="true"' : '') + '>' +
        (prevu ? esc(p.aff) : formatRepos(s)) + '</button>';
    }).join('');
  }
  function htmlRepos(serie) {
    return htmlChoixRepos(serie && parseRepos(serie.repos), labelRepos(serie), 0);
  }
  function afficherOptionsRepos(ouvrir) {
    var p = $('#cr-options'); p.hidden = !ouvrir;
    $('#cr-modifier').setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
    if (ouvrir) {
      $('#cr-options-choix').innerHTML = htmlChoixRepos(CR.reco, CR.reco ? CR.reco.aff : '', CR.duree);
      $('#cr-personnalise').value = '';
    }
  }
  function majCibleRepos() {
    $('#cr-cible').textContent = (CR.minimum ? '≥ ' : '') + formatRepos(CR.duree);
  }
  function chrono(txt, txtPrevu, depuisSerie) {
    var p = parseRepos(txt); if (!p) return;
    CR.serie=null; CR.debut = Date.now(); CR.duree = p.s; CR.minimum = p.plus;
    CR.reco = parseRepos(arguments.length > 1 ? txtPrevu : txt);
    $('#chrono').hidden = false; $('#chrono').classList.remove('fin');
    afficherOptionsRepos(false); majCibleRepos();
    lancerChrono(CR.debut + CR.duree * 1000);
    if (depuisSerie && CR.actif) window.NK_SON?.jouer?.('departRepos');
  }
  function modifierRepos(p) {
    if (!p || $('#chrono').hidden) return;
    afficherOptionsRepos(false);
    if (CR.actif && CR.duree === p.s && CR.minimum === p.plus) return;
    var maintenant = Date.now();
    // Corriger la durée totale, pas effacer les secondes de repos déjà écoulées.
    if (!CR.actif) CR.debut = maintenant;
    CR.duree = p.s; CR.minimum = p.plus;
    $('#chrono').classList.remove('fin'); majCibleRepos();
    lancerChrono(Math.max(maintenant, CR.debut + CR.duree * 1000));
  }
  function annulerSonRepos() {
    if (CR.arretSon) { CR.arretSon(); CR.arretSon = null; }
  }
  function lancerChrono(fin) {
    clearInterval(CR.iv); annulerSonRepos();
    CR.fin = fin; CR.actif = true;
    if (window.NK_SON && window.NK_SON.repos) CR.arretSon = window.NK_SON.repos(fin);
    CR.iv = setInterval(tic, 250); tic();
  }
  function tic() {
    if (!CR.actif) return;
    var r = Math.max(0, Math.ceil((CR.fin - Date.now()) / 1000));
    $('#cr-t').textContent = Math.floor(r / 60) + ':' + ('0' + (r % 60)).slice(-2);
    if (r === 0) {
      CR.actif = false; clearInterval(CR.iv); $('#chrono').classList.add('fin');
      try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
    }
  }
  $('#cr-stop').onclick = function () {
    CR.serie=null; CR.actif = false; clearInterval(CR.iv); annulerSonRepos(); afficherOptionsRepos(false); $('#chrono').hidden = true;
  };
  $('#cr-plus').onclick = function () {
    if ($('#chrono').hidden) return;
    var maintenant = Date.now(), actif = CR.actif && CR.fin > maintenant;
    if (actif) CR.duree += 15;
    else { CR.debut = maintenant; CR.duree = 15; CR.minimum = false; }
    $('#chrono').classList.remove('fin'); afficherOptionsRepos(false); majCibleRepos();
    lancerChrono(actif ? CR.fin + 15000 : maintenant + 15000);
  };
  $('#cr-modifier').onclick = function () { afficherOptionsRepos($('#cr-options').hidden); };
  $('#cr-options-choix').onclick = function (ev) {
    var b = ev.target.closest('[data-cr]'); if (!b) return;
    modifierRepos(b.hasAttribute('data-cr-prevu') ? CR.reco : parseRepos(b.dataset.cr));
  };
  $('#cr-personnalise-form').onsubmit = function (ev) {
    ev.preventDefault();
    var p = parseRepos($('#cr-personnalise').value);
    if (p) modifierRepos(p);
  };

  /* ---------- Onglets ---------- */
  // Mémoire de navigation en RAM, limitée au compte et à la semaine courante.
  const parcours = (function(){
    const vue = $('#vue'), positions = new Map();
    let compte, semaine, dernier, attente, direction=0, mouvements=[];
    function arreter(){
      if(attente){attente.obs.disconnect();clearTimeout(attente.fin);attente=null;}
    }
    function vider(){arreter();positions.clear();dernier=null;mouvements.forEach(m=>m.cancel());mouvements=[];}
    function contexte(){
      if(compte!==TOKEN || semaine!==S.etat?.semaine){
        vider();compte=TOKEN;semaine=S.etat?.semaine;
      }
    }
    window.addEventListener('nk-acces-revoque',vider);
    for(const nom of ['touchstart','wheel','pointerdown','keydown','focusin'])
      document.addEventListener(nom,arreter,{capture:true,passive:true});
    function cle(t){return t==='logbook' ? t+'|'+S.s+'|'+S.e : t;}
    function groupes(){return Array.from(vue.querySelectorAll('details.tk-g,details.ph-g'));}
    function nom(g){return g.querySelector('summary')?.textContent.trim();}
    function capture(){
      const y=Math.max(0,scrollY), jour=vue.querySelector('[data-j][aria-pressed=true],.tk-jours .sel');
      const p={y,j:jour?Number(jour.dataset.j):null,fermes:groupes().filter(g=>!g.open).map(nom)};
      if(y>0){
        const ligne=Array.from(vue.querySelectorAll('[data-ligne],[data-rp-card]')).find(el=>{
          const r=el.getBoundingClientRect();return r.height && r.bottom>110 && r.top<innerHeight;
        });
        if(ligne){
          p.attr=ligne.hasAttribute('data-ligne')?'data-ligne':'data-rp-card';
          p.val=ligne.getAttribute(p.attr);p.haut=ligne.getBoundingClientRect().top;
        }
      }
      return p;
    }
    function sauver(){
      contexte();
      if(TOKEN&&!accesRefuse&&semaine&&vue.dataset.tab===S.tab)
        positions.set(cle(S.tab),capture());
    }
    function restaurer(p){
      arreter();
      if(!p)return;
      const t=S.tab,sem=S.etat?.semaine,ident=TOKEN;
      function placer(){
        if(S.tab!==t||sem!==S.etat?.semaine||ident!==TOKEN||accesRefuse){arreter();return;}
        if(p.fermes.length)groupes().forEach(g=>{if(g.open&&p.fermes.includes(nom(g)))g.open=false;});
        let y=p.y;
        if(p.attr){
          const ligne=Array.from(vue.querySelectorAll('['+p.attr+']')).find(el=>el.getAttribute(p.attr)===p.val&&el.getClientRects().length);
          if(ligne)y=scrollY+ligne.getBoundingClientRect().top-p.haut;
        }
        if(Math.abs(scrollY-y)>0.5)window.scrollTo({top:Math.max(0,y),behavior:'instant'});
      }
      placer();
      if((p.y||p.fermes.length)&&window.ResizeObserver){
        const obs=new ResizeObserver(()=>{if(attente?.obs===obs)placer();});
        attente={obs,fin:setTimeout(arreter,4000)};obs.observe(vue);
      }
    }
    function reduit(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
    function animer(sens){
      mouvements.forEach(m=>m.cancel());mouvements=[];
      if(!sens||reduit()||document.hidden)return;
      const couches=document.querySelectorAll('dialog[open],.sc-ov,#rc-ecran,.rp-fond');
      const cible=couches[couches.length-1]||vue;
      if(!cible?.animate||!cible.isConnected)return;
      // Un déplacement léger, sans bloquer la prochaine interaction.
      const panneaux=cible!==vue?[cible]:Array.from(vue.children).filter(el=>{
        const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.height>0&&!['fixed','sticky'].includes(getComputedStyle(el).position);
      });
      mouvements=panneaux.map(el=>el.animate([{translate:(sens*18)+'px 0',opacity:0.91},{translate:'0px 0',opacity:1}],
        {duration:175,easing:'cubic-bezier(.2,.7,.25,1)'}));
    }
    function geste(sens,action){
      direction=sens;
      try{if(!action())return false;animer(sens);return true;}
      finally{direction=0;}
    }
    function changerJour(b){
      arreter();
      dernier=null;
      const p=capture(), sens=Math.sign(+b.dataset.j-p.j);
      return function(){
        restaurer(p);
        if(!direction)animer(sens);
        window.NK_POSITION26?.();
      };
    }
    // Sur mobile, un appui qui arrête l'inertie peut ne pas générer de clic.
    const delaiDouble=600;
    let doigt=null, precedentTactile=null;
    function sommet(){
      dernier=precedentTactile=null;
      arreter();
      window.scrollTo(0,0);
    }
    function cibleRetour(el){
      if(!el?.closest || document.querySelector('dialog[open],.rp-fond,#rc-ecran,.sc-ov,#ph-lb,#nk-tuto'))return null;
      const b=el.closest('#tabs button[data-t],#st-bar button[data-st]:not(#logbook-retour)');
      if(b&&!b.disabled){
        const t=b.dataset.t;
        if(t===S.tab||(GR[S.tab]===t&&SO[t]))return 'bas:'+t;
        if(b.dataset.st===S.tab)return 'haut:'+S.tab;
      }
      if(el.closest('#top')&&!el.closest('a,button,input,[role=button]'))return 'bandeau';
      return null;
    }
    function annulerAppui(){doigt=precedentTactile=dernier=null;}
    window.addEventListener('nk-acces-revoque',annulerAppui);
    document.addEventListener('visibilitychange',annulerAppui);
    document.addEventListener('touchcancel',annulerAppui,true);
    document.addEventListener('touchstart',e=>{
      const cible=e.touches.length===1&&cibleRetour(e.target);
      if(!cible){annulerAppui();return;}
      contexte();
      const p=e.touches[0];
      doigt={cible,tab:S.tab,id:p.identifier,x:p.clientX,y:p.clientY,quand:performance.now()};
    },{capture:true,passive:true});
    function proche(a,p){return p&&a.id===p.identifier&&Math.hypot(a.x-p.clientX,a.y-p.clientY)<16;}
    document.addEventListener('touchmove',e=>{
      if(doigt&&(e.touches.length!==1||!proche(doigt,e.touches[0])))annulerAppui();
    },{capture:true,passive:true});
    document.addEventListener('touchend',e=>{
      const a=doigt;doigt=null;
      if(!a)return;
      const t=performance.now(),p=precedentTactile;
      if(e.touches.length||!proche(a,e.changedTouches[0])||a.tab!==S.tab||t-a.quand>450||cibleRetour(e.target)!==a.cible){annulerAppui();return;}
      if(p&&p.tab===a.tab&&p.cible===a.cible&&t-p.quand<=delaiDouble&&Math.hypot(a.x-p.x,a.y-p.y)<55){
        if(e.cancelable)e.preventDefault();
        sommet();
      }else precedentTactile={...a,quand:t};
    },{capture:true,passive:false});
    document.addEventListener('dblclick',e=>{
      if(e.target.closest?.('#top')&&cibleRetour(e.target)==='bandeau'){e.preventDefault();sommet();}
    });
    function onglet(t,actif){
      contexte();
      if(actif){
        const maintenant=performance.now();
        if(dernier?.t===t && maintenant-dernier.quand<=delaiDouble){
          sommet();
        }else dernier={t,quand:maintenant};
        return;
      }
      dernier=null;
      const liste=Array.from(document.querySelectorAll('#tabs button:not(.sub)')).map(b=>b.dataset.t);
      const index=x=>liste.indexOf(GR[x]||x);
      const sens=Math.sign(index(t)-index(S.tab));
      // Repas et Training sont aussi des boutons de groupe dans la barre basse.
      if((t==='repas'||t==='logbook') && ongletDispo(S['g_'+t]))t=S['g_'+t];
      ouvrirOnglet(t,null,true);
      if(!direction)animer(sens);
    }
    function vers(t,reprendre){
      annulerAppui();arreter();sauver();
      return reprendre?positions.get(cle(t)):null;
    }
    return {vers,restaurer,onglet,geste,changerJour,sauver};
  })();
  window.NK_CHANGEMENT_JOUR=parcours.changerJour;
  function ouvrirOnglet(onglet, ancre, retour) {
    if((onglet==='chimie'||GR[onglet]==='chimie')&&btnTab('chimie')?.hidden)return;
    if (SO[onglet] && SO[onglet][0][0] !== onglet) { var gj = onglet; onglet = ongletDispo(S['g_' + gj]) ? S['g_' + gj] : (SO[gj].filter(function (x) { return ongletDispo(x[0]); })[0] || [])[0]; if (!onglet) return; }
    if (!Array.prototype.some.call(document.querySelectorAll('#tabs button'), function (b) { return b.dataset.t === onglet; })) return;
    if(onglet==='calculateur'&&!ongletDispo(onglet))return;
    if(onglet==='posing'&&!posingPermis()){
      if(posingEnAttente()){
        const depart=S.tab,compte=TOKEN;
        const bouton=document.querySelector('[data-st="posing"]');
        if(bouton)bouton.textContent='Posing…';
        Promise.resolve(verifierPosing(true)).then(()=>{
          if(compte===TOKEN&&S.tab===depart&&posingPermis())ouvrirOnglet('posing',ancre,retour);
          else if(bouton?.isConnected)bouton.textContent='Posing';
        });
      }
      return;
    }
    var debutNavigation = performance.now();
    var allerAuxMesures = !!S.bilanFocusMesures;
    const pos=parcours.vers(onglet,retour && !ancre && !allerAuxMesures && !S.accueilEntree && !(onglet==='bilan'&&S.repriseBilan26) && !(onglet==='photos'&&S.photoReprise26));
    if(pos && Number.isInteger(pos.j) && ['tracking','physio','repas'].includes(onglet))S.accueilEntree={onglet:onglet,j:pos.j};
    if (!pos && !ancre && !allerAuxMesures) scrollTo(0, 0);
    S.photoAncre = onglet === 'photos' ? ancre : null;
    S.tab = onglet;
    noterReprise();
    if(onglet==='tracking'&&!pos)window.NK_GUIDER_TRACKING?.();
    if (onglet === 'aujourdhui') {
      // Affichage immédiat avec les dernières données ; l'actualisation part après.
      try { if (!S.etat && S.cache) montrerCache(); else rendre(); } catch (e) {}
      parcours.restaurer(pos);
      setTimeout(function () { if (S.tab === 'aujourdhui') charger(false); }, 60);
      return;
    }
    rendre();
    parcours.restaurer(pos);
    if(onglet==='bilan'&&S.repriseBilan26&&S.bilan&&!S.bilan.valide){S.repriseBilan26=false;reprendreBilan($('#vue'));}
    requestAnimationFrame(function () { memoriserPosition(); window.NK_MESURE('navigation-interface', debutNavigation); });
    if (onglet === 'bilan' && !allerAuxMesures && !ancre && !S.bilanEnCours && (!S.bilan || !aSynchroniserBilan())) signalerBilan(true);
    if (TOKEN && (onglet === 'seance' || onglet === 'logbook')) { charger(false); chargerHisto().then(majHisto).catch(majHisto); }
  }
  document.querySelectorAll('#tabs button').forEach(function (b) {
    b.onclick = function () {
      const t=b.dataset.t;
      parcours.onglet(t,t===S.tab || (GR[S.tab]===t && !!SO[t]));
    };
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tic(); vider(); if (TOKEN && (accesIncertain || S.tab === 'aujourdhui' || (S.etat && (S.tab === 'seance' || S.tab === 'logbook')))) charger(false); } });

  // Une actualisation automatique ne compte pas comme une activité.
  var dernierGesteReprise=0;
  function gesteReprise(e){
    if(!e.isTrusted||document.hidden||Date.now()-dernierGesteReprise<30000)return;
    dernierGesteReprise=Date.now();noterReprise();
  }
  document.addEventListener('pointerdown',gesteReprise,{passive:true});
  document.addEventListener('keydown',gesteReprise);
  document.addEventListener('visibilitychange',function(){if(!document.hidden){var p=noterReprise();if(p&&S.tab==='aujourdhui'&&S.etat)rendreAujourdhui($('#vue'));}});
  var memPosTimer;window.addEventListener('scroll',function(){clearTimeout(memPosTimer);memPosTimer=setTimeout(memoriserPosition,250);},{passive:true});
  document.addEventListener('visibilitychange',function(){if(document.hidden)memoriserPosition();});
  window.addEventListener('pagehide',memoriserPosition);
  window.NK_POSITION26=memoriserPosition;
  window.NK_OUVRIR = ouvrirOnglet;
  // Une actualisation du code ne coupe jamais une saisie, une requête active ou un chrono.
  window.NK_RELEASE_SAFE = function () {
    return S.tab === 'aujourdhui' && !CR.actif && !NB && !S.pending.length &&
      !window.NK_REPAS_PENDING?.() && !window.NK_TRACKING_PENDING?.() &&
      !document.hidden && S.accueilVerifie && !enCours && !window.NK_PRIVATE?.state?.saving?.() &&
      !window.NK_PHYSIO_PENDING?.() && !seanceAReprendre() &&
      !document.activeElement?.matches('input,textarea,select,[contenteditable]') &&
      !bilanLocal.occupe && !document.querySelector('dialog[open],#nk-splash,#nk-tuto,.sc-ov,.sc-scene,#nk-nuit-animation');
  };
  setTimeout(function () { if (window.nkMsgInit) window.nkMsgInit(api); }, 0);
  // Navigation tactile par niveau. Les actions métier restent celles des boutons.
  (function(gestesActifs){
    'use strict';
    const q=(s,r=document)=>r.querySelector(s), vue=q('#vue');
    if(!vue)return;
    const css=document.createElement('style');
    css.textContent=`
      dialog.nk-grand[open],dialog.rm-act-dialog.nk-grand[open]{position:fixed;inset:0;box-sizing:border-box;margin:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;overflow:auto;overscroll-behavior:contain;border:none;border-radius:0;background:var(--bg,#11141b);color:var(--txt,#eee);padding:calc(env(safe-area-inset-top) + 14px) 14px calc(24px + env(safe-area-inset-bottom))}
      :is(dialog.nk-ms:not(:has(textarea))>header,#nk-lex .lx-barre,dialog.rm-act-dialog>header){
        touch-action:pan-x pinch-zoom;
        background-image:linear-gradient(#9ba7ba99,#9ba7ba99);
        background-position:center 4px;background-size:32px 3px;background-repeat:no-repeat
      }
      #st-bar .seances:has([data-st="calculateur"]){grid-template-columns:0.87fr 1.12fr .8fr 1.24fr!important;gap:4px!important}
      #st-bar .seances:has([data-st="calculateur"]) [data-st]{padding:4px 1px!important;font-size:clamp(11px,3.3vw,14px)!important;min-width:0}
      .nk-grand::backdrop{background:#101218}
      .nk-grand .nk-revenir{position:sticky;top:0;z-index:5;min-height:44px;background:var(--card2,#272c34);margin-bottom:12px}
      .nk-grand>.rm-box,.nk-grand>#ph-doc{max-width:900px;margin:0 auto;width:100%;box-sizing:border-box}
      .nk-grand .rm-g svg{width:100%;height:auto}
      .nk-grand #ph-doc>summary{pointer-events:none;list-style:none}
      .nk-grand .ph-texte{max-height:none;overflow:visible}
      #ph-doc .ph-picks button[aria-pressed=true],#ph-doc .ph-cat{background:#c9e6de!important;color:#102f30!important;border:2px solid #97cfc2!important;font-weight:700}
      #ph-doc .ph-cat{width:100%;min-height:44px;font-size:16px;border-radius:12px;padding:8px;margin:10px 0}
      #ph-doc .ph-picks button{white-space:normal;line-height:1.2;overflow-wrap:anywhere;min-height:44px}
      body:has(dialog.nk-grand[open]){overflow:hidden}
      .nk-grand .ph-molecules{max-height:none}
    `;
    document.head.append(css);
    function click(el){
      if(!el||el.disabled||el.hidden||!el.isConnected)return false;
      el.click();return true;
    }
    const tab=t=>click(q('#st-bar [data-st="'+t+'"]')||q('#tabs [data-t="'+t+'"]'));
    function choix(){window.NK_MINDSET?.choisir(()=>window.NK_DECOUVRIR?.ouvrir());}
    const sections={cal:['#rm-regularite','Mon calendrier d’entraînement'],graph:['[data-rm-graph]','Mes courbes'],docs:['#ph-doc','Fiches de référence']};
    let page=null;
    function fermer(){
      if(!page)return;
      const {d,place,node,obs}=page;page=null;obs.disconnect();
      if(place.isConnected){
        place.replaceWith(node);
        if(node.id==='ph-doc')node.open=false;
        if(node.id==='rm-regularite')node.dispatchEvent(new Event('nk-cal-vue'));
      }
      d.close();d.remove();
    }
    function plein(n,inverse=false){
      const [sel,label]=sections[n],node=q(sel,vue);
      if(!node)return false;
      const place=document.createComment('retour'),d=document.createElement('dialog'),b=document.createElement('button');
      d.className='nk-grand';d.dataset.etape=n;if(inverse)d.dataset.inverse='1';d.setAttribute('aria-label',label);
      b.type='button';b.className='s nk-revenir';b.textContent=n==='docs'?'← Outils':'← Roadmap';b.onclick=fermer;
      const origine=vue.dataset.tab;
      const obs=new MutationObserver(()=>{
        if(place.isConnected&&vue.dataset.tab===origine)return;
        const suite=vue.dataset.tab===origine&&q(sel,vue);
        if(!suite){fermer();return;}
        suite.replaceWith(place);page.node.replaceWith(suite);page.node=suite;
        if(n==='docs')suite.open=true;
        if(n==='cal')suite.dispatchEvent(new Event('nk-cal-vue'));
      });
      if(n==='docs'&&typeof semaineDiscretion!=='undefined'&&semaineDiscretion?.classList.contains('nk-sem-action')){
        const badge=document.createElement('span');badge.className='pill';
        badge.textContent=semaineDiscretion.textContent;
        configurerSemaine(badge,true);d.append(badge);
      }
      node.replaceWith(place);d.append(b,node);document.body.append(d);
      page={d,place,node,obs};obs.observe(vue,{childList:true,attributes:true,attributeFilter:['data-tab']});
      d.addEventListener('cancel',e=>{e.preventDefault();fermer();});
      d.addEventListener('close',()=>{if(page?.d===d)fermer();});
      if(n==='docs')node.open=true;
      if(n==='cal')node.dispatchEvent(new Event('nk-cal-vue'));
      d.showModal();return true;
    }
    vue.addEventListener('click',e=>{
      if(vue.dataset.tab==='roadmap'&&e.target.closest('[data-open-calendar]'))plein('cal');
    });
    function calcul(sens){
      if(!click(q('[data-rm-activite]',vue)))return sens?plein('cal'):true;
      const d=q('dialog.rm-act-dialog[open]');if(d)d.classList.add('nk-grand');
      return true;
    }
    function jour(avance){
      const jours=[...vue.querySelectorAll('.tk-jours [data-j]')],i=jours.findIndex(x=>x.classList.contains('sel'));
      if(['tracking','physio'].includes(vue.dataset.tab)&&i>=0&&(avance?i===jours.length-1:i===0)){
        const limite=vue.querySelector('[data-tk-date]');
        if(limite){
          const msg=(avance?'Fin':'Début')+' de la semaine ouverte · '+limite.dataset.tkDate;
          if(typeof toast==='function'&&document.querySelector('#toast'))toast(msg);
          else limite.textContent=msg;
        }
        return true;
      }
      return i>=0&&jours.length>1&&click(jours[(i+(avance?1:-1)+jours.length)%jours.length]);
    }
    function naviguer(t,avance){
      const fiche=t.closest('#ph-doc[open]');
      if(!avance&&fiche&&click(fiche.querySelector('.back')))return true;
      if(fiche?.querySelector('.nkpages')){
        const bouton=fiche.querySelector(avance?'[data-pas="1"]':'[data-pas="-1"]');
        if(bouton&&!bouton.disabled)bouton.click();
        return true;
      }
      const section=vue.dataset.tab,modal=t.closest('dialog[open]');
      if(modal){
        if(modal.id==='nk-lex'&&!avance&&t.closest('.lx-corps'))return click(q('[data-lx=x]',modal));
        if(modal.matches('.dc')&&!q('.dc-sources[open]',modal)&&q('[data-dc-vue]:not([hidden])',modal)){
          if(avance)window.NK_MINDSET?.ouvrir(()=>{
            if(modal.open&&gestesActifs()){modal.close();choix();}
          });
          else {modal.close();choix();}
          return true;
        }
        if(modal.matches('.nk-ms')){
          if(modal.nkLecture)return modal.nkLecture(avance);
          if(modal.nkGarde)return true;
          if(q('.nk-ms-retour',modal))return !avance&&click(q('.nk-ms-retour',modal));
          if(!avance){modal.close();return true;}
          return click(q('.nk-ms-grand',modal));
        }
        if(modal.matches('.rm-act-dialog.nk-grand')){
          click(q('.rm-act-close',modal));return avance?plein('cal'):true;
        }
        if(page?.d===modal){
          const n=modal.dataset.etape;
          if(n==='docs'&&avance||n==='graph'&&avance)return false;
          fermer();
          if(n==='cal'&&!modal.dataset.inverse)return avance?plein('graph'):calcul(false);
          if(n==='graph')return plein('cal');
          return true;
        }
        return false;
      }
      if(q('dialog[open],#nk-cuisine,#ph-lb,#nk-tuto,.sc-scene'))return false;
      if(t.closest('.sc-ov'))return avance&&click(q('[data-x]',t.closest('.sc-ov')));
      if(t.closest('.rp-fond')){
        const f=t.closest('.rp-fond');
        return !avance&&!!q('[data-liste-pers]',f)&&click(q('[data-eq-x]',f));
      }
      if(t.closest('#rc-ecran')){
        const e=t.closest('#rc-ecran');
        if(avance)return e.matches('.rc-catalogue')&&click(q('#rc-nouv',e));
        if(e.matches('.rc-catalogue,.rc-fiche'))return click(q('#rc-ret,#rc-x',e));
        return !!q('#rf-x',e)?.nkRetour?.();
      }
      if(!gestesActifs()||!vue.contains(t)||q('.rp-fond,#rc-ecran,.sc-ov'))return false;
      switch(section){
        case 'aujourdhui':
          if(avance)choix();else window.NK_SUCCES?.ouvrir();
          return true;
        case 'medias':return !avance&&!q('.md-lec')&&click(q('#st-bar [data-st="logbook"]'));
        case 'logbook': {
          const suivant=q('#suiv',vue);
          if(suivant)return click(q(avance?'#exo-apres':'#exo-avant',vue));
          if(q('[data-lexique]',vue))return avance?click(q('[data-lexique]',vue)):tab('aujourdhui');
          return false;
        }
        case 'repas':return avance&&click(q('#rp-rec',vue));
        case 'plan':return q('[data-mode="supp"].on',vue)?click(q(avance?'#pl-courses':'[data-mode="jour"]',vue)):avance&&click(q('[data-mode="supp"]',vue));
        case 'tracking':case 'physio':return jour(avance);
        case 'protocole':return avance&&tab('outils');
        case 'outils':return avance?(fiche&&!fiche.matches('.nk-azur')?plein('docs'):tab('calculateur')):tab('protocole');
        case 'calculateur':return !avance&&tab('outils');
        case 'photos':return tab(avance?(posingPermis()?'posing':'bilan'):'roadmap');
        case 'posing':return tab(avance?'bilan':'photos');
        case 'bilan':return !avance&&tab(posingPermis()?'posing':'photos');
        case 'roadmap':return avance?calcul(true):plein('cal',true);
      }
      return false;
    }
    // Le tirage vertical ne part que d'un en-tête de consultation.
    const barre='dialog.nk-ms[open]:not(:has(textarea))>header, #nk-lex[open] .lx-barre, dialog.rm-act-dialog[open]>header';
    const auSommet=d=>d.scrollTop<=1&&![...d.querySelectorAll('.lx-corps,.nk-ms-c')].some(n=>n.scrollTop>1);
    let geste=null;
    const ignore='input,textarea,select,[contenteditable],a,video,iframe,[role="slider"],#ph-cmp-stage,.ph-cmp-stage,#rf-cadre,#tabs,#st-bar,canvas';
    document.addEventListener('touchstart',e=>{
      geste=null;
      const t=e.target,p=e.touches[0];
      if(e.touches.length!==1||!t.closest||t.closest(ignore)||window.visualViewport?.scale>1.05)return;
      for(let n=t;n&&n!==document.body;n=n.parentElement){
        if(!n.matches('dialog,#vue,#rc-ecran,.rp-fond,.rp-feuille,.sc-ov')&&n.scrollWidth>n.clientWidth+3&&/auto|scroll/.test(getComputedStyle(n).overflowX))return;
      }
      const d=t.closest('button,[role=button]')?null:t.closest(barre)?.closest('dialog');
      geste={t,bas:d&&auSommet(d)?d:null,x:p.clientX,y:p.clientY,id:p.identifier,tab:vue.dataset.tab,top:scrollY,start:performance.now()};
    },{capture:true,passive:true});
    document.addEventListener('touchmove',e=>{
      if(!geste)return;
      if(e.touches.length!==1){geste=null;return;}
      const p=e.touches[0],dy=p.clientY-geste.y;
      if(Math.abs(p.clientX-geste.x)>40)geste.bas=null;
      if(dy < -45 || (dy>45&&!geste.bas))geste=null;
    },{capture:true,passive:true});
    document.addEventListener('touchcancel',()=>{geste=null;},true);
    document.addEventListener('touchend',e=>{
      const a=geste,p=e.changedTouches[0];geste=null;
      if(!a||!p||p.identifier!==a.id||e.touches.length||!a.t.isConnected||a.tab!==vue.dataset.tab||Math.abs(scrollY-a.top)>6||performance.now()-a.start>950||window.getSelection()?.toString())return;
      const dx=p.clientX-a.x,dy=p.clientY-a.y;
      if(a.bas&&a.bas.open&&a.t.closest(barre)&&dy>=90&&dy>2*Math.abs(dx)&&auSommet(a.bas)&&!a.bas.querySelector('textarea,input:focus,[contenteditable]')&&gestesActifs()){
        if(click(q('.nk-ms-x,[data-lx=x],.rm-act-close',a.bas))){
          if(e.cancelable)e.preventDefault();
          e.stopPropagation();
        }
        return;
      }
      if(Math.abs(dx)<Math.max(64,2*Math.abs(p.clientY-a.y)))return;
      if(parcours.geste(dx<0?1:-1,()=>naviguer(a.t,dx<0))){
        if(e.cancelable)e.preventDefault();
        e.stopPropagation();
      }
    },{capture:true,passive:false});
    window.addEventListener('nk-acces-revoque',()=>{fermer();document.querySelectorAll('dialog.nk-ms[open],dialog.rm-act-dialog[open]').forEach(d=>d.close());});
  })(()=>!!TOKEN && !accesRefuse);
  charger(false);
  planifierRepriseAcces(false);
})();




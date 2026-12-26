/* Espace coach : vidéos clients à corriger (actions API coach_liste, coach_morceau, coach_corr_init, coach_corr_fin).
   Accès réservé au jeton coach. Les vidéos ouvertes sont gardées au plus 3 et 7 jours dans le cache de l'appareil du coach (pas de re-téléchargement), jamais ailleurs. */
(function () {
  'use strict';
  var CLE = 'nk_coach_token', MAX = 300 * 1024 * 1024;
  var $ = function (s) { return document.querySelector(s); };
  var vue = $('#vue');
  var T = { liste: null, charge: false, ouvert: null, lecture: {}, msg: {}, pct: {}, occupe: {}, pts: {}, joints: {}, envoyes: {} };
  var TOKEN = '', accesVerifie = false, verificationCoachAffichee = false;
  var CLE_SESSION_COACH = 'nk_coach_mfa_session', sessionCoach = '';
  var pinMode=false, pinFull=false, pinLast=0, pinLocking=false;
  var coachLocal=window.NK_COACH_VAULT?.local||localStorage;
  var pinVaultReady=false;
  function protectedDevice(){return !!window.NK_COACH_VAULT?.required();}
  async function activateVault(key){
    if(!key)throw Error('Clé du coffre absente');
    await window.NK_COACH_VAULT.unlock(key);
    await window.neykraVideoCoach.migrerChiffrement();
    if(window.caches)await caches.delete(CACHE);
    pinVaultReady=true;pinLast=Date.now();
    sessionStorage.removeItem(CLE_SESSION_COACH);sessionStorage.removeItem(CLE_JETON_SESSION_COACH);
    localStorage.removeItem(CLE);
  }
  function pinEnabled(){return window.NK_COACH_PIN_ENABLED===true && !!window.NK_COACH_PIN;}
  function pinComplete(){
    if(accesVerifie||pinMode||pinVaultReady){
      sessionStorage.setItem('nk_pin_full_next','1');pinLock(false);return;
    }
    pinFull=true; pinMode=false; TOKEN=''; oublierJetonCoach(); memoriserSessionCoach('');
    acces();
  }
  function pinLogin(){
    window.NK_COACH_PIN.unlock(vue,{send:requeteCoach,full:pinComplete,open:async function(device,session,key){
      await activateVault(key);oublierJetonCoach();pinMode=true;pinFull=false;TOKEN=device;memoriserSessionCoach(session);pinLast=Date.now();charger();
    }});
  }
  function pinLock(revoke){
    if(!(pinEnabled()||protectedDevice())||pinLocking||!TOKEN)return;
    pinLocking=true;
    var k=TOKEN, ss=sessionCoach, isPin=pinMode;
    TOKEN='';sessionCoach='';accesVerifie=false;viderPhotosSession();
    vue.replaceChildren();$('#tabs').replaceChildren();$('#nk-coach-compte').hidden=true;
    try{if(revoke)window.NK_COACH_PIN.forget();oublierJetonCoach();sessionStorage.removeItem(CLE_SESSION_COACH);}catch(e){}
    // Immediate local lock, best-effort remote revocation; server expiry remains enforced.
    requeteCoach({a:isPin?'coach_pin_lock':'coach_mfa_sortir',k,sessionCoach:ss},true).catch(()=>{});
    window.NK_COACH_VAULT.flush().catch(()=>{}).finally(()=>{
      window.NK_COACH_VAULT.lock();location.reload();
    });
  }
  ['pointerdown','keydown','touchstart'].forEach(e=>document.addEventListener(e,()=>{if(protectedDevice()&&accesVerifie)pinLast=Date.now()},{passive:true}));
  setInterval(()=>{if(protectedDevice()&&accesVerifie&&Date.now()-pinLast>=600000)pinLock(false)},1000);
  document.addEventListener('visibilitychange',()=>{if(protectedDevice()&&accesVerifie&&!document.hidden&&Date.now()-pinLast>=600000)pinLock(false)});
  window.addEventListener('pageshow',e=>{if(e.persisted&&protectedDevice()&&accesVerifie)pinLock(false);});
  var CLE_JETON_SESSION_COACH = 'nk_coach_mfa_token';
  try { sessionCoach = sessionStorage.getItem(CLE_SESSION_COACH) || ''; } catch (e) {}
  function memoriserSessionCoach(session) {
    sessionCoach = session || '';
    if(pinMode||protectedDevice()) return;
    try {
      if (sessionCoach) sessionStorage.setItem(CLE_SESSION_COACH, sessionCoach);
      else sessionStorage.removeItem(CLE_SESSION_COACH);
    } catch (e) {}
  }
  function lireJetonCoach() {
    try {
      var code = sessionStorage.getItem(CLE_JETON_SESSION_COACH);
      if (code) return code;
    } catch (e) {}
    try { return localStorage.getItem(CLE) || ''; } catch (e) { return ''; }
  }

  function enregistrerJetonCoach(code) {
    if(pinMode||protectedDevice()) return;
    try {
      if (sessionCoach || sessionStorage.getItem(CLE_JETON_SESSION_COACH) === code) {
        sessionStorage.setItem(CLE_JETON_SESSION_COACH, code);
        if (localStorage.getItem(CLE) === code) localStorage.removeItem(CLE);
        return;
      }
    } catch (e) {
      if (sessionCoach) return;
    }
    try { localStorage.setItem(CLE, code); } catch (e) {}
  }

  function oublierJetonCoach(code) {
    try {
      if (!code || sessionStorage.getItem(CLE_JETON_SESSION_COACH) === code) sessionStorage.removeItem(CLE_JETON_SESSION_COACH);
    } catch (e) {}
    if (!code || localStorage.getItem(CLE) === code) localStorage.removeItem(CLE);
  }

  var codeDuLien = new URLSearchParams(location.search).get('k');
  if (codeDuLien !== null) history.replaceState(null, '', location.pathname);
  TOKEN = lireJetonCoach();
  if (codeDuLien && codeDuLien !== TOKEN) {
    memoriserSessionCoach('');
    try { sessionStorage.removeItem(CLE_JETON_SESSION_COACH); } catch (e) {}
    TOKEN = codeDuLien;
  }
  codeDuLien = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function requeteCoach(body,keepalive) {
    return fetch(window.NEKRA_API, { method: 'POST', cache: 'no-store', credentials: 'omit', keepalive:!!keepalive, body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }
  var verificationSessionCoach;
  function verifierSessionCoach(compte, session) {
    if (verificationSessionCoach?.compte===compte && verificationSessionCoach.session===session) return;
    var verification={compte,session};
    verificationSessionCoach=verification;
    requeteCoach({a:'coach_liste',k:compte,...(session?{sessionCoach:session}:{})})
      .then(function (r) {
        if (TOKEN !== compte || sessionCoach !== session) return;
        if (r.err==='COACH_MFA_REQUISE') demanderSecondFacteur();
        else if (r.err==='ACCES') {
          try { oublierJetonCoach(compte); } catch (_) {}
          TOKEN=''; acces();
        }
      }).catch(function () {}).finally(function () {
        if (verificationSessionCoach===verification) verificationSessionCoach=null;
      });
  }
  function api(body) {
    var compte=TOKEN, session=sessionCoach;
    body.k=compte;
    if (session) body.sessionCoach=session;
    return requeteCoach(body).then(function (j) {
      if(pinMode&&compte===TOKEN&&session===sessionCoach){
        if(j.err==='COACH_PIN_REQUISE'||j.err==='COACH_PIN_APPAREIL'||j.err==='ACCES')pinLock(j.err==='COACH_PIN_APPAREIL');
        if(j.err==='COACH_PIN_AUTH_FORTE')toast('Cette action demande une connexion complète.');
      }
      if(protectedDevice()&&pinVaultReady&&!pinMode&&compte===TOKEN&&session===sessionCoach&&['COACH_MFA_REQUISE','ACCES'].includes(j.err))pinLock(false);
      if (j.err==='COACH_MFA_REQUISE' && compte===TOKEN && session===sessionCoach) {
        if (body.a==='coach_liste') demanderSecondFacteur();
        else verifierSessionCoach(compte,session);
      }
      if (!j.ok) throw j;
      return j;
    });
  }
  function taille(n) { n = Number(n) || 0; return n >= 1048576 ? (n / 1048576).toFixed(n >= 10485760 ? 0 : 1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko'; }
  function quand(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  function octets(b64) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }

  /* Cache local des vidéos ouvertes : 3 vidéos maximum, 7 jours maximum. */
  var CACHE = 'nk-coach-videos', GARDER = 3, DUREE = 7 * 86400000;
  var transfertsSources = new Map(), preparees = new Set();
  function cleC(id, n) { return '/nk-video/' + encodeURIComponent(id) + '-' + (Number(n) || 0); }
  function lireCache(id, n) {
    if(pinEnabled()||protectedDevice())return Promise.resolve(null);
    if (!window.caches) return Promise.resolve(null);
    return caches.open(CACHE).then(function (c) {
      return c.match(cleC(id, n)).then(function (r) {
        if (!r) return null;
        var date = Number(r.headers.get('X-NK-Date'));
        if (date && Date.now() - date <= DUREE) return r.blob();
        return c.delete(cleC(id, n)).then(function () { return null; });
      });
    }).catch(function () { return null; });
  }
  function menage(c) {
    return c.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return c.match(k).then(function (r) { return { k: k, d: Number(r && r.headers.get('X-NK-Date')) || 0 }; }); })).then(function (a) {
        a.sort(function (x, y) { return y.d - x.d; });
        return Promise.all(a.map(function (e, i) {
          if (i < GARDER && Date.now() - e.d <= DUREE) return null;
          var chemin = new URL(e.k.url).pathname;
          (T.liste || []).forEach(function (x) {
            if (cleC(x.id, x.taille) === chemin) preparees.delete(x.id);
          });
          return c.delete(e.k);
        }));
      });
    });
  }
  function ecrireCache(id, n, blob, compte) {
    if(pinEnabled())return Promise.resolve(false);
    if (!compte || compte !== TOKEN || !window.caches) return Promise.resolve(false);
    return caches.open(CACHE).then(function (c) {
      if (TOKEN !== compte || !(T.liste || []).some(function (x) { return x.id === id; })) return false;
      return c.put(cleC(id, n), new Response(blob, { headers: { 'Content-Type': blob.type || 'video/mp4', 'X-NK-Date': String(Date.now()) } })).then(function () { return menage(c); }).then(function () { return true; });
    }).catch(function () { return false; });
  }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); if (window.caches) (pinEnabled()?caches.delete(CACHE):caches.open(CACHE).then(menage)).catch(function () {}); } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    '.cv{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:12px 0}' +
    '.cv-t{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.cv-nom{overflow-wrap:anywhere}.cv-desc{white-space:pre-line;margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--card2);font-size:14px;line-height:1.4}' +
    '.cv-cl{font-weight:800;color:var(--acc2)}.cv video{width:100%;max-height:60vh;background:#000;border-radius:10px;margin-top:10px}' +
    '.cv-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}' +
    '.bad{display:inline-block;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700;color:#fff}.bad.o{background:#E8731A}.bad.v{background:#2E9E5B}.bad.g{background:var(--slate);color:var(--acc2)}' +
    '.md-barre{height:10px;margin:12px 0 4px;background:var(--card2);border-radius:6px;overflow:hidden}.md-barre i{display:block;height:100%;width:0;background:var(--acc)}' +
    '.ko{color:#ff6b6b}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '.an{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.an:first-of-type{border-top:0}.an b{color:var(--acc2)}' +
    '.md-champ{width:100%;box-sizing:border-box;padding:10px 12px;min-height:48px;margin:6px 0}.cv-pts{margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--card2)}' +
    '.fi{display:grid;grid-template-columns:1fr;gap:2px;margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--card2);font-size:14px;line-height:1.4}.fi span{color:var(--acc2);font-weight:700;font-size:12px}' +
    '.cv-prec{margin-top:12px;padding:10px 12px;border-radius:12px;border:1px solid var(--acc)}.cv-prec ol{margin:6px 0 0;padding-left:20px;line-height:1.4}';
  document.head.appendChild(st);

  function toast(t) { var el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }

  function viderPhotosSession() {
    T.board=null;
    fermerCorrectionsPubliees();
    Object.values(T.lecture || {}).forEach(l => { if (l.url) URL.revokeObjectURL(l.url); });
    Object.values(T.joints || {}).forEach(l => { if (l.url) URL.revokeObjectURL(l.url); });
    T.lecture={}; T.joints={}; T.pts={}; T.brouillonsVideo={}; T.brouillonsVideoReq=null; T.ouvert=null; T.retranscrit=''; T.occupe={}; T.envoyes={};
    window.viderPhotosCoach?.();
    window.NK_SUIVI?.vider();
    T.soutien=null; T.soutienTraites=null; T.at10=null; T.at10Records=null; T.at10Date=null; T.at10Traites=null;
    T.programmesUI=null;
    T.photosAccueil = null;
    T.photosResumeReq = null;
  }

  function acces() {
    viderPhotosSession();
    window.NK_COACH_SEMAINES?.fermer();
    accesVerifie = false;
    verificationCoachAffichee = false;
    memoriserSessionCoach('');
    $('#tabs').replaceChildren();
    $('#nk-coach-compte').hidden = true;
    if(pinEnabled()&&!pinFull&&window.NK_COACH_PIN.read()){pinLogin();return;}
    vue.innerHTML = '<h1>Espace coach</h1><div class="card"><div class="lib" style="margin-bottom:10px">Colle ton code coach pour te connecter.</div>' +
      '<input id="cd" type="password" autocomplete="off" style="padding:12px" placeholder="Code coach"><button class="p" id="cd-ok" style="width:100%;margin-top:10px">Entrer</button></div>';
    $('#cd-ok').onclick = function () {
      var c = ($('#cd').value || '').trim();
      if (!c) return;
      TOKEN = c;
      api({ a: 'coach_liste' }).then(function () { if (c === TOKEN) charger(); })
        .catch(function (e) {
          if (c !== TOKEN || (e && e.err === 'COACH_MFA_REQUISE')) return;
          TOKEN = '';
          toast(e && e.err === 'COACH_MFA_NON_CONFIGUREE' ? 'La vérification de cet accès doit être activée.' : 'Code refusé.');
        });
    };
  }

  function demanderSecondFacteur() {
    if (verificationCoachAffichee) return;
    viderPhotosSession();
    window.NK_COACH_SEMAINES?.fermer();
    verificationCoachAffichee = true;
    accesVerifie = false;
    memoriserSessionCoach('');
    $('#tabs').replaceChildren();
    $('#nk-coach-compte').hidden = true;
    vue.innerHTML = '<h1>Espace coach</h1><form class="card nk-sec" id="coach-mfa">' +
      '<label>Code de ton application d’authentification' +
      '<input class="md-champ" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>' +
      '<button class="p" type="submit">Vérifier</button><button class="s" type="button" id="coach-mfa-retour">Changer de jeton</button>' +
      '<p class="lib" id="coach-mfa-etat" role="status"></p></form>';
    var formulaire = $('#coach-mfa');
    var statut = $('#coach-mfa-etat');
    $('#coach-mfa-retour').onclick = function () {
      try { oublierJetonCoach(TOKEN); } catch (e) {}
      TOKEN = ''; acces();
    };
    formulaire.onsubmit = function (event) {
      event.preventDefault();
      var compte = TOKEN;
      var champ = formulaire.elements.namedItem('otp');
      var otp = champ.value;
      var bouton = formulaire.querySelector('button[type=submit]');
      bouton.disabled = true;
      api({ a: 'coach_mfa_verifier', codeMfa: otp }).then(function (r) {
        if (compte !== TOKEN || !verificationCoachAffichee) return;
        if (!/^[a-f0-9]{64}$/.test(r.sessionCoach || '')) throw new Error('Session non reçue');
        memoriserSessionCoach(r.sessionCoach);
        enregistrerJetonCoach(compte);
        verificationCoachAffichee = false;
        charger();
      }).catch(function (e) {
        champ.value = '';
        statut.textContent = e && e.err === 'COACH_MFA_LIMITE' ?
          'Attends quelques minutes avant de réessayer.' :
          e && e.err === 'COACH_MFA_CODE' ? 'Code incorrect ou expiré. Essaie le prochain code de l’application.' :
          'Vérification indisponible. Réessaie dans un instant.';
      }).finally(function () { bouton.disabled = false; });
    };
    formulaire.elements.namedItem('otp').focus();
  }

  async function deconnecter(event) {
    if(protectedDevice()){pinLock(false);return;}
    viderPhotosSession();
    window.NK_COACH_SEMAINES?.fermer();
    var bouton = event.currentTarget;
    bouton.disabled = true;
    var code = TOKEN;
    try {
      if (sessionCoach) await api({ a: 'coach_mfa_sortir' });
      memoriserSessionCoach('');
      TOKEN = '';
      if (window.caches) await caches.delete(CACHE);
      oublierJetonCoach();
      coachLocal.removeItem(CLE_DIAGNOSTICS);
    } catch (e) {
      TOKEN = code;
      bouton.disabled = false;
      toast('Déconnexion impossible sur ce navigateur.');
      return;
    }
    location.reload();
  }

  function chargerBrouillonsVideo() {
    if (!window.neykraVideoCoach?.brouillons) return;
    const compte=TOKEN, session=sessionCoach, demande={};
    T.brouillonsVideoReq=demande;
    window.neykraVideoCoach.brouillons().then(ids => {
      if (compte!==TOKEN || session!==sessionCoach || T.brouillonsVideoReq!==demande) return;
      T.brouillonsVideo=Object.fromEntries([...ids].map(id=>[id,true]));
      if (T.onglet==='corr' && !T.ouvert) dessiner();
    }).catch(() => {});
  }

  function sauverBrouillonVideo(id) {
    const points=ptsDe(id), fichier=T.joints[id]?.fichier;
    const garde=Boolean(fichier || points.p.some(x=>x.trim()) || points.r.trim());
    T.brouillonsVideo ||= {};
    if (garde) T.brouillonsVideo[id]=true;
    window.neykraVideoCoach.sauvegarderSaisie(id,points).then(() => {
      if (!garde) chargerBrouillonsVideo();
    }).catch(() => {
      const zone=vue.querySelector('[data-brouillon-statut]');
      if (visibleSource(id) && zone) zone.textContent='Sauvegarde locale indisponible sur cet appareil.';
    });
  }

  function effacerBrouillonVideo(id) {
    if (T.brouillonsVideo) delete T.brouillonsVideo[id];
    window.neykraVideoCoach?.effacerSaisie(id).catch(() => {});
  }

  /* Points clés (3 max) et remarque destinés au client : brouillon gardé par vidéo, modifiable après la capture et après l’envoi. */
  function pointsPublies(x) {
    return {p:[x.pts?.[0] || '', x.pts?.[1] || '', x.pts?.[2] || ''], r:x.rem || ''};
  }
  function ptsDe(id) {
    if (!T.pts[id]) T.pts[id]=pointsPublies(T.liste?.find(x=>x.id===id) || {});
    return T.pts[id];
  }
  function ptsPropres(id) { var P = ptsDe(id); return { p: P.p.map(function (t) { return String(t || '').trim(); }).filter(String), r: String(P.r || '').trim() }; }
  /* Validation avant envoi : le coach relit ce que le client verra. */
  function validerPoints(id) {
    var P = ptsPropres(id);
    if (!P.p.length && !P.r) return window.confirm('Aucun point clé ni remarque pour le client.\n\nEnvoyer la correction sans résumé ? (tu pourras les ajouter ensuite)');
    return window.confirm('Le client verra ces points avec ta correction :\n\n' + P.p.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') + (P.r ? '\n\nRemarque : ' + P.r : '') + '\n\nEnvoyer ?');
  }
  function blocPoints(x, envoi) {
    var P = ptsDe(x.id);
    return '<div class="cv-pts"><div class="lib" style="margin-bottom:4px"><b>Points clés pour le client</b> (3 maximum, courts ; dicte avec le micro du clavier)</div>' +
      [0, 1, 2].map(function (i) { return '<input class="md-champ" data-pt="' + i + '" data-id="' + esc(x.id) + '" maxlength="160" placeholder="Point clé ' + (i + 1) + '" value="' + esc(P.p[i]) + '">'; }).join('') +
      '<textarea class="md-champ" data-pr="' + esc(x.id) + '" maxlength="400" rows="2" placeholder="Remarque du coach">' + esc(P.r) + '</textarea>' +
      (envoi ? '' : '<button class="s" data-pts-sauver="' + esc(x.id) + '" style="width:100%;margin-top:4px">Enregistrer les points</button>') +
      (T.msg['p' + x.id] ? '<div class="lib" style="margin-top:6px">' + esc(T.msg['p' + x.id]) + '</div>' : '') + '</div>';
  }

  /* Rappel des points donnés la fois précédente sur le même exercice, pour le même client (vidéos rapprochées par nom d'exercice, au moins 36 h avant). */
  function normExo(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function jourCourt(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
  function precDe(x) {
    if (!x.exo) return null;
    const dossiers=contactsCoach(), ref=window.NK_COACH_DOSSIER.refVideo(x,dossiers);
    if (!ref) return null;
    var t = new Date(x.date).getTime() - 36 * 3600000;
    var l = (T.liste || []).filter(function (y) { return y.id !== x.id && window.NK_COACH_DOSSIER.refVideo(y,dossiers) === ref && normExo(y.exo) === normExo(x.exo) && new Date(y.date).getTime() < t; })
      .sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    var avec = l.filter(function (y) { return (y.pts && y.pts.length) || y.rem; });
    return avec[0] || l[0] || null;
  }
  function blocPrec(x) {
    var p = precDe(x); if (!p) return '';
    var pts = (p.pts || []).filter(String);
    var h = '<div class="cv-prec"><div class="lib"><b>↺ Rappel : tes points de la fois précédente</b> · ' + esc(jourCourt(p.date)) + (p.serie ? ' · série ' + esc(p.serie) : '') + '</div>';
    if (pts.length) h += '<ol>' + pts.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>';
    else h += '<div class="lib" style="margin-top:4px">Aucun point clé enregistré sur cette vidéo.</div>';
    if (p.rem) h += '<div class="lib" style="margin-top:6px">Remarque : ' + esc(p.rem) + '</div>';
    return h + '</div>';
  }

  var CLE_DIAGNOSTICS = 'nk_coach_diagnostics_scribe';
  function diagnosticStocke(id) {
    try {
      var entree = JSON.parse(coachLocal.getItem(CLE_DIAGNOSTICS) || '{}')[id];
      return entree?.fin > Date.now() ? window.NK_SCRIBE_PILOTE.erreur({err:entree.code}) : '';
    } catch (e) { return ''; }
  }
  function retenirDiagnostic(id, code) {
    if (!id) return;
    try {
      var diagnostics = JSON.parse(coachLocal.getItem(CLE_DIAGNOSTICS) || '{}'), maintenant = Date.now();
      Object.keys(diagnostics).forEach(function (cle) { if (diagnostics[cle].fin <= maintenant) delete diagnostics[cle]; });
      if (code) diagnostics[id] = {code:code,fin:maintenant+DUREE};
      else delete diagnostics[id];
      coachLocal.setItem(CLE_DIAGNOSTICS, JSON.stringify(diagnostics));
    } catch (e) {}
  }

  function carte(x) {
    const info=window.NK_COACH_CORRECTIONS.contexte(x);
    const exp=window.NK_COACH_CORRECTIONS.expiration(x);
    const expiree=window.NK_COACH_CORRECTIONS.expiree(x);
    const brouillon=Boolean(T.brouillonsVideo?.[x.id]);
    const contexte=[info.semaine ? 'Semaine '+info.semaine : 'Semaine inconnue', info.seance,info.exercice,
      info.serie ? 'Série '+info.serie : ''].filter(Boolean).join(' · ');

    var o = T.ouvert === x.id, h = '<div class="cv nk-correction" data-correction="'+esc(x.id)+'"><div class="cv-t"><div class="cv-nom"><span class="cv-cl">' + esc(x.client) + '</span><br><span class="lib">' + esc(x.nom) + '<br>' + esc(quand(x.date)) + ' · ' + taille(x.taille) + '</span>' + '<p class="nk-corr-contexte">'+esc(contexte)+'</p>' + (o && x.desc ? '<div class="cv-desc">' + esc(x.desc) + '</div>' : '') + '</div>';
    h += brouillon ? '<span class="bad g">Brouillon sur cet appareil</span>' : x.corr ? '<span class="bad ' + (x.vue ? 'v' : 'o') + '">' + (x.vue ? 'Correction vue' : 'Envoyée, pas vue') + '</span>' : '<span class="bad g">À corriger</span>';
    h += '</div>';
    if (x.corr) h += '<p class="lib nk-corr-delai">' + (expiree ? 'Correction expirée' :
      exp ? 'Disponible jusqu’au '+esc(new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'}).format(exp)) :
      'Disponibilité habituelle de 7 jours après publication') + '</p>';
    if (o) {
      var L = T.lecture[x.id];
      if (L && L.url) h += '<video controls playsinline src="' + L.url + '"></video>';
      else h += '<div class="lib" data-source-progression style="margin-top:10px">' + esc((L && L.txt) || 'Chargement…') + '</div>';
      var up = T.occupe[x.id];
      h += '<p class="lib" data-brouillon-statut role="status"></p>' + blocPrec(x);
      const corr=T.correctionPrete?.[x.id];
      if (x.corr && !expiree) h += corr?.url && !window.NK_COACH_CORRECTIONS.expiree(corr) ?
        '<video controls playsinline aria-label="Correction publiée" src="'+esc(corr.url)+'"></video><button class="s" data-dl-corr="'+esc(x.id)+'">Télécharger la correction</button>' :
        '<button class="s" data-lire-corr="'+esc(x.id)+'"'+(corr?.charge?' disabled':'')+'>'+(corr?.charge?'Chargement de la correction…':'Lire la correction publiée')+'</button>';
      if (corr?.err) h += '<p class="lib ko" role="status">'+esc(corr.err)+'</p>';
      var ok = !!(L && L.url);
      var ed = ok ? '<button class="p" data-editer="' + esc(x.id) + '" style="grid-column:1/3">Lancer la correction (stylet, voix, caméra)</button>' : '<button class="p" disabled style="grid-column:1/3">Chargement de la vidéo…</button>';
      h += '<div class="cv-act">' + ed + '<input id="f-' + esc(x.id) + '" type="file" accept="video/*" hidden>' +
        (ok ? '<button class="s" data-dl="' + esc(x.id) + '">Télécharger la vidéo</button><button class="s" data-fermer="1">Fermer</button>' : '<button class="s" data-fermer="1" style="grid-column:1/3">Fermer</button>') +
        '<button class="s" data-joindre="' + esc(x.id) + '"' + (up ? ' disabled' : '') + ' style="grid-column:1/3;min-height:40px;font-weight:600">' + (x.corr ? 'Remplacer par une vidéo déjà prête (galerie ou caméra)' : 'Ou joindre une vidéo de correction déjà prête') + '</button></div>';
      var joint = T.joints[x.id];
      if (joint) {
        h += '<h3>Correction prête à envoyer</h3><video controls playsinline src="' + joint.url + '"></video>' +
          blocPoints(x, true) + '<button class="p" data-envoi-joint="' + esc(x.id) + '"' + (up ? ' disabled' : '') + '>Envoyer au client</button>';
      } else if (x.corr) h += blocPoints(x, false);
      if (T.pct[x.id] != null) h += '<div class="md-barre"><i style="width:' + T.pct[x.id] + '%"></i></div><div class="lib">Envoi : ' + T.pct[x.id] + ' %</div>';
      if (T.msg[x.id]) h += '<div class="lib ' + (T.msg[x.id].ko ? 'ko' : '') + '" style="margin-top:8px">' + esc(T.msg[x.id].t) + '</div>';
    } else h += (precDe(x) ? '<div class="lib" style="margin-top:8px">↺ Déjà corrigé sur cet exercice le ' + esc(jourCourt(precDe(x).date)) + '</div>' : '') + '<div class="cv-act" style="grid-template-columns:1fr"><small class="lib" data-source-prete="' + esc(x.id) + '"' + (preparees.has(x.id) ? '' : ' hidden') + '>Prête sur cet appareil</small><button class="p" data-voir="' + esc(x.id) + '">'+(brouillon?'Reprendre le brouillon':x.corr?'Ouvrir la correction':'Effectuer la correction')+'</button></div>';
    var diagnostic = x.corr && diagnosticStocke(x.corr);
    if (!T.msg[x.id] && diagnostic) h += '<p class="lib" role="status">' + esc(diagnostic) + '</p>';
    if (!o && T.msg[x.id]) h += '<div class="lib" role="status">' + esc(T.msg[x.id].t) + '</div>';
    if (x.corr && !expiree) h += '<button type="button" class="s" style="margin-top:8px;min-height:40px" data-scribe-pilote="' + esc(x.id) + '">Tester Scribe v3</button> ';
    if (x.corr && !expiree) h += '<button type="button" class="s" style="margin-top:8px;min-height:40px" data-retranscrire="' + esc(x.id) + '"' +
      (T.retranscrit || T.occupe[x.id] ? ' disabled' : '') + '>Régénérer et publier · Scribe v3</button> ';
    h += '<button type="button" class="s" style="margin-top:8px;min-height:40px" data-video-corbeille="' + esc(x.id) + '"' +
      (T.occupe[x.id] ? ' disabled' : '') + '>Mettre à la corbeille</button>';
    return h + '</div>';
  }

  function jourTxt(x) { return x.jours === 0 ? 'aujourd’hui' : (x.jours === 1 ? 'demain' : 'dans ' + x.jours + ' jours'); }
  function selClient(action) {
    var C = T.cl;
    if (!C || !(C.clients || []).length) return '<div class="lib">Aucun client trouvé.</div>';
    if (!T.sel || !C.clients.some(function (x) { return x.ref === T.sel; })) {
      var m = ''; try { m = coachLocal.getItem('nk_coach_sel') || ''; } catch (e) {}
      T.sel = C.clients.some(function (x) { return x.ref === m; }) ? m : C.clients[0].ref;
    }
    return (action ? '<div class="cl-choix"><div class="cl-select-entete"><label for="cl-sel">Client</label>' + action + '</div>' : '<label class="log-choix"><span>Client</span>') + '<select id="cl-sel">' + C.clients.map(function (x) { return '<option value="' + esc(x.ref) + '"' + (x.ref === T.sel ? ' selected' : '') + '>' + esc(x.nom) + '</option>'; }).join('') + '</select>' + (action ? '</div>' : '</label>');
  }
  function blocPhotos() {
    if (!T.cl) return '<h1>📸 Photos et mensurations</h1><div class="vide">Chargement…</div>';
    return '<div class="nk-photos-entete"><h1>📸 Photos et mensurations</h1>' + selClient() + '</div><div id="phc"></div>';
  }
  var fichesAcces = new Map(), periodesDossier = new Map();
  function contactsCoach() {
    return window.NK_COACH_DOSSIER.clients(T.cl?.clients,window.neykraGestionCoach.clientsPresentiel());
  }
  function contactCourant() { return contactsCoach().find(c=>c.ref===T.sel); }
  function etatDossier(client) {
    if (!client) return {};
    if (!client.enLigne && !client.classeur) return {etat:'Sans classeur',sansClasseur:true};
    var acces = fichesAcces.get(client.ref);
    if (!client.enLigne && client.classeur) return {etat:'Présentiel · classeur rattaché',url:window.NK_COACH_DOSSIER.urlClasseur(client.classeur)};
    return acces || {etat:'Rattachement à vérifier'};
  }
  function lectureAcces(client) {
    if (!client?.enLigne || fichesAcces.has(client.ref)) return;
    var compte=TOKEN;
    fichesAcces.set(client.ref,{etat:'Rattachement à vérifier'});
    api({a:'coach_admin_acces',op:'lire',ref:client.ref}).then(function (info) {
      if (compte!==TOKEN) return;
      var url=window.NK_COACH_DOSSIER.urlClasseur(info.classeur);
      fichesAcces.set(client.ref,{url,etat:url?'Classeur rattaché':'Sans classeur',sansClasseur:!url,alias:info.alias || info.pseudo});
      if (T.onglet==='clients' && T.sel===client.ref) actualiserReperesDossier();
    }).catch(function () {
      if (compte!==TOKEN) return;
      fichesAcces.set(client.ref,{etat:'Rattachement indisponible',erreur:true});
      if (T.onglet==='clients' && T.sel===client.ref) actualiserReperesDossier();
    });
  }
  function raccourcisDossier(x) {
    var info = etatDossier(x);
    var routes = [['ouvrirsuivi','📱 Ouvrir son suivi'],['bilanvideo','🎬 Bilan vidéo'],['bilans','📋 Bilans'],['photos','📸 Avant / après'],['paiements','💶 Argent'],['corr','🎥 Corrections'],['programme','🏋️ Programme'],['progression','📈 Progression'],['semaines','↔️ Comparer 2 semaines'],['messages','✉️ Formulaires'],['historiqueProgramme','🗂️ Historique du programme']];
    return routes.map(function ([route,lib]) {
      var indisponible = (info.sansClasseur && ['bilans','semaines','photos','programme','historiqueProgramme'].includes(route)) || (!x.enLigne && ['ouvrirsuivi','bilanvideo','bilans','semaines','photos','progression'].includes(route));
      if (indisponible) return '';
      return '<button class="s" type="button" data-dossier-route="'+route+'"'+(route==='semaines'?' aria-haspopup="dialog"':'')+(route==='programme'?' aria-expanded="'+(T.sectionDossier==='programme')+'"':'')+'>'+lib+'</button>';
    }).join('') + (info.url?'<a class="s ad-lien" href="'+esc(info.url)+'" target="_blank" rel="noopener noreferrer">📊 Ouvrir le classeur</a>':'')+
      '<button class="s" type="button" data-dossier-route="acces" aria-expanded="'+(T.sectionDossier==='acces')+'">🔑 Accès client</button>';
  }
  function reperesDossier(x) {
    var info=etatDossier(x), semaine=periodesDossier.get(x.ref);
    return '<span>'+ (x.enLigne&&x.presentiel?'En ligne et présentiel':x.enLigne?'En ligne':'Présentiel')+'</span>'+
      '<span>'+esc(info.etat)+'</span>'+ (semaine != null?'<span>Contexte · semaine '+esc(semaine)+'</span>':'')+
      ((x.alias||x.pseudo||info.alias)?'<span>Alias · '+esc(x.alias||x.pseudo||info.alias)+'</span>':'');
  }
  function actualiserReperesDossier() {
    var x=contactCourant(), rep=vue.querySelector('[data-dossier-reperes]'), boutons=vue.querySelector('[data-dossier-actions]');
    if (!x || !rep || !boutons) return;
    rep.innerHTML=reperesDossier(x);
    boutons.innerHTML=raccourcisDossier(x);
    var programme=vue.querySelector('[data-g-training]');
    if (programme) programme.hidden=!!etatDossier(x).sansClasseur;
    const historique=vue.querySelector('[data-programme-historique]');
    if (historique) historique.hidden=!!etatDossier(x).sansClasseur;
    lierRaccourcis(x);
  }
  function connexionComplete() { if (pinEnabled()) pinComplete(); else location.reload(); }
  function ouvrirSuivi(x) { window.NK_SUIVI.ouvrir(x,api,{complete:connexionComplete,bilan:function () { window.NK_BILAN_VIDEO.preparer(x,api); }}); }
  function chargerGrades(force) {
    if (!T.cl?.clients || !window.NK_SUIVI) return;
    window.NK_SUIVI.actualiserGrades(contactsCoach(),api,function (r) {
      T.gradesFort=r.fort;
      if (T.onglet!=='clients') return;
      if (r.change && !document.querySelector('dialog[open]') && !vue.contains(document.activeElement)) dessiner(); else etatGrades();
    },force);
  }
  function etatGrades() {
    var p=vue.querySelector('[data-cl-grades]'); if (!p) return;
    p.innerHTML=T.gradesFort?'Pour mettre les grades à jour, il faut une connexion complète. <button type="button" class="v4-lien">Me connecter</button>':'';
    var b=p.querySelector('button'); if (b) b.onclick=function () { window.NK_SUIVI.connexion(connexionComplete); };
  }
  function lierRaccourcis(x) {
    vue.querySelectorAll('[data-dossier-route]').forEach(function (b) {
      b.onclick=function () {
        var route=b.dataset.dossierRoute, semaine=periodesDossier.get(x.ref);
        if (route==='ouvrirsuivi') { ouvrirSuivi(x); return; }
        if (route==='bilanvideo') { window.NK_BILAN_VIDEO.preparer(x,api); return; }
        if (route==='semaines') {
          window.NK_COACH_SEMAINES.ouvrir(x,semaine,api,esc,b);
          return;
        }
        if (route==='progression') {
          const bloc=vue.querySelector('[data-dossier-alertes]');
          if (bloc) { bloc.open=!bloc.open; if(bloc.open)bloc.scrollIntoView({block:'nearest'}); }
          return;
        }
        if (route==='historiqueProgramme') {
          const bloc=vue.querySelector('[data-programme-historique]');
          if (bloc) { bloc.open=!bloc.open; if(bloc.open)bloc.scrollIntoView({block:'nearest'}); }
          return;
        }
        if (route==='acces'||route==='programme') {
          var bloc=route==='programme'?vue.querySelector('[data-g-training]'):vue.querySelector('[data-dossier-acces]');
          if (!bloc) return;
          bloc.open=!bloc.open; T.sectionDossier=bloc.open?route:'';
          b.setAttribute('aria-expanded',String(bloc.open));
          if (bloc.open) bloc.scrollIntoView({block:'nearest'});
          return;
        }
        naviguerCoach(route,{dossier:true,ref:x.ref,semaine});
      };
    });
  }
  function uiProgramme(ref) {
    const m=T.programmesUI ||= new Map();
    if(!m.has(ref))m.set(ref,{});
    return m.get(ref);
  }
  function decisionDepuis(ref,source) {
    if(!contactsCoach().some(c=>c.ref===ref))return;
    const ui=uiProgramme(ref);
    ui.sourceDemandee=source;ui.ouvert=true;
    if(ui.draft&&ui.reponse?.sources.some(x=>x.id===source))ui.draft.source=source;
    if(T.onglet==='clients'&&T.sel===ref) {
      dessiner();
      const bloc=vue.querySelector('[data-programme-historique]');
      if(bloc)bloc.scrollIntoView({block:'nearest'});
      return;
    }
    naviguerCoach('clients',{ref,origine:T.onglet});
  }
  function blocClients() {
    var C = T.cl, contacts = contactsCoach();
    if (!C && !contacts.length) return '<h1>👤 Clients</h1><p class="lib">'+(T.clErreur?'Annuaire indisponible.':'Chargement…')+'</p>'+
      (T.clErreur?'<button class="s" type="button" data-reessayer-clients>Réessayer</button>':'');
    if (!contacts.some(c=>c.ref===T.sel)) {
      if(T.ouvrirOnboarding){T.dossierMasque=true;T.ouvrirOnboarding=null;toast("Suivi absent de l’annuaire. Actualise avant de continuer.");}
      var memo=''; try { memo=coachLocal.getItem('nk_coach_sel') || ''; } catch (_) {}
      T.sel=contacts.find(c=>c.ref===memo)?.ref || contacts[0]?.ref;
    }
    if (T.dossierMasque !== false) return window.NK_V4.clients(esc,contacts,modeleFile())+
      '<dialog id="ad-nouveau" class="ad-dialogue" aria-labelledby="cl-nouveau-titre"><header><h2 id="cl-nouveau-titre">Créer ou rattacher un suivi client</h2><button class="s" type="button" id="cl-nouveau-fermer">Fermer</button></header>' + window.NK_ADMIN_COACH.nouveau() + '</dialog>';
    var h = '';
    C=C||{};
    h += '<div><section aria-label="Dossier client">';
    var x = contactCourant();
    if (x && !T.dossierMasque) {
      var info = etatDossier(x);
      h += '<section class="cl-dossier-hero"><button class="v4-retour" type="button" data-retour-annuaire>‹ Clients</button><div class="v4-id"><i aria-hidden="true">'+esc(window.NK_V4.initiales(x.nom))+'</i><h1>'+esc(x.nom)+'</h1></div>'+
        (window.NK_SUIVI?.pastille(x.ref,esc)||'')+'<div class="cl-dossier-reperes" data-dossier-reperes>'+reperesDossier(x)+'</div><div class="cl-dossier-actions" data-dossier-actions>'+raccourcisDossier(x)+'</div></section>'+
        '<div id="cl-tuiles" data-ref="' + esc(x.ref) + '">'+
        '<details class="card ad" data-cl-tuile="acces" data-dossier-acces'+(x.enLigne?' data-admin-acces="'+esc(x.ref)+'"':'')+'><summary>Classeur et accès client</summary>'+
          (x.enLigne?'<p role="status" class="lib">Chargement…</p>':(info.url?'<p class="lib">Suivi présentiel rattaché à Google Sheets.</p>':'<p class="lib">Suivi présentiel sans classeur. Les séances et paiements restent disponibles.</p>')+
            '<button class="s" type="button" data-dossier-rattacher>Options de rattachement</button>')+'</details>'+
        ((!info.sansClasseur&&(x.enLigne||info.url))?
          window.neykraGestionCoach.entrainement(x,esc,!x.enLigne,periodesDossier.get(x.ref),T.seanceAlerte?.ref===x.ref?T.seanceAlerte:null)+
          '<details class="card" data-cl-tuile="historiqueProgramme" data-programme-historique'+
          (uiProgramme(x.ref).sourceDemandee?' open':'')+'><summary>Historique du programme</summary><div data-programme-zone></div></details>':'');
      if (x.enLigne) {
      h += '<details class="card" data-cl-tuile="alertes" data-dossier-alertes'+
        (T.lienFile?.type==='alertes'&&T.lienFile.ref===x.ref?' open':'')+
        '><summary>Alertes et progression</summary><div data-alertes-dossier></div></details>';
      h += '<details class="card" data-cl-tuile="profil"><summary>Profil</summary>';
      var F = (T.fiche && T.fiche.ref === x.ref) ? T.fiche : { txt: 'Chargement…' };
      h += '<div class="cv">';
      if (F.txt) h += '<div class="lib">' + esc(F.txt) + '</div>';
      else {
        var ong = T.ong || 'profil', onglets = [['profil', '👤 Profil'], ['bilan', '📅 Bilan']];
        h += '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">';
        onglets.forEach(function (o) { h += '<button class="s" data-ong="' + o[0] + '" style="min-height:44px;padding:0;font-size:13px;' + (ong === o[0] ? 'background:var(--btn);color:#fff' : '') + '">' + o[1] + '</button>'; });
        h += '</div>';
        if (ong === 'profil') {
          if (x.naissance) {
            var nm = String(x.naissance), mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], nj = new Date(), ag = nj.getFullYear() - +nm.slice(0, 4) - ((nj.getMonth() + 1 < +nm.slice(5, 7) || (nj.getMonth() + 1 === +nm.slice(5, 7) && nj.getDate() < +nm.slice(8, 10))) ? 1 : 0);
            h += '<div class="fi" style="margin-top:10px"><span>🎂 Anniversaire</span>' + (+nm.slice(8, 10)) + ' ' + mois[+nm.slice(5, 7) - 1] + ' ' + nm.slice(0, 4) + ' · ' + ag + ' ans</div>';
          } else h += '<div class="lib" style="margin-top:10px">🎂 Date de naissance non renseignée dans PROFIL.</div>';
          h += '<div class="lib" style="margin-top:10px">' + esc(F.maj || '') + '</div>';
          (F.champs || []).forEach(function (c) { h += '<div class="fi"><span>' + esc(c.l) + '</span>' + esc(c.v || '—') + '</div>'; });
          h += '<button class="s" data-remplir="' + esc(x.ref) + '" style="width:100%;margin-top:6px;min-height:40px">Compléter les cases vides depuis le questionnaire</button>';
        } else {
          h += '<div class="fi" style="margin-top:10px"><span>📅 Jour du bilan</span><select data-jour="' + esc(x.ref) + '" style="width:100%;min-height:44px;margin-top:6px;font-size:16px">' + ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(function (j) { return '<option' + (j === (F.jour || 'Dimanche') ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div><div class="lib" style="margin-top:8px">La clôture de la semaine se fait toujours dans le classeur du client : ROADMAP, la semaine en cours passe à TERMINÉ.</div>';
        }
        if (F.msg) h += '<div class="lib" style="margin-top:8px">' + esc(F.msg) + '</div>';
      }
      h += '<button type="button" class="s" id="cl-ouvrir-bilans" style="margin-top:8px">Bilans à réaliser</button></div></details>' +
        '<details class="card ad" data-cl-tuile="objectifs" data-obj-coach="'+esc(x.ref)+'"><summary>Objectifs et points</summary><p role="status" class="lib">Chargement…</p></details>' +
        '<details class="card" data-cl-tuile="competition"><summary>Espace compétition</summary><div class="org-coach" data-compet-client="' + esc(x.ref) + '"></div></details>' +
        '<details class="card ad" data-cl-tuile="achats" data-achats-coach="' + esc(x.ref) + '"></details>' +
        window.neykraGestionCoach.questionnaire(x, esc);
      }
      h += '<details class="card" data-cl-tuile="conseils"><summary>Conseils réutilisables</summary>'+window.NK_COACH_CONSEILS.afficher(esc,x.ref)+'</details>';
      if (x.presentiel) h += '<details class="card ad" data-cl-tuile="seances" data-admin-seances="'+esc(x.ref)+'"></details>';
      h += '</div>';
    } else h += '<p class="lib">Sélectionne un client dans l’annuaire.</p>';
    return h + '</section></div>';
  }
  function lierAnnuaire() {
    if (T.dossierMasque!==false) { etatGrades(); chargerGrades(); }
    window.NK_V4.lierClients(vue,function (ref) { naviguerCoach('clients',{ref:ref}); });
    var retourListe=vue.querySelector('[data-retour-annuaire]');
    if (retourListe) retourListe.onclick=function () { T.dossierMasque=true; dessiner(); window.scrollTo(0,0); };
    var ouvert=contactCourant();
    if (ouvert && T.dossierMasque===false) { lierRaccourcis(ouvert); lectureAcces(ouvert); }
    var recherche=vue.querySelector('[data-dossier-recherche]'), filtre=vue.querySelector('[data-dossier-filtre]'), choix=$('#cl-sel');
    if (!recherche || !filtre || !choix) return;
    filtre.value=T.filtreDossier || '';
    function afficher() {
      T.rechercheDossier=recherche.value; T.filtreDossier=filtre.value;
      var visibles=contactsCoach().filter(c=>(!filtre.value||c[filtre.value])&&window.NK_COACH_DOSSIER.correspond({...c,alias:c.alias||fichesAcces.get(c.ref)?.alias||(T.fiche?.ref===c.ref?T.fiche.champs?.find(f=>/^(alias|pseudo|pseudonyme)$/i.test(f.l))?.v:null)},recherche.value));
      choix.innerHTML=visibles.map(c=>'<option value="'+esc(c.ref)+'">'+esc(c.nom)+'</option>').join('');
      choix.value=T.sel || '';
      if (T.dossierMasque) choix.selectedIndex=-1;
      vue.querySelector('[data-dossier-resultats]').textContent=visibles.length ? visibles.length+' suivi(s)' : 'Aucun client trouvé.';
    }
    function choisir() {
      if (!choix.value) return;
      naviguerCoach('clients',{ref:choix.value});
    }
    recherche.oninput=filtre.onchange=afficher;
    recherche.onkeydown=function (e) {
      if (e.key==='Enter' && choix.options.length===1) { e.preventDefault(); choix.selectedIndex=0; choisir(); }
    };
    choix.onchange=choisir;
    choix.onclick=function () { if (T.dossierMasque) choisir(); };
    afficher();
    var retour=vue.querySelector('[data-retour-annuaire]');
    if (retour) retour.onclick=function () { T.dossierMasque=true; dessiner(); vue.querySelector('[data-dossier-recherche]')?.focus(); };
    var x=contactCourant();
    if (x && !T.dossierMasque) { lierRaccourcis(x); lectureAcces(x); }
    var rattacher=vue.querySelector('[data-dossier-rattacher]');
    if (rattacher) rattacher.onclick=function () { naviguerCoach('presentiel',{dossier:true,ref:x.ref}); };
  }
  function blocPresentiel() {
    var gestion = window.neykraGestionCoach, etat = gestion.presentiel();
    if (!etat) return '<h1>Présentiel</h1><p class="lib">' + esc(gestion.erreurSuivi() || 'Chargement…') + '</p>';
    var clients = gestion.clientsPresentiel();
    var x = clients.find(function (client) { return client.ref === T.prSel; });
    var aujourd=gestion.aujourdRappels();
    var noms=new Map(clients.map(c=>[c.ref,c.nom]));
    var proches=etat.seances.filter(s=>!s.realisee&&s.date>=aujourd).sort((a,b)=>(a.date+a.heure).localeCompare(b.date+b.heure));
    var h = '<div class="bar"><h1>Présentiel</h1><button type="button" class="s ad-pr-annuler" data-pr-annuler aria-label="Annuler la dernière action" title="Annuler la dernière action" disabled>↶</button></div>'+
      '<div class="ad-actions"><button class="p" type="button" data-pr-ajouter="manuel">Ajouter une séance ponctuelle</button>' +
      '<button class="s" type="button" data-pr-ajouter="liaison">Rattacher un suivi Google Sheets</button></div>' +
      '<p class="lib" data-pr-statut role="status">' + esc(T.prMessage || '') + '</p>'+
      '<section class="card ad-pr-prochaines"><h2>Prochaines séances</h2>'+
      (proches.length?'<div class="ad-pr-prochaines-liste">'+proches.slice(0,4).map(s=>
        '<button class="s" type="button" data-pr-ouvrir="'+esc(s.id)+'" data-ref="'+esc(s.ref)+'"><b>'+esc(noms.get(s.ref)||'Client')+'</b><small>'+esc(s.date.split('-').reverse().join('/')+' · '+s.heure)+'</small></button>').join('')+'</div>':'<p class="lib">Aucune séance à venir.</p>')+'</section>';
    if (clients.length) {
      h += '<label class="log-choix"><span>Client présentiel</span><select id="pr-sel"><option value="">Choisir un client</option>' +
        clients.map(c=>'<option value="'+esc(c.ref)+'"'+(c===x?' selected':'')+'>'+esc(c.nom)+'</option>').join('') + '</select></label>';
    }
    if(x)h += '<section class="card ad" data-pr-agenda data-admin-seances="'+esc(x.ref)+'"'+(T.prSeance?' data-ouvrir-seance="'+esc(T.prSeance)+'"':'')+'><h2>Séances en présentiel</h2></section>'+
      (x.classeur ? gestion.entrainement(x, esc, true) : '');
    return h+'<details class="card ad-pr-apercu"'+(T.prRapide?' open':'')+'><summary>Saisie rapide du jour</summary><div data-admin-presentiel-rapide></div></details>';
  }

  function chargerFiche(ref) {
    T.fiche = { ref: ref, txt: 'Chargement…' }; dessiner();
    api({ a: 'coach_profil', ref: ref }).then(function (r) { if (T.sel !== ref) return; T.fiche = { ref: ref, maj: r.maj, champs: r.champs, jour: r.jour }; dessiner(); })
      .catch(function () { if (T.sel !== ref) return; T.fiche = { ref: ref, txt: 'Fiche indisponible pour ce client.', err: true }; dessiner(); });
  }
  var groupesCoach = [
    ['tableau', '🏠', 'Accueil', ['tableau','suivi','messages','alertes','securite'], 'accueil'],
    ['onboarding', '◈', 'Onboarding', ['onboarding'], 'clients'],
    ['clients', '👤', 'Clients', ['clients','bilans','photos'], 'clients'],
    ['corr', '🎥', 'Corrections', ['corr'], 'corr'],
    ['argent', '💶', 'Argent', ['argent','paiements','presentiel'], 'argent'],
    ['contenu', '📱', 'Contenu', ['contenu','savoir','recettes'], 'contenu']
  ];
  var nomsCoach = {contenu:'Mes stories',argent:'Argent',suivi:'File de suivi',corr:'Corrections',bilans:'Bilans',photos:'Photos et mensurations',messages:'Formulaires',alertes:'Alertes',paiements:'Paiements',presentiel:'Présentiel',savoir:'Savoir',recettes:'Recettes'};
  var routesCoach = groupesCoach.flatMap(function (g) { return g[3]; });
  var parcoursFile = new Map(), idParcoursFile = 0;
  function naviguerCoach(route, option) {
    if (!routesCoach.includes(route)) return;
    // Un seul écran pour l’argent. Les anciens écrans restent joignables depuis « Historique détaillé ».
    if ((route==='paiements' || route==='presentiel') && !option?.detail && !option?.seanceNav) { route='argent'; option=option?.ref?{ref:option.ref,origine:option.origine}:undefined; }
    if (route==='clients' && !option?.ref) T.dossierMasque=true;
    if (route !== T.onglet || option?.seanceNav) {
      var etape = option ? ++idParcoursFile : null;
      if (etape) {
        parcoursFile.set(etape,option);
        if (parcoursFile.size>100) parcoursFile.delete(parcoursFile.keys().next().value);
      }
      history.pushState({coachRoute:route,etape}, '');
    }
    afficherRouteCoach(route, option);
  }
  function afficherRouteCoach(route, option) {
    if (T.onglet === 'photos' && route !== 'photos') window.fermerVisionneuseCoach?.();
    if (T.onglet==='corr') fermerCorrectionsPubliees();
    if (route==='corr') chargerBrouillonsVideo();
    T.onglet = route;
    if (route==='argent') T.argentRef=option?.ref||'';
    T.seanceAlerte=null;
    T.lienFile = option?.origine ? option : null;
    T.lienDossier = option?.dossier ? option : null;
    T.seanceNavigation=option?.seanceNav?option:null;
    T.ouvert = null;
    T.bilanLien = route === 'bilans' ? option : null;
    if (route === 'clients' && option?.ref && contactsCoach().some(c=>c.ref===option.ref)) {
      if (T.sel!==option.ref) { T.fiche=null; T.ong='profil'; T.sectionDossier=''; }
      T.sel=option.ref; T.dossierMasque=false;
      var semaine=window.NK_COACH_DOSSIER.semaine(option.semaine);
      if (semaine!=null) periodesDossier.set(option.ref,semaine);
      try { coachLocal.setItem('nk_coach_sel',T.sel); } catch (_) {}
    }
    if (route==='photos' && T.cl?.clients?.some(c=>c.ref===option?.ref)) T.sel=option.ref;
    if (route==='presentiel' && (option?.dossier||option?.seanceNav)) { T.prSel=option.ref; T.prSeance=option.seance; }
    if (route === 'corr' && option?.id && T.liste?.some(x=>x.id===option.id)) voir(option.id);
    else dessiner();
    window.scrollTo(0,0);
  }
  window.addEventListener('popstate', function (e) {
    if (accesVerifie) afficherRouteCoach(routesCoach.includes(e.state?.coachRoute) ? e.state.coachRoute : 'tableau',parcoursFile.get(e.state?.etape));
  });
  function nav() {
    var n = $('#tabs'), o = T.onglet || 'tableau';
    var alertes = (T.soutien || []).length + (T.at10 || []).filter(g=>window.NK_COACH_ALERTES.trainingAction(g)).length;
    var videos = (T.liste || []).filter(v=>!v.corr && !T.correctionsConfirmees?.has(v.id)).length;
    document.body.dataset.famille = groupesCoach.find(g=>g[3].includes(o))?.[4] || 'accueil';
    n.classList.add('nk-client-tabs');
    var contenu = groupesCoach.map(function (g) {
      var actif = g[3].includes(o), nb = g[0]==='tableau' ? alertes : g[0]==='corr' ? videos : 0;
      return '<button type="button" data-t="'+g[0]+'" data-famille="'+g[4]+'"'+(actif?' class="on" aria-current="page"':'')+'><span class="ic" aria-hidden="true">'+g[1]+'</span>'+g[2]+
        (nb?'<span class="cl-nav-badge" aria-label="'+nb+(g[0]==='corr'?' vidéos':' alertes')+'">'+nb+'</span>':'')+'</button>';
    }).join('');
    if (n.innerHTML !== contenu) {
      var focus = n.contains(document.activeElement) ? document.activeElement?.dataset.t : '';
      n.innerHTML = contenu;
      n.querySelectorAll('button').forEach(function (b) { b.onclick = function () { naviguerCoach(b.dataset.t); }; });
      if (focus) n.querySelector('[data-t="'+focus+'"]')?.focus({preventScroll:true});
    }
    $('#nk-coach-compte').hidden = !accesVerifie;
  }
  function sousNavCoach(route) {
    // Sous-menu réservé aux contenus. Ailleurs, un simple retour vers l’écran principal de la famille.
    if (['contenu','savoir','recettes'].includes(route)) return '<nav class="v4-onglets" aria-label="Contenu">'+[['contenu','Mes stories'],['savoir','Savoir (clients)'],['recettes','Recettes']].map(function (x) {
      return '<button type="button" data-coach-route="'+x[0]+'"'+(x[0]===route?' aria-current="page"':'')+'>'+x[1]+'</button>'; }).join('')+'</nav>';
    var g = groupesCoach.find(function (g) { return g[3].includes(route); });
    return !g || g[0]===route || T.lienFile || T.lienDossier || T.seanceNavigation ? '' : '<button type="button" class="v4-retour" data-coach-route="'+g[0]+'">‹ '+g[2]+'</button>';
  }
function monterParcoursCoach(root,ref,store,access,client,api,actif){
const steps=[
['14 h 30','Contrôler la réception','Une réponse initiale complète, une seule copie au bon nom. Attendre le rapport de la seconde étape. En cas de retard, vérifier les exécutions avant toute relance.'],
['14 h 34','Valider le dossier','Comparer le nom BILAN C5, le profil P10, la durée CONFIG B23 et les photos S0. Vérifier la ligne 2 de Réponses au formulaire 5 et l’absence de données tierces dans les deux feuilles de réponses.'],
['14 h 37','Fixer le départ','ROADMAP E7 doit être un dimanche. Vérifier B15 et la première semaine active. Si le départ tombe en semaine, décider du rattachement avant envoi.'],
['14 h 40','Valider CALCU','C16 à C20, B8 et B9, F9, F10 et F16. Contrôler le poids réel, la stratégie proposée et C24, C25, C27. Stop si E36 ou E43 à E46 sont vides, incohérents ou en erreur. Ne jamais écraser leurs formules.'],
['14 h 45','Personnaliser le training','Comparer jours, durée, matériel, exclusions et priorités. Ajuster exercices, séries, répétitions et repos. Ouvrir les vidéos depuis le téléphone et compléter les liens manquants.'],
['14 h 57','Relire les sept jours','Vérifier PROFIL C16, relire C17 et confirmer les allergies avant toute remise. Examiner chaque ingrédient, allergènes et substitutions, quantités, préférences et jours ON/OFF. Comparer UX68 du plan à E36, écart absolu maximal de 50 kcal/j. Revérifier après tout changement de CALCU.'],
['15 h 07','Revoir la supplémentation','Retirer les entrées héritées et vérifier les quantités. Ne laisser que ce qui est validé pour ce client.'],
['15 h 10','Contrôler les automatismes','Sur la copie, vérifier BILAN F4 et les déclencheurs gererBilanHebdomadaire et traiterClotureTraining. Si absents, vérifier les exécutions avant initialiserBilanHebdomadaire puis installerAutomatisations. Contrôler la bascule Repas, les notifications et AA21:AC21 pour les photos.'],
['15 h 15','Vérifier la confidentialité','Inspecter le partage, les onglets internes et les protections, notamment BILAN P13:S13. Garder le dossier privé. Ne jamais transmettre de feuille de réponses ni de notes coach.'],
['15 h 18','Confirmer le rattachement','Ouvre le classeur ci-dessus et compare le nom et le dossier avec la copie issue du questionnaire.'],
['15 h 21','Contrôler le lien personnel','Vérifie le statut de l’accès. Aucun lien n’est envoyé automatiquement.'],
['15 h 24','Tester côté client','Vérifier identité, S1, accueil, séances et vidéos, sept jours, Tracking, Progression, photos et bilan écrit. Sur un vrai dossier, ne valider aucune série. Bloquer au moindre écart.'],
['15 h 28','Préparer la remise','Confirmer le destinataire et le canal individuel, les dates photos et la première séance. Test fictif sans aucun envoi.']
]

const summary=document.createElement('summary')
const hint=document.createElement('p')
hint.className='lib'
hint.setAttribute('role','status')
summary.textContent='Onboarding · Préparer ce suivi'
root.append(summary,hint)
let busy=false,version=0
async function ouvrir(){
 if(!root.open||busy)return
 if(!actif()){hint.textContent='Connexion complète requise. Utilise la connexion coach sans PIN.';return}
 busy=true
 const generation=++version
 root.replaceChildren(summary,hint)
 hint.textContent='Vérification du classeur…'
 try{
  const info=await api({a:'coach_admin_acces',op:'lire',ref})
  if(!actif())return
  const admin=window.NK_ADMIN_COACH
  const url=window.NK_COACH_DOSSIER.urlClasseur(info.classeur)
  const id=admin.idClasseur(url||'')
  if(!/^[a-z0-9_-]{20,}$/i.test(id)||!info.nom||info.nom.trim().normalize()!==client.nom.trim().normalize()||
     (info.ref!=null&&info.ref!==ref)||(client.classeur&&admin.idClasseur(client.classeur)!==id))throw Error()
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([ref,id,info.nom])))
  if(!actif())return
  const key='nk_rep_onboarding_v3_'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  const dossier=key.slice(-64)
  const remote=async (op,extra={})=>{
    if(!actif()||generation!==version)throw Error()
    const r=await api({a:'coach_onboarding',ref,dossier,op,...extra})
    if(!actif()||generation!==version||!Number.isInteger(r.done)||r.done<0||r.done>steps.length||
       !Number.isSafeInteger(r.revision)||r.revision<0||info.statut!==r.statut)throw Error()
    return r
  }
  let state=await remote('lire')
  const ready=['gere','historique'].includes(info.statut)
  if(state.revision===0){
    const legacy=Number(store.getItem(key)||0)
    if(Number.isInteger(legacy)&&legacy>0&&legacy<=steps.length)
      state=await remote('ecrire',{revision:0,done:ready?legacy:Math.min(legacy,10),importLocal:true})
  }
  let {done,revision}=state
  const synced='Synchronisé · Décoche une étape pour reprendre à cet endroit.'
  const sheet=document.createElement('a')
  sheet.href=url;sheet.rel='noopener noreferrer';sheet.target='_blank';sheet.className='s ad-lien'
  sheet.textContent='Ouvrir le classeur de '+info.nom
  const open=document.createElement('button')
  open.type='button';open.className='s'
  open.textContent=info.statut==='gere'?'Accéder au lien personnel':'Gérer les accès'
  open.onclick=()=>{access.open=true;access.ontoggle?.();access.scrollIntoView()}
  const status=document.createElement('p')
  status.textContent=({gere:'Lien actif et récupérable',historique:'Ancien accès actif, conservé',absent:'Aucun lien actif',revoque:'Accès révoqué. Réactivation manuelle uniquement.'})[info.statut]||'État inconnu'
  root.append(sheet,status,open)
  hint.textContent=synced
  const inputs=[]
  let saving=false,uncertain=false
  const create=document.createElement('button')
  create.type='button';create.className='p';create.textContent='Créer et rattacher le jeton'
  function refresh(){
   summary.textContent='Onboarding · '+done+' / '+steps.length+' · '+(steps[done]?.[1]||'Vérifications terminées')
   inputs.forEach((c,j)=>{c.checked=j<done;c.disabled=uncertain||saving||j>done||(j===10&&!ready)})
   create.disabled=uncertain||saving||done!==10
  }
  steps.forEach(([time,name,desc],i)=>{
    const box=document.createElement('div')
    box.className='ad-ligne'
    const label=document.createElement('label')
    label.className='ad-check'
    const check=document.createElement('input')
    check.type='checkbox'
    inputs.push(check)
    const offset=Number(time.slice(0,2))*60+Number(time.slice(-2))-870
    label.append(check,' +'+offset+' min · '+name)
    const detail=document.createElement('p')
    detail.className='lib';detail.textContent=desc
    box.append(label,detail)
    if(i===10&&info.statut==='absent')box.append(create)
    check.onchange=async()=>{
      if(saving||check.disabled||!actif()||generation!==version)return
      const next=check.checked?i+1:i
      saving=true;writeChanged=true;refresh()
      try{
        hint.textContent='Enregistrement…'
        const r=await remote('ecrire',{revision,done:next})
        done=r.done;revision=r.revision
        hint.textContent=r.conflit?'Parcours modifié ailleurs. Progression actualisée, vérifie avant de continuer.':synced
      }catch{uncertain=true;hint.textContent='Enregistrement non confirmé. Vérification automatique en cours.'}
      finally{saving=false;refresh()}
    }
    root.append(box)
  })
  create.onclick=async()=>{
    if(generation!==version||create.disabled||!actif()||info.statut!=='absent'||!create.isConnected)return
    saving=true;writeChanged=true;refresh()
    try{
      await admin.preparerAcces(api,ref,{id,nom:info.nom},actif)
      if(!actif()||generation!==version)return
      access.open=false
      access.dispatchEvent(new Event('acces-actualiser'))
      await ouvrir()
    }catch{hint.textContent='Accès non confirmé. Vérifie le dossier et ta connexion complète puis rouvre le parcours.'}
    finally{saving=false;refresh()}
  }
  let reading=false,writeChanged=false
  async function actualiser(){
    if(!actif()||!root.open||generation!==version||saving||reading||document.hidden)return
    reading=true;writeChanged=false
    const base=revision
    try{
      const r=await remote('lire')
      if(!saving&&!writeChanged&&base===revision&&r.revision>=revision){
        uncertain=false;done=r.done;revision=r.revision;refresh()
        if(!hint.textContent.startsWith('Parcours modifié'))hint.textContent=synced
      }
    }catch{if(!saving&&generation===version)hint.textContent='Synchronisation interrompue. Rouvre le parcours pour vérifier les accès.'}
    finally{reading=false}
  }
  const timer=setInterval(()=>{
    if(!actif()||!root.open||version!==generation){
      clearInterval(timer)
      document.removeEventListener('visibilitychange',actualiser)
      window.removeEventListener('focus',actualiser)
    }else return actualiser()
  },30000)
  document.addEventListener('visibilitychange',actualiser)
  window.addEventListener('focus',actualiser)
  refresh()
 }catch{
   hint.textContent='Parcours indisponible. Vérifie la connexion complète, le nom, le classeur et le stockage. Ferme puis rouvre cette rubrique.'
 }finally{busy=false}
}
root.ontoggle=ouvrir
}
  function chargerClients() {
    var compte = TOKEN;
    api({ a: 'coach_clients' }).then(function (r) {
      if (compte !== TOKEN) return;
      if (!Array.isArray(r.clients)) throw Error();
      T.cl = r; T.clErreur = false; dessiner();
    }).catch(function () { if (compte === TOKEN) { T.clErreur = true; if (vueFile() || T.onglet==='clients'||T.onglet==='onboarding') dessiner(); } });
  }
  function vueFile() { return T.onglet === 'tableau' || T.onglet === 'suivi'; }
  function modeleFile() {
    var gestion = window.neykraGestionCoach;
    var contacts=contactsCoach();
    var cl=(T.cl||contacts.length)?{...T.cl,clients:contacts}:null;
    return window.NK_COACH_AUJOURDHUI.donnees({...T,cl},gestion.resume());
  }
  function confirmerActionFile(source,id,message) {
    var lien = T.lienFile;
    if (!lien || lien.cle !== window.NK_COACH_AUJOURDHUI.cle(source,id)) return;
    parcoursFile.delete(history.state?.etape);
    var restantes = new Set(modeleFile().lignes.map(l=>l.cle));
    T.selection = lien.suivantes.find(cle=>restantes.has(cle));
    T.messageFile = (message || 'Action traitée.') + (T.selection?' Action suivante sélectionnée.':'');
    T.lienFile = null;
    history.back();
  }
  function ouvrirCibleFile() {
    var lien = T.lienFile;
    if (!lien || T.cibleFile === lien) return;
    var cible;
    if (lien.type === 'messages') cible = [...vue.querySelectorAll('[data-rappel-id]')].find(f=>f.dataset.rappelId===lien.id && f.dataset.sourceRappel===lien.source);
    if (lien.type === 'paiements'&&lien.seance) {
      if(window.neykraGestionCoach.ouvrirEcriture(vue,{type:'seance',ref:lien.ref,seance:lien.seance}))T.cibleFile=lien;
      return;
    }
    if (lien.type === 'paiements') cible = [...vue.querySelectorAll('form[data-date]')].find(f=>f.dataset.id===lien.dossier && f.dataset.date===lien.echeance);
    if (lien.type === 'alertes') cible = [...vue.querySelectorAll('[data-alerte-file]')].find(f=>f.dataset.alerteFile===lien.cle);
    if (!cible) return;
    T.cibleFile = lien;
    if (cible.matches('details')) cible.open = true;
    var groupeRappel=cible.closest('details[data-rappels-groupe]'); if (groupeRappel) groupeRappel.open=true;
    var parent = cible.closest('details.card');
    if (parent) parent.open = true;
    requestAnimationFrame(function () { if (cible.isConnected) cible.scrollIntoView({block:'nearest'}); });
  }
  function ouvrirFiche(ref) {
    if (T.fiche && T.fiche.ref === ref) { T.fiche = null; dessiner(); return; }
    T.fiche = { ref: ref, txt: 'Chargement…' }; dessiner();
    api({ a: 'coach_profil', ref: ref }).then(function (r) { T.fiche = { ref: ref, maj: r.maj, champs: r.champs, jour: r.jour }; dessiner(); })
      .catch(function () { T.fiche = { ref: ref, txt: 'Fiche indisponible pour ce client.' }; dessiner(); });
  }
  function remplirFiche(ref) {
    api({ a: 'coach_profil_remplir', ref: ref, sec: true }).then(function (s) {
      var n = (s.remplis || []).length;
      if (!n) { T.fiche.msg = 'Rien à compléter : toutes les cases utiles sont déjà remplies' + (s.naissance ? '.' : ' (ou aucune réponse au questionnaire).'); dessiner(); return; }
      if (!window.confirm(n + ' case(s) vide(s) de PROFIL vont être complétées depuis le questionnaire. Les cases déjà remplies ne sont jamais modifiées. Continuer ?')) return;
      return api({ a: 'coach_profil_remplir', ref: ref }).then(function () { T.fiche.msg = n + ' case(s) complétée(s).'; chargerClients(); return api({ a: 'coach_profil', ref: ref }).then(function (r) { T.fiche = { ref: ref, maj: r.maj, champs: r.champs, msg: n + ' case(s) complétée(s).' }; dessiner(); }); });
    }).catch(function (e) { T.fiche.msg = (e && e.err === 'REPONSES') ? 'Aucune réponse au questionnaire trouvée dans ce classeur.' : 'Action impossible pour le moment.'; dessiner(); });
  }

  function blocSavoir() {
    if (!T.kn && !T.knCharge && !T.knErr) {
      T.knCharge = true;
      var p1 = Promise.all(['connaissances.json', 'decouvrir.json'].map(function (f) { return fetch(f + '?z=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }); })).then(function (l) { return l[0].concat(l[1]); });
      var p2 = api({ a: 'coach_kn_get' }).then(function (j) { return j.d || {}; }).catch(function () { return null; });
      Promise.all([p1, p2]).then(function (r) {
        T.kn = r[0]; T.knS = r[1] || {}; T.knSErr = (r[1] === null);
        if (!T.knSErr && !Object.keys(T.knS).length) {
          try {
            var lo = JSON.parse(localStorage.getItem('nk_kn_tri') || '{}');
            Object.keys(lo).forEach(function (id) { var q = lo[id] || {}; if (q.s || q.n) { T.knS[id] = { st: q.s === 'x' ? 's' : (q.s || ''), n: q.n || '' }; sauver(id); } });
          } catch (e) {}
        }
        /* Sujets Découvrir en ligne d'office : affichés « Publié » tant que le coach n'a rien changé. */
        T.kn.forEach(function (x) { if (x.v === 1 && !(T.knS[x.id] || {}).st) T.knS[x.id] = Object.assign({}, T.knS[x.id], { st: 'g' }); });
        T.kn = T.kn.filter(function (fiche) { return T.knS[fiche.id]?.st !== 'd'; });
      }).catch(function () { T.knErr = true; }).then(function () { T.knCharge = false; dessiner(); });
    }
    var LAB = { g: 'Publié', m: 'À modifier', s: 'Corbeille' }, COUL = { g: '#22c55e', m: '#f59e0b', s: '#e5484d' };
    function Sx(id) { return (T.knS || {})[id] || {}; }
    function eff(x) { var e = Sx(x.id).ed; if (!e) return x; var o = {}, k; for (k in x) o[k] = x[k]; for (k in e) o[k] = e[k]; return o; }
    function msg(t) { var m = document.getElementById('kn-m'); if (m) m.textContent = t; }
    function sauver(id) {
      var e = T.knS[id];
      if (e && !e.st && !e.n && !e.ed && !e.im) { delete T.knS[id]; e = null; }
      T.knWrites = T.knWrites || {};
      var payload = e ? JSON.parse(JSON.stringify(e)) : null;
      var pending = (T.knWrites[id] || Promise.resolve()).then(function () {
        return api({ a: 'coach_kn_set', id: id, e: payload });
      }).then(function () {
        msg('✔ Enregistré');
        return true;
      }).catch(function () {
        msg('⚠️ Échec de l’enregistrement : réessaie.');
        return false;
      });
      T.knWrites[id] = pending;
      pending.then(function () { if (T.knWrites[id] === pending) delete T.knWrites[id]; });
      return pending;
    }
    function libelleSuppression(st) {
      if (st === 'g') return '🗑️ Retirer des clients';
      if (st === 's') return '↩ Restaurer';
      return LAB.s;
    }
    function majBoutons(d, st) {
      Array.prototype.forEach.call(d.querySelectorAll('[data-s]'), function (b) {
        var on = b.dataset.s === st;
        b.style.background = on ? COUL[b.dataset.s] : '';
        b.style.color = on ? '#000' : '';
        b.setAttribute('aria-pressed',String(on));
        if (b.dataset.s === 's') b.textContent = libelleSuppression(st);
        if (b.dataset.s === 'g') b.textContent = on?'Retirer de la publication':'Publier';
      });
      var p = d.querySelector('[data-pt]'); if (p) p.textContent = st ? LAB[st] : 'À trier';
      var e = d.querySelector('[data-env]'); if (e) e.textContent = st === 'g' ? '· 🟢 envoyé aux clients' : '· non envoyé';
    }
    function majCompteur() { var c = { g: 0, m: 0, s: 0 }, n = (T.kn || []).length; (T.kn || []).forEach(function (x) { var s = Sx(x.id).st; if (c[s] != null) c[s]++; }); var e = document.getElementById('kn-cpt'); if (e) e.textContent = '✅ ' + c.g + ' · ✏️ ' + c.m + ' · 🗑️ ' + c.s + ' · ⚪ ' + (n - c.g - c.m - c.s) + ' non triés'; }
    function dansFiltre(st, filtre, nv, type) {
      if (filtre === 'dc') return type === 'sujet' && st !== 's';
      if (filtre === 'nv') return !st && !!nv;
      if (filtre === '-') return !st;
      return filtre ? st === filtre : st !== 's';
    }
    window.nkTri = function (id, st, el) {
      if (T.knSErr) { msg('⚠️ Le serveur ne répond pas : recharge la page.'); return; }
      T.knTri = T.knTri || {};
      if (T.knVidage || T.knTri[id]) return;
      var e = T.knS[id] = T.knS[id] || {};
      var avant = e.st || '', apres = avant === st ? '' : st;
      if (!apres && avant === 'g' && (T.kn.find(x => x.id === id) || {}).v === 1) apres = 'm';
      var d = el.closest('details');
      if (T.knTm) clearTimeout(T.knTm[id]);
      e.st = apres;
      T.knTri[id] = true;
      majCorbeille();
      var buttons = d ? d.querySelectorAll('button[data-s]') : [];
      Array.prototype.forEach.call(buttons, function (b) { b.disabled = true; });
      return sauver(id).then(function (ok) {
        delete T.knTri[id];
        Array.prototype.forEach.call(buttons, function (b) { b.disabled = false; });
        if (!ok) {
          (T.knS[id] || (T.knS[id] = e)).st = avant;
          majCorbeille();
          return;
        }
        if (d && d.isConnected) {
          if (apres==='m'||avant==='m') {T.knO=d.open?id:null;dessiner();}
          else if (!dansFiltre(apres, T.kns || '', (T.kn.find(x => x.id === id) || {}).nv, (T.kn.find(x => x.id === id) || {}).type)) d.remove();
          else majBoutons(d, apres);
          majCompteur();
          majCorbeille();
        } else if (document.getElementById('kn-f')) dessiner();
        if (apres === 's') msg(avant === 'g' ? '✔ Fiche retirée de Savoir côté client. Tu peux la restaurer dans la corbeille.' : '✔ Fiche déplacée dans la corbeille.');
      });
    };
    function supprimerFiche(bouton) {
      var id = bouton.dataset.knDef;
      if (T.knSErr || T.knVidage || Sx(id).st !== 's' || T.knTri?.[id]) return;
      var fiche = T.kn.find(function (x) { return x.id === id; });
      if (!fiche || !window.confirm('Supprimer définitivement « ' + eff(fiche).t + ' » ? La fiche et ses modifications ne pourront plus être restaurées depuis NEYKRA Coach.')) return;
      T.knTri = T.knTri || {};
      T.knTri[id] = true;
      var champs = Array.from(bouton.closest('details').querySelectorAll('button,textarea,input')).filter(function (x) { return !x.disabled; });
      champs.forEach(function (x) { x.disabled = true; });
      msg('Suppression en cours…');
      return supprimerEnregistre(id).then(function () {
        delete T.knTri[id];
        if (document.getElementById('kn-f')) dessiner();
        msg('Fiche supprimée définitivement.');
      }).catch(function (e) {
        delete T.knTri[id];
        champs.forEach(function (x) { x.disabled = false; });
        if (e?.err === 'FICHE_NON_RETIREE') msg('Le statut de la fiche a changé. Recharge la page puis réessaie.');
        else msg('La suppression n’a pas été confirmée. Réessaie.');
      });
    }
    function supprimerEnregistre(id) {
      var aSauver = T.knTm && T.knTm[id];
      if (aSauver) {
        clearTimeout(aSauver);
        delete T.knTm[id];
        sauver(id);
      }
      return Promise.resolve(T.knWrites?.[id]).then(function () {
        return api({ a: 'coach_kn_set', id: id, e: { st: 'd' } });
      }).then(function () {
        T.knS[id] = { st: 'd' };
        T.kn = T.kn.filter(function (x) { return x.id !== id; });
      });
    }
    function majCorbeille() {
      var nombre = T.kn.filter(function (fiche) { return Sx(fiche.id).st === 's'; }).length;
      var acces = document.querySelector('[data-kn-corbeille]');
      if (acces) acces.textContent = '🗑️ Corbeille (' + nombre + ')';
      var vider = document.querySelector('[data-kn-vider]');
      if (vider) vider.disabled = T.knSErr || T.knVidage || !nombre || Object.keys(T.knTri || {}).length > 0;
    }
    async function viderCorbeille() {
      if (T.knSErr || T.knVidage || Object.keys(T.knTri || {}).length) return;
      T.knVidage = true;
      majCorbeille();
      var resultat = '';
      try {
        var serveur = await api({ a: 'coach_kn_get' });
        var ids = Object.keys(serveur.d || {}).filter(function (id) { return serveur.d[id]?.st === 's'; });
        if (!ids.length) {
          T.knS = serveur.d || {};
          resultat = 'La corbeille est vide.';
          return;
        }
        if (!document.querySelector('[data-kn-vider]') || !window.confirm('Vider la corbeille et supprimer définitivement ses ' + ids.length + ' fiche(s), toutes rubriques confondues ?')) return;
        var supprimees = 0;
        for (var id of ids) {
          msg('Suppression en cours… ' + supprimees + ' / ' + ids.length);
          try { await supprimerEnregistre(id); supprimees++; }
          catch (e) { /* Une fiche non confirmée pourra être reprise. */ }
        }
        var nonConfirmees = ids.length - supprimees;
        resultat = nonConfirmees
          ? supprimees + ' fiche(s) supprimée(s). Suppression non confirmée pour ' + nonConfirmees + ' fiche(s). Actualise avant de réessayer.'
          : 'Corbeille vidée · ' + supprimees + ' fiche(s) supprimée(s).';
      } catch (e) {
        resultat = 'Impossible de vérifier le contenu de la corbeille. Réessaie.';
      } finally {
        T.knVidage = false;
        if (resultat && document.getElementById('kn-f')) {
          T.kn = T.kn.filter(function (fiche) { return Sx(fiche.id).st !== 'd'; });
          dessiner();
          msg(resultat);
        } else if (document.getElementById('kn-f')) majCorbeille();
      }
    }
    window.nkNote = function (id, v) {
      if (T.knSErr || T.knVidage || T.knTri?.[id]) return;
      var e = T.knS[id] = T.knS[id] || {};
      e.n = v;
      T.knTm = T.knTm || {};
      clearTimeout(T.knTm[id]);
      T.knTm[id] = setTimeout(function () { delete T.knTm[id]; sauver(id); }, 900);
    };
    window.nkFiltre = function (v) { T.kns = v; dessiner(); };
    window.nkEd = function (id) { T.knO = id; T.knE = id; dessiner(); };
    window.nkEdAnnuler = function () { T.knE = null; dessiner(); };
    window.nkEdPar = function (el) { var r = el.parentNode; r.parentNode.removeChild(r); };
    function ligne(t) { return '<div style="display:flex;gap:6px;margin:6px 0"><textarea rows="4" class="kn-p" style="flex:1;box-sizing:border-box">' + esc(t) + '</textarea><button class="s" onclick="window.nkEdPar(this)" style="min-height:44px">🗑️</button></div>'; }
    window.nkEdAjout = function (id) { var z = document.getElementById('kn-pp-' + id); if (z) z.insertAdjacentHTML('beforeend', ligne('')); };
    window.nkEdOrig = function (id) { if (T.knSErr) return; var e = T.knS[id]; if (e) delete e.ed; T.knE = null; sauver(id); dessiner(); };
    window.nkEdSave = function (id) {
      if (T.knSErr) { msg('⚠️ Le serveur ne répond pas : recharge la page.'); return; }
      var f = document.getElementById('kn-ed-' + id); if (!f) return;
      var base = (T.kn || []).filter(function (x) { return x.id === id; })[0] || {}, ed = {}, v = function (s) { var e = f.querySelector(s); return e ? e.value.trim() : null; };
      ed.t = v('.kn-t'); if (!ed.t) { msg('Le titre ne peut pas être vide.'); return; }
      if (base.type === 'quiz') {
        ed.q = v('.kn-q'); ed.e = v('.kn-e'); ed.o = Array.prototype.map.call(f.querySelectorAll('.kn-o'), function (i) { return i.value.trim(); });
        var r = f.querySelector('input[name=kn-ok-' + id + ']:checked'); ed.ok = r ? parseInt(r.value, 10) : base.ok;
        if (!ed.q || ed.o.length !== 4 || ed.o.some(function (o) { return !o; })) { msg('Renseigne la question et ses quatre réponses.'); return; }
      } else {
        ed.p = Array.prototype.map.call(f.querySelectorAll('.kn-p'), function (i) { return i.value.trim(); }).filter(function (t) { return t; });
        if (!ed.p.length) { msg('Il faut au moins un paragraphe.'); return; }
        ['a', 'vo', 'c'].forEach(function (k) { var z = v('.kn-' + k); if (z !== null) ed[k] = z; });
      }
      var lk = [], mauvais = false;
      Array.prototype.forEach.call(f.querySelectorAll('.kn-lkr'), function (r) {
        var u = r.querySelector('.kn-lu').value.trim(), l = r.querySelector('.kn-ll').value.trim();
        if (!u) return; if (!/^https?:\/\//i.test(u)) { mauvais = true; return; }
        lk.push({ l: l || 'Acheter', u: u });
      });
      if (mauvais) { msg('Un lien doit commencer par https://'); return; }
      ed.lk = lk;
      var e = T.knS[id] = T.knS[id] || {};
      const avantEd=e.ed, avantSt=e.st;
      if (e.ed && e.ed.iv) ed.iv = e.ed.iv;
      e.ed = ed;
      if (e.st !== 'g') e.st = 'm';
      const boutons=f.querySelectorAll('button');
      boutons.forEach(b=>b.disabled=true);
      sauver(id).then(function(ok){
        boutons.forEach(b=>b.disabled=false);
        if(ok){T.knE=null;dessiner();msg('Fiche enregistrée.');}
        else { e.ed=avantEd; e.st=avantSt; }
      });
    };
    T.imgC = T.imgC || {}; T.imgL = T.imgL || {};
    function setImg(id) {
      var s = T.imgC[id]; if (!s) return;
      var l = document.querySelectorAll('img[data-cimg="' + id + '"]');
      for (var i = 0; i < l.length; i++) { l[i].src = s; l[i].hidden=false; l[i].style.display = 'block'; }
    }
    window.nkImgShow = function (id, d) {
      if (d && !d.open) return; if (!Sx(id).im) return;
      if (T.imgC[id]) { setImg(id); return; } if (T.imgL[id]) return; T.imgL[id] = 1;
      api({ a: 'kn_img', id: id }).then(function (j) { if (j && j.src) { T.imgC[id] = j.src; setImg(id); } }).catch(function () { T.imgL[id] = 0; });
    };
    window.nkImg = function (id, inp) {
      var f = inp.files && inp.files[0]; if (!f) return;
      if (T.knSErr) { msg('⚠️ Le serveur ne répond pas : recharge la page.'); return; }
      var rd = new FileReader();
      rd.onload = function () {
        var im = new Image();
        im.onload = function () {
          var M = 360, sc = Math.min(1, M / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
          var url = c.toDataURL('image/jpeg', 0.82); msg('Envoi de la photo…');
          api({ a: 'coach_kn_img_set', id: id, data: url.split(',')[1] }).then(function (r) {
            if (!r || !r.ok) { msg('⚠️ Photo refusée par le serveur.'); return; }
            var e = T.knS[id] = T.knS[id] || {}; e.im = 1; e.ed = e.ed || {}; e.ed.iv = Date.now();
            T.imgC[id] = url; setImg(id); sauver(id).then(function () { msg('✔ Photo enregistrée'); });
          }).catch(function () { msg('⚠️ Échec de l’envoi de la photo.'); });
        };
        im.onerror = function () { msg('Image illisible.'); };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    };
    window.nkImgDel = function (id) {
      if (T.knSErr) return;
      api({ a: 'coach_kn_img_set', id: id, data: null }).then(function (r) {
        if (!r || !r.ok) { msg('⚠️ Échec.'); return; }
        var e = T.knS[id] = T.knS[id] || {}; e.im = 0; delete T.imgC[id]; sauver(id).then(function () { dessiner(); });
      }).catch(function () { msg('⚠️ Échec.'); });
    };
    function extraEd(b, x) {
      var id = b.id, q = Sx(id), lk = (x.lk || []).slice(0, 3), i;
      while (lk.length < 3) lk.push({ l: '', u: '' });
      var s = '<p class="lib" style="margin:12px 0 2px">🛒 Liens d’achat (vide = pas de bouton) : texte du bouton, puis adresse du lien</p>' +
        lk.map(function (l) { return '<div class="kn-lkr" style="margin:6px 0"><input class="kn-ll" placeholder="Acheter" style="width:100%;box-sizing:border-box;margin:2px 0" value="' + esc(l.l || '') + '"><input class="kn-lu" placeholder="https://…" inputmode="url" style="width:100%;box-sizing:border-box;margin:2px 0" value="' + esc(l.u || '') + '"></div>'; }).join('');
      s += '<p class="lib" style="margin:12px 0 2px">📷 Photo (miniature montrée aux clients)</p><img data-cimg="' + esc(id) + '" alt="" style="display:' + (q.im ? 'block' : 'none') + ';max-width:160px;max-height:160px;border-radius:10px;background:#fff;margin:4px 0"><input type="file" accept="image/*" onchange="window.nkImg(\'' + esc(id) + '\',this)" style="width:100%;margin:4px 0">' +
        (q.im ? '<button class="s" style="width:100%;min-height:44px" onclick="window.nkImgDel(\'' + esc(id) + '\')">🗑️ Retirer la photo</button>' : '');
      if (!q.im) s += illustration(b, 280);
      return s;
    }
    function illustration(b, largeur) {
      if (!/^images\/savoir\/[a-z0-9-]+\.jpg$/.test(b.img || '')) return '';
      return '<img src="' + esc(b.img) + '" alt="' + esc(b.alt || '') + '" loading="lazy" style="display:block;width:100%;max-width:' + largeur + 'px;height:auto;border-radius:10px;margin:10px 0">';
    }
    function vueExtra(b, x) {
      var q = Sx(b.id), s = '';
      if (q.im) s += '<img data-cimg="' + esc(b.id) + '" alt="" style="display:none;max-width:140px;max-height:140px;border-radius:10px;background:#fff;margin:8px 0 0">';
      (x.lk || []).forEach(function (l) { s += '<p class="lib" style="margin:6px 0 0">🛒 ' + esc(l.l || 'Acheter') + ' : <a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer">' + esc(l.u) + '</a></p>'; });
      return s;
    }
    function apercuMobile(id) {
      const b=T.kn.find(x=>x.id===id);
      if(!b)return;
      if(b.type==='sujet'&&window.NK_DECOUVRIR){window.NK_DECOUVRIR.montrer([Object.assign({},b,eff(b))],{apercu:true});return;}
      const x=eff(b), photo=Sx(id).im?'<img data-cimg="'+esc(id)+'" alt="" hidden>':illustration(b,320);
      const etiquette={quiz:'Mini-quiz',citation:'Mindset',astuce:'Astuce',produit:x.r==='Nutrition'?'Complément':'Accessoire'}[x.type];
      const ent='<span class="ck-apercu-rubrique">'+esc(x.r)+(etiquette?' · '+esc(etiquette):'')+'</span>';
      const p=texte=>texte?'<p>'+esc(texte)+'</p>':'';
      const liens=(x.lk||[]).filter(l=>/^https?:\/\//i.test(l?.u||''));
      const achat=liens.map(l=>'<span class="ck-apercu-lien">'+esc(l.l||'Acheter')+'</span>').join('');
      let contenu;
      if(x.type==='quiz'){
        contenu=ent+'<h3>'+esc(x.q)+'</h3>'+x.o.map(o=>'<div class="ck-apercu-reponse">'+esc(o)+'</div>').join('');
      }else if(x.type==='citation'){
        contenu=ent+'<h3>'+esc(x.p[0]||'')+'</h3>'+p(x.a?'— '+x.a:'')+p(x.vo)+p(x.c);
      }else{
        contenu=ent+photo+'<h3>'+esc(x.t)+'</h3><span class="lib">Lecture '+esc(x.min||1)+' min</span>'+x.p.map(p).join('')+achat;
      }
      const dialogue=document.createElement('dialog');
      dialogue.className='ck-apercu-dialogue ad-dialogue';
      dialogue.setAttribute('aria-label','Aperçu mobile');
      dialogue.innerHTML='<header><h2>Aperçu mobile</h2><button class="s" type="button">Fermer</button></header>'+
        '<article class="ck-apercu-mobile">'+contenu+'</article>';
      document.getElementById('vue').append(dialogue);
      const fermer=dialogue.querySelector('button');
      fermer.onclick=()=>dialogue.close();
      dialogue.addEventListener('close',()=>dialogue.remove(),{once:true});
      dialogue.showModal();
      window.nkImgShow(id,dialogue);
    }
    window.nkCopier = function () {
      var L = [];
      (T.kn || []).forEach(function (x) { var q = Sx(x.id); if (q.st || q.n) L.push(x.id + ' : ' + ({ g: 'GARDER', m: 'MODIFIER', s: 'SUPPRIMER' }[q.st] || 'non trié') + (q.n ? ' — ' + q.n : '')); });
      var txt = L.join('\n');
      if (!txt) { msg('Rien à copier : trie d’abord quelques contenus.'); return; }
      var ok = function () { msg('📋 Tri copié (' + L.length + ' lignes).'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok).catch(function () { window.prompt('Copie ce texte :', txt); });
      else window.prompt('Copie ce texte :', txt);
    };
    var h = '<div class="bar"><h1>Savoir</h1></div>';
    if (!T.kn) return h + '<p class="lib">' + (T.knErr ? 'Contenus indisponibles.' : 'Chargement…') + '</p>';
    var rub = {};
    T.kn.forEach(function (x) { rub[x.r] = (rub[x.r] || 0) + 1; });
    var f = T.knf || '', fs = T.kns || '', ty = { citation: '🧠 Citation', article: '📖 Article', quiz: '❓ Quiz', astuce: '💡 Astuce', produit: '🛒 Accessoire', sujet: '✨ Découvrir' };
    h += '<div class="ck-savoir"><section class="ck-fiches" aria-label="Fiches Savoir">'+
      (T.knSErr?'<p class="lib">Le serveur ne répond pas. Recharge la page pour modifier les fiches.</p>':'')+
      '<div class="ck-barre"><label>Chercher une fiche<input type="search" data-kn-recherche placeholder="Titre ou rubrique" value="'+esc(T.knRecherche||'')+'"></label>'+
      '<label>Rubrique<select id="kn-f" class="ph-sel"><option value="">Toutes ('+T.kn.length+')</option>'+
      Object.keys(rub).sort().map(r=>'<option value="'+esc(r)+'"'+(f===r?' selected':'')+'>'+esc(r)+' ('+rub[r]+')</option>').join('')+
      '</select></label><label>Statut<select class="ph-sel" onchange="window.nkFiltre(this.value)">'+
      [['','Fiches actives'],['m','À modifier'],['nv','Nouvelles à relire'],['-','À trier'],['g','Publiées'],['dc','Découvrir'],['s','Corbeille']].map(o=>'<option value="'+o[0]+'"'+(fs===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+
      '</select></label></div><div class="ck-toolbar"><p class="lib" id="kn-cpt"></p>'+
      '<button type="button" class="s" data-kn-corbeille aria-pressed="'+(fs==='s')+'">Corbeille</button>'+
      (fs==='s'?'<button type="button" class="s" data-kn-vider>Vider la corbeille</button>':'')+
      '<button class="s" onclick="window.nkCopier()">Copier mon tri</button></div><p class="lib" id="kn-m" role="status"></p>'+
      '<div class="ck-fiches-liste" role="region" aria-label="Liste des fiches" tabindex="0"><p class="lib" data-kn-vide hidden>Aucune fiche trouvée.</p>';
    T.kn.filter(x=>(!f||x.r===f)&&dansFiltre(Sx(x.id).st||'',fs,x.nv,x.type))
      .sort((a,b)=>Number(Sx(b.id).st==='m')-Number(Sx(a.id).st==='m')).forEach(function(b){
      var x = eff(b), q = Sx(b.id), ouvert = T.knO === b.id, edition = T.knE === b.id, corps;
      if (edition) {
        var lf = 'width:100%;box-sizing:border-box;margin:4px 0';
        corps = '<div id="kn-ed-' + esc(b.id) + '"><p class="lib" style="margin:10px 0 2px">Titre</p><input class="kn-t" style="' + lf + '" value="' + esc(x.t) + '">';
        if (b.type === 'quiz') {
          corps += '<p class="lib" style="margin:8px 0 2px">Question</p><textarea class="kn-q" rows="3" style="' + lf + '">' + esc(x.q) + '</textarea><p class="lib" style="margin:8px 0 2px">Réponses (coche la bonne)</p>' +
            x.o.map(function (o, k) { return '<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><input type="radio" name="kn-ok-' + esc(b.id) + '" value="' + k + '"' + (k === x.ok ? ' checked' : '') + ' style="width:22px;height:22px"><input class="kn-o" style="flex:1;box-sizing:border-box" value="' + esc(o) + '"></div>'; }).join('') +
            '<p class="lib" style="margin:8px 0 2px">Explication</p><textarea class="kn-e" rows="4" style="' + lf + '">' + esc(x.e) + '</textarea>';
        } else {
          corps += '<p class="lib" style="margin:8px 0 2px">Paragraphes (🗑️ pour en supprimer un)</p><div id="kn-pp-' + esc(b.id) + '">' + (x.p || []).map(ligne).join('') + '</div><button class="s" style="width:100%;min-height:44px" onclick="window.nkEdAjout(\'' + esc(b.id) + '\')">➕ Ajouter un paragraphe</button>';
          if (b.a != null || x.a != null) corps += '<p class="lib" style="margin:8px 0 2px">Auteur</p><input class="kn-a" style="' + lf + '" value="' + esc(x.a || '') + '"><p class="lib" style="margin:8px 0 2px">Texte original</p><textarea class="kn-vo" rows="3" style="' + lf + '">' + esc(x.vo || '') + '</textarea><p class="lib" style="margin:8px 0 2px">Commentaire</p><textarea class="kn-c" rows="3" style="' + lf + '">' + esc(x.c || '') + '</textarea>';
        }
        corps += extraEd(b, x);
        corps += '<div style="display:flex;gap:6px;margin-top:12px"><button class="p" style="flex:2;min-height:44px" onclick="window.nkEdSave(\'' + esc(b.id) + '\')">💾 Enregistrer</button><button class="s" style="flex:1;min-height:44px" onclick="window.nkEdAnnuler()">Annuler</button></div>' +
          (q.ed ? '<button class="s" style="width:100%;min-height:44px;margin-top:6px" onclick="window.nkEdOrig(\'' + esc(b.id) + '\')">↩️ Revenir au texte original</button>' : '') + '</div>';
      } else {
        corps = b.type === 'quiz' ? '<p style="margin:8px 0"><b>' + esc(x.q) + '</b></p><ol type="A" style="margin:0 0 8px;padding-left:22px">' + x.o.map(function (o, k) { return '<li style="margin:3px 0' + (k === x.ok ? ';font-weight:800;color:#4ade80' : '') + '">' + esc(o) + '</li>'; }).join('') + '</ol><p style="margin:0">' + esc(x.e) + '</p>'
          : (x.p || []).map(function (t) { return '<p style="margin:8px 0 0;white-space:pre-line">' + esc(t) + '</p>'; }).join('') + (x.a ? '<p style="margin:8px 0 0;font-weight:700">— ' + esc(x.a) + '</p>' : '') + (x.vo ? '<p class="lib" style="margin:4px 0 0;font-style:italic">' + esc(x.vo) + '</p>' : '') + (x.c ? '<p class="lib" style="margin:8px 0 0">Commentaire : ' + esc(x.c) + '</p>' : '');
      }
      if (!edition) corps = (q.im ? '' : illustration(b, 480)) + corps + vueExtra(b, x);
      var src = (b.s || []).length ? '<p class="lib" style="margin:10px 0 0">Sources (non visibles par les clients) : ' + b.s.map(esc).join(' · ') + '</p>' : '';
      var btn = '<button type="button" class="s" data-kn-apercu="'+esc(b.id)+'">Aperçu mobile</button>'+
        '<button class="s" data-s="g" onclick="window.nkTri(\'' + esc(b.id) + '\',\'g\',this)" style="flex:1;min-height:44px;padding:4px' + (q.st === 'g' ? ';background:' + COUL.g + ';color:#000' : '') + '">' + (q.st==='g'?'Retirer de la publication':'Publier') + '</button>' +
        '<button class="s" onclick="window.nkEd(\'' + esc(b.id) + '\')" style="flex:1;min-height:44px;padding:4px">✏️ Modifier</button>' +
        '<button class="s" data-s="s" onclick="window.nkTri(\'' + esc(b.id) + '\',\'s\',this)" style="flex:1;min-height:44px;padding:4px' + (q.st === 's' ? ';background:' + COUL.s + ';color:#000' : '') + '">' + libelleSuppression(q.st) + '</button>';
      if(q.st!=='g'&&q.st!=='s')btn+='<button type="button" class="s" data-s="m" onclick="window.nkTri(\''+esc(b.id)+'\',\'m\',this)">'+(q.st==='m'?'Enlever la priorité':'Marquer à modifier')+'</button>';
      if (q.st === 's') btn += '<button type="button" class="s" data-kn-def="' + esc(b.id) + '" style="min-height:44px;color:#ff9999;border-color:#e5484d">Supprimer définitivement</button>';
      h += '<details class="ck-fiche" data-kid="'+esc(b.id)+'" data-kn-index="'+esc(x.t+' '+b.r)+'" ontoggle="window.nkImgShow(\''+esc(b.id)+'\',this)"'+(ouvert?' open':'')+
        '><summary><strong>'+esc(x.t)+'</strong><span class="lib">'+esc(b.r)+' · '+(ty[b.type]||esc(b.type))+'</span><span class="ck-etat" data-pt>'+esc(q.st?LAB[q.st]:'À trier')+'</span></summary>'+corps + (edition ? '' : src +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">' + btn + '</div><textarea rows="2" placeholder="Ta remarque (ce qui ne va pas, ce qu’il faut changer)" oninput="window.nkNote(\'' + esc(b.id) + '\',this.value)" style="width:100%;margin-top:8px;box-sizing:border-box">' + esc(q.n || '') + '</textarea>') + '</details>';
    });
    h+='</div></section><aside class="card ck-modeles"><h2>Conseils réutilisables</h2>'+window.NK_COACH_CONSEILS.afficher(esc)+'</aside></div>';
    setTimeout(function () {
      const liste=document.querySelector('.ck-fiches-liste');
      const recherche=document.querySelector('[data-kn-recherche]');
      if(!liste||!recherche)return;
      function filtrer(){
        const cle=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
        const q=cle(recherche.value.trim());
        let trouves=0;
        liste.querySelectorAll('[data-kn-index]').forEach(f=>{f.hidden=!cle(f.dataset.knIndex).includes(q);if(!f.hidden)trouves++;});
        liste.querySelector('[data-kn-vide]').hidden=trouves>0;
      }
      recherche.oninput=()=>{T.knRecherche=recherche.value;filtrer();};
      filtrer();
      liste.querySelectorAll('[data-kn-apercu]').forEach(b=>{b.onclick=()=>apercuMobile(b.dataset.knApercu);});
      majCompteur();
      majCorbeille();
      var acces = document.querySelector('[data-kn-corbeille]');
      var vider = document.querySelector('[data-kn-vider]');
      if (acces) acces.onclick = function () { T.knf = ''; window.nkFiltre('s'); };
      if (vider) vider.onclick = viderCorbeille;
      document.querySelectorAll('[data-kn-def]').forEach(function (b) { b.onclick = function () { supprimerFiche(b); }; });
    }, 0);
    setTimeout(function () { Array.prototype.forEach.call(document.querySelectorAll('details[data-kid][open]'), function (d) { window.nkImgShow(d.dataset.kid, d); }); }, 0);
    return h;
  }
  function blocTableau(route) {
    return '<section class="nk-jour"><header class="nk-jour-entete"><h1>'+(route==='suivi'?'File de suivi':'Aujourd’hui')+'</h1>'+
      '<label>Rechercher un client <input type="search" placeholder="Nom du client"></label></header>'+
      '<div data-clients hidden></div><div class="nk-jour-tuiles" data-tuiles aria-label="Filtrer les actions"></div>'+
      '<div class="nk-jour-contenu"><section class="nk-jour-file" aria-label="Actions à traiter">'+
      '<header class="nk-jour-file-entete"><h2>À traiter <span data-total></span></h2><div class="nk-file-actions"><button class="s" type="button" data-rappels-file>Tâches et formulaires</button><button class="s" type="button" data-tout>Tout afficher</button></div></header>'+
      '<div class="nk-jour-table"><table><thead><tr><th scope="col">Client</th><th scope="col">Action</th><th scope="col">Priorité</th><th scope="col">Statut</th></tr></thead><tbody></tbody></table></div></section>'+
      '<aside data-action-detail aria-label="Détail de l’action" aria-live="polite"></aside></div>'+
      '<div class="nk-sources"><p class="lib" data-etat-jour role="status"></p><details data-etat-sources><summary>État des sources</summary><ul data-sources></ul></details>'+
      '<button class="s" type="button" data-reessayer>Actualiser les sources</button></div></section>';
  }
  function chargerBilansAccueil() {
    const clients = T.cl?.clients;
    if (!clients || T.bilanResumeReq || (T.bilansAccueil && Date.now()-T.bilansAccueil.date<60000)) return;
    const compte = TOKEN;
    const lignes = [], precedent = T.bilansAccueil?.lignes || [];
    const edition = T.bilanEdition;
    let index = 0, partiel = false;
    function incomplet(c) { partiel = true; lignes.push(...precedent.filter(l=>l.ref===c.ref)); }
    async function lire() {
      while (index < clients.length && compte===TOKEN) {
        const c = clients[index++];
        try {
          const retour = await api({a:'coach_bilans',op:'lire',ref:c.ref});
          if (!Array.isArray(retour.bilans)) { incomplet(c); continue; }
          window.NK_BILANS_COACH.uniques(retour.bilans).filter(b=>b.statut!=='termine').forEach(b=>lignes.push(window.NK_COACH_AUJOURDHUI.ligneBilan(c,b)));
        } catch (_) { incomplet(c); }
      }
    }
    T.bilanResumeReq = Promise.all(Array.from({length:Math.min(3,clients.length)},lire)).then(function () {
      if (compte !== TOKEN || edition !== T.bilanEdition) return;
      T.bilansAccueil = {date:Date.now(),partiel,lignes:partiel&&!lignes.length?undefined:lignes.sort((a,b)=>a.nom.localeCompare(b.nom,'fr')||b.semaine-a.semaine)};
    }).finally(function () { T.bilanResumeReq=null; if (compte===TOKEN && vueFile()) { if (edition!==T.bilanEdition) chargerBilansAccueil(); dessiner(); } });
  }
  function chargerPhotosAccueil(force) {
    const clients = T.cl?.clients;
    if (!clients || !window.NK_COACH_PHOTOS || T.photosResumeReq ||
        (!force && T.photosAccueil && Date.now()-T.photosAccueil.date < 120000)) return;
    const compte = TOKEN, session = sessionCoach, demande = {};
    T.photosResumeReq = demande;
    const courant = () => accesVerifie && compte === TOKEN && session === sessionCoach && T.photosResumeReq === demande;
    const lignes = [];
    let index = 0, partiel = false, lectures = 0;
    async function lire() {
      while (index < clients.length && courant()) {
        const c = clients[index++];
        try {
          const r = await api({a:'coach_photos_suivi',ref:c.ref});
          if (!Array.isArray(r.jalons)) throw Error('Calendrier indisponible');
          partiel ||= Boolean(r.partiel);
          lectures++;
          lignes.push(...window.NK_COACH_PHOTOS.actions(c,r.jalons));
        } catch (_) { partiel = true; }
      }
    }
    Promise.all(Array.from({length:Math.min(3,clients.length)},lire)).then(() => {
      if (!courant()) return;
      T.photosAccueil = {date:Date.now(),partiel,lignes:lectures || !clients.length ? lignes : undefined};
      T.photosResumeReq = null;
      if (vueFile()) dessiner();
    });
  }
  function lierTableau() {
    var accueil = window.NK_COACH_AUJOURDHUI;
    var gestion = window.neykraGestionCoach;
    var zone = vue.querySelector('.nk-jour');
    T.gestionErreur = gestion.erreurConnexion();
    accueil.lier(zone,modeleFile(),T,esc,function (ligne,suivantes) {
      T.messageFile = '';
      if (ligne.type==='alertes' && T.cl?.clients?.some(c=>c.ref===ligne.ref)) {
        naviguerCoach('clients',{...ligne,suivantes,origine:T.onglet});
      } else if (ligne.cle) naviguerCoach(ligne.type,{...ligne,suivantes,origine:T.onglet});
      else naviguerCoach(ligne.type,ligne.depuisFile?{...ligne,origine:T.onglet}:ligne);
    },function () {
      if (T.bilansAccueil) T.bilansAccueil.date = 0;
      charger(); chargerBilansAccueil(); chargerPhotosAccueil(true); actualiserAlertesTraining(true); actualiserSoutien();
      gestion.connecter(api,dessiner,true);
    });
    gestion.connecter(api,dessiner);
    chargerBilansAccueil();
    chargerPhotosAccueil();
  }
  function lierAccueilV4() {
    var gestion = window.neykraGestionCoach;
    T.gestionErreur = gestion.erreurConnexion();
    window.NK_V4.lierAccueil(vue,modeleFile(),{esc,redessiner:dessiner,route:naviguerCoach,
      ouvrir:function (ligne,suivantes) {
        T.messageFile = '';
        if (ligne.type==='alertes' && T.cl?.clients?.some(c=>c.ref===ligne.ref)) naviguerCoach('clients',{...ligne,suivantes,origine:T.onglet});
        else naviguerCoach(ligne.type,{...ligne,suivantes,origine:T.onglet});
      },
      actualiser:function () {
        if (T.bilansAccueil) T.bilansAccueil.date = 0;
        charger(); chargerClients(); chargerBilansAccueil(); chargerPhotosAccueil(true); actualiserAlertesTraining(true); actualiserSoutien();
        gestion.connecter(api,dessiner,true);
      }});
    gestion.connecter(api,dessiner);
    chargerBilansAccueil();
    chargerPhotosAccueil();
  }
  function bilanConfirme(client,bilan) {
    T.bilanEdition = (T.bilanEdition || 0)+1;
    var ligne = window.NK_COACH_AUJOURDHUI.ligneBilan(client,bilan);
    if (T.bilansAccueil) {
      T.bilansAccueil.lignes = (T.bilansAccueil.lignes || []).filter(l=>l.id!==ligne.id);
      if (bilan.statut!=='termine') T.bilansAccueil.lignes.push(ligne);
    }
    if (bilan.statut==='termine') confirmerActionFile('bilans',ligne.id);
  }
  function correctionConfirmee(id) {
    effacerBrouillonVideo(id);
    var video = T.liste?.find(v=>v.id===id);
    if (video && !video.corr) {
      T.correctionsConfirmees = new Set([...(T.correctionsConfirmees || []),id]);
      // Le lien de correction est relu par charger(), sans exposer de référence supplémentaire.
      confirmerActionFile('corr',id);
    }
    charger();
  }
  function nkRenderBoard(host) {
    const clients=(T.cl?.clients||[]).filter(c=>c.ref&&c.nom);
    const key=JSON.stringify(clients.map(c=>[c.ref,c.nom]));
    if(T.board && T.board.key===key && T.board.account===TOKEN && clients.length){
      host.append(T.board.node);return;
    }
    const node=document.createElement('div'), state=T.board={node,key,account:TOKEN};
    host.append(node);
    const e=x=>esc(String(x??'')), v=(x,u='')=>x==null||x===''?'—':e(typeof x==='number'?x.toLocaleString('fr-FR',{maximumFractionDigits:1}):x)+u;
    node.innerHTML=`<div class="obtop"><strong>Onboarding</strong><select aria-label="Client"><option value="">Choisir un client</option>${clients.map(c=>'<option value="'+e(c.ref)+'">'+e(c.nom)+'</option>').join('')}</select><button type="button" aria-label="Actualiser la fiche">↻</button></div><div class="obout" aria-live="polite"></div>`;
    const sel=node.querySelector('select'),out=node.querySelector('.obout');
    out.textContent=clients.length?'Sélectionne un client pour consulter son suivi.':T.clErreur?'Chargement impossible. Réessaie.':T.cl?'Aucun client disponible.':'Chargement des clients…';
    node.querySelector('button').onclick=()=>sel.value?sel.onchange():chargerClients();
    sel.onchange=async()=>{
      const ref=sel.value,request=state.request={},ok=()=>T.board===state&&request===state.request&&TOKEN===state.account&&accesVerifie;
      out.textContent=ref?'Lecture du suivi…':'';
      if(!ref)return;
      try{
        const {fiche:d}=await api({a:'coach_onboarding',ref,op:'fiche'});
        if(!ok())return;
        if(!d)throw Error();
        const link=(title,k,range='')=>/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\/edit$/.test(d.url)&&Number.isInteger(d.ids[k])?`<a target="_blank" rel="noopener noreferrer" href="${d.url}#gid=${d.ids[k]}${range}">${e(title)} ↗</a>`:e(title);
        const delta=d.goal&&d.w?d.goal-d.w:null,diff=d.kcal&&d.tdee?d.kcal-d.tdee:null;
        const row=(a,b)=>'<div class="obr"><span>'+a+'</span><b>'+b+'</b></div>';
        const poses={face:'Face',dos:'Dos',profil:'Profil',bras:'Bras tendus'};
        out.innerHTML=`
        <div class="obhead"><div><strong>${v(d.name)}</strong><small>${[v(d.sex),v(d.age,' ans'),v(d.height,' cm'),v(d.experience)].join(' · ')}</small></div>
        <div><small>Début souhaité</small>${v(d.start)}</div>
        <div><small>${v(d.objective)}</small>${v(d.w,' kg')} → ${v(d.goal,' kg')} <b>${delta>0?'+':''}${v(delta,' kg')}</b></div>
        <button type="button">Copier le lien client</button></div>
        <div class="obgrid">
        <article><h3>${link('Énergie quotidienne','CALCU')}</h3>${row('Dépense estimée',v(d.tdee,' kcal'))}${row('Apport moyen',v(d.kcal,' kcal'))}${row(diff<0?'Déficit':diff>0?'Surplus':'Écart quotidien',v(diff,' kcal'))}</article>
        <article><h3>Répartition · ${v(d.nb,' repas')}</h3><div class="obmac">${['Protéines','Glucides','Lipides'].map((l,i)=>'<div><small>'+l+'</small>'+v([d.p,d.g,d.l][i],' g')+'</div>').join('')}</div>${row('Fibres',v(d.fib,' g'))}</article>
        <article><h3>${link('Activité sur 7 jours','ROADMAP')}</h3>${row(d.steps?v(d.steps/7,' pas / jour'):'Pas',v(d.steps,' pas'))}${row('Équivalent estimé',v(d.energy,' kcal'))}<b>${d.steps&&d.energy?v(d.steps/2,' pas')+' + '+v(Math.round(d.energy/2),' kcal d’activité'):'—'}</b></article></div>
        <div class="obtrain"><article>${link('Training','🏋️TRAINING')}<small>${d.sessions.length} séance(s)</small></article>${d.sessions.map((s,i)=>`<article><small>Séance 0${i+1}</small>${link(s.name,'🏋️TRAINING','&range=T'+Number(s.row))}<details><summary>Exercices</summary>${s.items.map(e).join('<br>')||'—'}</details></article>`).join('')}</div>
        <div class="obgrid obmid"><article><h3>Priorités musculaires</h3>${d.focus.map(f=>row('Focus '+e(f[0]),v(f[1]))).join('')||'—'}<small>Lieu</small>${v(d.place)}</article>
        <article><h3>${link('Plan alimentaire','🍽️ PLAN ALIM 7J')} · ${d.recipes.length} recettes</h3><div class="obfood">${d.recipes.map(t=>`<div><img alt="" src="assets/recettes/rec08/${Number(t.id)}-480.webp"><span>${e(t.name)}</span><b>×${e(t.count)}</b></div>`).join('')||'Aucune recette identifiée'}</div><small>Sur 7 jours, hors assemblages libres</small></article>
        <article><h3>${link('Photos de départ','📸PHOTOS '+(d.sex==='Femme'?'F':'H'))} · S0</h3><div class="obphotos">${Object.entries(poses).map(([p,l])=>'<div><div data-obpose="'+p+'">—</div><small>'+l+'</small></div>').join('')}</div></article></div>
        <article class="obmeasure"><strong>Mensurations S0</strong>${d.sizes.map(m=>row(e(m[0]),v(m[1],' cm'))).join('')||'—'}</article>
        <div class="obnotes">${['Blessures et suivi','Allergies et intolérances','Cardio','Horaires de travail'].map((l,i)=>'<article><small>'+l+'</small>'+v([d.care,d.allergy,d.cardio,d.hours][i])+'</article>').join('')}</div>`;
        out.querySelectorAll('img').forEach(im=>im.onerror=()=>im.remove());
        const copy=out.querySelector('button');
        copy.onclick=async()=>{
          copy.disabled=true;
          try{
            const r=await api({a:'coach_admin_acces',op:'reveler',ref});
            if(!ok()||!node.isConnected)return;
            if(!r.url?.startsWith('https://zerotoprimeshape-art.github.io/NEYKRA/#k='))throw Error();
            const lien=new URL(r.url);
            if(!/^#k=[a-zA-Z0-9]{32,128}$/.test(lien.hash))throw Error();
            lien.searchParams.set('client',Date.now().toString(36));
            await navigator.clipboard.writeText(lien.href);copy.textContent='Lien copié ✓';
          }catch{copy.textContent='Copie impossible · Réessayer'}finally{copy.disabled=false}
        };
        const validImage=data=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(data);
        const missing=[];
        for(const pose of Object.keys(poses)){
          const data=d.portraits?.[pose];
          if(!validImage(data)){missing.push(pose);continue}
          const im=new Image();im.alt=poses[pose];im.src=data;out.querySelector('[data-obpose="'+pose+'"]').replaceChildren(im);
        }
        if(!missing.length)return;
        const {photos=[]}=await api({a:'coach_photos',ref}).catch(()=>({}));
        for(const pose of missing){
          if(!ok())return;
          const p=photos.find(x=>String(x.jalon)==='0'&&x.pose===pose);
          if(!p)continue;
          try{
            const {data}=await api({a:'coach_photo_donnee',ref,id:p.id});
            if(!ok())return;
            if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(data)){
              const im=new Image();im.alt=poses[pose];im.src=data;out.querySelector('[data-obpose="'+pose+'"]').replaceChildren(im);
            }
          }catch{}
        }
      }catch{if(ok())out.textContent='Fiche indisponible. Vérifie le classeur du client ou réessaie avec ↻.'}
    };
  }

  function dessiner() {
    if (!TOKEN || !accesVerifie) return;
    var l = T.liste;
    var dossierRef=T.lienDossier?.ref;
    var cibleLiaison=contactsCoach().find(c=>c.ref===dossierRef);
    if (T.onglet==='corr' && dossierRef && l) l=l.filter(v=>window.NK_COACH_DOSSIER.refVideo(v,contactsCoach())===dossierRef);
    var o = T.onglet || (T.onglet = location.hash==='#onboarding'?'onboarding':'tableau'), h = '';
    if (o === 'tableau') h = window.NK_V4.accueil(esc,modeleFile(),{anniversaires:(T.cl?.aujourdhui||[]).concat(T.cl?.semaine||[])});
    else if (o === 'onboarding') h='<section id="nkboard"></section>';
    else if (o === 'suivi') h=blocTableau(o);
    else if (o === 'argent') h = window.NK_ARGENT.afficher(esc,contactsCoach(),T.argentRef);
    else if (o === 'contenu') h = window.NK_CONTENU.afficher(esc);
    else if (o === 'photos') h = blocPhotos(); else if (o === 'clients') h = blocClients(); else if (o === 'savoir') h = blocSavoir();
    else if (o === 'recettes') h = '<h1>Recettes de la communauté</h1><div id="nk-rc-coach"></div>';
    else if (o === 'presentiel') h = blocPresentiel();
    else if (o === 'securite') h = (pinEnabled()?'<div id="nk-pin-management"></div>':'')+window.NK_SECURITE_COACH.afficher(accesVerifie);
    else if (o === 'messages') h = window.neykraGestionCoach.messages(esc,dossierRef)+
      (cibleLiaison?.enLigne?window.neykraGestionCoach.questionnaire(cibleLiaison,esc):'');
    else if (o === 'alertes') h = '<h1>Alertes</h1><section id="nk-soutien" class="card"><h2>Signalements privés</h2><p class="lib" role="status">Chargement…</p><div data-alertes></div></section>'+
      '<section id="nk-alertes-training" class="card"><h2>Stagnations à vérifier</h2><p class="lib" role="status">Chargement…</p><div data-training-alertes></div><button class="s" type="button" data-actualiser-training>Actualiser</button></section>';
    else if (o === 'bilans') h = '<div class="bar"><h1>Bilans à réaliser</h1><button class="s" type="button" id="cl-retour">Retour aux clients</button></div><div id="nk-bilans-coach"></div>';
    else if (o === 'paiements') h = window.neykraGestionCoach.paiements(contactsCoach(), esc,dossierRef,T.paiementRef,T.seanceNavigation?.journal?T.seanceNavigation:null);
    else h += '<div class="bar"><h1>🎥 Corrections vidéo</h1>' + (T.ouvert ? '<button class="s" data-fermer="1" style="min-height:44px">← Retour</button>' : '') + '<button class="s" id="rafr" style="min-height:44px">Actualiser</button></div>';
    if (o !== 'corr') { /* autre onglet */ } else if (l == null) h += '<div class="vide">' + (T.charge ? 'Chargement…' : 'Liste indisponible.') + '</div>';
    else {
      const g = window.NK_COACH_CORRECTIONS.groupes(l,T.brouillonsVideo || {});
      const sections=[['recues','Vidéos reçues'],['brouillons','Brouillons'],['publiees','Corrections publiées']];
      h+='<div class="nk-corr-groupes">'+sections.map(([cle,titre])=>{
        const lignes=g[cle];
        return '<section aria-label="'+titre+'"><h2>'+titre+' ('+lignes.length+')</h2>'+
          (lignes.length?lignes.map(carte).join(''):'<p class="lib">Aucune vidéo.</p>')+'</section>';
      }).join('')+'</div>';
    }
    var anciennesTuiles = $('#cl-tuiles');
    var ouvertes = anciennesTuiles && anciennesTuiles.dataset.ref === T.sel
      ? Array.from(anciennesTuiles.querySelectorAll(':scope > details[data-cl-tuile][open]'), function (d) { return d.dataset.clTuile; })
      : [];
    var boutonActif = vue.contains(document.activeElement) ? document.activeElement?.dataset.coachRoute : null;
    var champActif = document.activeElement?.matches('.nk-jour input[type=search]');
    var rechercheDossierActive=document.activeElement?.matches('[data-dossier-recherche]');
    var tableAvant = vue.querySelector('.nk-jour-table');
    if (tableAvant) T.positionFile = tableAvant.scrollTop;
    var sourcesOuvertes = vue.querySelector('[data-etat-sources]')?.open;
    if (sourcesOuvertes !== undefined) T.sourcesOuvertes = sourcesOuvertes;
    var aDossier = T.lienFile?.ref && o!=='clients' && contactsCoach().some(c=>c.ref===T.lienFile.ref);
    var repereDossier = T.lienDossier && cibleLiaison
      ? '<div class="cl-dossier-retour"><button class="s" type="button" data-retour-dossier>Retour au dossier</button><span class="lib">'+esc(cibleLiaison.nom)+'</span></div>' : '';
    vue.innerHTML = sousNavCoach(o) + repereDossier +
      (aDossier?'<button type="button" class="s nk-retour-file" data-dossier-depuis-action>Ouvrir la fiche client</button>':'') +
      (T.lienFile||T.seanceNavigation?'<button type="button" class="s nk-retour-file" data-retour-file>'+(T.seanceNavigation?'Retour':'Retour à la file')+'</button>':'') + h;
    if(o==='onboarding')nkRenderBoard(vue.querySelector('#nkboard'));else T.board=null;
    var retourFile = vue.querySelector('[data-retour-file]');
    if (retourFile) retourFile.onclick = function () { history.back(); };
    var retourDossier=vue.querySelector('[data-retour-dossier]');
    if (retourDossier) retourDossier.onclick=function () { history.back(); };
    var ficheAction=vue.querySelector('[data-dossier-depuis-action]');
    if (ficheAction) ficheAction.onclick=function () { naviguerCoach('clients',{ref:T.lienFile.ref,semaine:T.lienFile.semaine,origine:T.onglet}); };
    vue.querySelectorAll('#cl-tuiles > details[data-cl-tuile]').forEach(function (d) {
      if (ouvertes.includes(d.dataset.clTuile)) d.open = true;
    });
    vue.querySelectorAll('[data-coach-route]').forEach(function (b) { b.onclick = function () { naviguerCoach(b.dataset.coachRoute); }; });
    nav();
    if (boutonActif) vue.querySelector('[data-coach-route="'+boutonActif+'"]')?.focus({preventScroll:true});
    if (o === 'tableau') lierAccueilV4();
    if (o === 'argent' || o === 'contenu') window.neykraGestionCoach.connecter(api,dessiner);
    if (o === 'argent') window.NK_ARGENT.lier(vue,{ref:T.argentRef,redessiner:dessiner,detail:function () { naviguerCoach('paiements',{detail:true}); }});
    if (o === 'contenu') window.NK_CONTENU.lier(vue,{esc,api,redessiner:dessiner,photos:function () { naviguerCoach('photos'); }});
    if (o === 'suivi') {
      lierTableau();
      vue.querySelector('[data-rappels-file]').onclick=function () { naviguerCoach('messages',{origine:T.onglet}); };
      vue.querySelector('[data-etat-sources]').open = !!T.sourcesOuvertes;
      var table = vue.querySelector('.nk-jour-table');
      table.scrollTop = T.positionFile || 0;
      if (T.messageFile) {
        var selection = table.querySelector('[aria-pressed=true]');
        if (selection) { selection.focus({preventScroll:true}); selection.closest('tr').scrollIntoView({block:'nearest'}); }
      }
      if (champActif) vue.querySelector('input[type=search]').focus({preventScroll:true});
    }
    if (o === 'alertes') {
      vue.querySelector('[data-actualiser-training]').onclick = function () { actualiserAlertesTraining(true); actualiserSoutien(); };
      resumeAlertes(); actualiserSoutien(); actualiserAlertesTraining();
    }
    if (o === 'bilans') {
      $('#cl-retour').onclick = function () { if (T.lienDossier) history.back(); else naviguerCoach('clients'); };
      window.NK_BILANS_COACH.lier($('#nk-bilans-coach'),T.cl?.clients,api,esc,T.bilanLien,bilanConfirme,T.brouillonsBilans ||= new Map(),decisionDepuis);
    }
    var ouvrirBilans = $('#cl-ouvrir-bilans');
    if (ouvrirBilans) ouvrirBilans.onclick = function () { naviguerCoach('bilans',{dossier:true,ref:T.sel,semaine:periodesDossier.get(T.sel)}); };
    if (o === 'securite' && accesVerifie) {
      window.NK_SECURITE_COACH.lier(vue, deconnecter);
      if(pinEnabled())window.NK_COACH_PIN.manage($('#nk-pin-management'),{api,locked:pinMode,activate:activateVault,full:pinComplete});
    }
    if (o === 'recettes') window.NK_RCP_PARTAGE.moderation($('#nk-rc-coach'),api);
    if (o === 'clients' || o === 'presentiel' || o === 'messages' || o === 'paiements' || o === 'savoir') {
      window.neykraGestionCoach.connecter(api, dessiner);
      window.neykraGestionCoach.lier(vue, (T.cl && T.cl.clients) || [], dessiner, esc, confirmerActionFile);
    }
    const conseils=vue.querySelector('[data-conseils]');
    if(conseils){
      const cle=conseils.dataset.ref||'modeles';
      const vues=T.conseilsUI||(T.conseilsUI=new Map());
      if(!vues.has(cle))vues.set(cle,{recherche:'',message:'',edition:null,attente:false});
      window.NK_COACH_CONSEILS.lier(conseils,window.neykraGestionCoach,esc,vues.get(cle));
    }
    ouvrirCibleFile();
    if ($('#rafr')) $('#rafr').onclick = charger;
    if (o==='clients') {
      lierAnnuaire(); afficherAlertesDossier();
      const historique=vue.querySelector('[data-programme-historique]'),client=contactCourant();
      if(historique&&client)window.NK_PROGRAMMES.lier(historique,client,api,esc,uiProgramme(client.ref),source=>{
        naviguerCoach('bilans',{dossier:true,ref:client.ref,semaine:source.semaine});
      });
      if (rechercheDossierActive) vue.querySelector('[data-dossier-recherche]')?.focus({preventScroll:true}); }
    var retryClients=vue.querySelector('[data-reessayer-clients]'); if (retryClients) retryClients.onclick=chargerClients;
    var cs = $('#cl-sel'); if (cs && o!=='clients') cs.onchange = function () { T.sel = this.value; if (T.lienDossier?.ref!==T.sel) T.lienDossier=null; try { coachLocal.setItem('nk_coach_sel', T.sel); } catch (e) {} dessiner(); };
    if (o === 'savoir' && $('#kn-f')) $('#kn-f').onchange = function () { T.knf = this.value; dessiner(); }; if (o === 'photos' && T.sel && $('#phc')) window.photosCoach(T.sel, $('#phc'), api, esc,T.lienDossier || T.lienFile);
    var clientsAdmin = contactsCoach();
    var presentielRapide = vue.querySelector('[data-admin-presentiel-rapide]');
    if (presentielRapide) {
      T.prSaisie = T.prSaisie || new Map();
      T.prJournal = T.prJournal || {};
      var clientsPresentiel = window.neykraGestionCoach.clientsPresentiel();
      function actualiserPresentiel(ref,ouvrir,message,seance) {
        if (T.onglet !== 'presentiel') return;
        T.prSel=ref; T.prMessage=message||''; T.prSeance=seance;
        dessiner();
        if(ouvrir&&seance)vue.querySelector('[data-pr-agenda]')?.ouvrirEcriture?.({ref,seance});
      }
      vue.querySelectorAll('[data-pr-ouvrir]').forEach(b=>b.onclick=()=>actualiserPresentiel(b.dataset.ref,true,'',b.dataset.prOuvrir));
      presentielRapide.closest('details').ontoggle=e=>{T.prRapide=e.currentTarget.open;};
      vue.querySelectorAll('[data-pr-ajouter]').forEach(function (b) {
        b.onclick = function () { window.NK_ADMIN_COACH.ajouterPresentiel(api,T.prJournal,actualiserPresentiel,b.dataset.prAjouter); };
      });
      var choixPresentiel = $('#pr-sel');
      if (choixPresentiel) choixPresentiel.onchange = function () { actualiserPresentiel(this.value,false,T.prMessage); };
      window.NK_ADMIN_COACH.lierPresentielRapide(presentielRapide,clientsPresentiel,esc,T.prSaisie,T.prJournal,actualiserPresentiel);
    }
    vue.querySelectorAll('[data-pr-rappel-seance]').forEach(b=>b.onclick=()=>{
      naviguerCoach('presentiel',{seanceNav:true,seance:b.dataset.prRappelSeance,ref:b.dataset.ref});
    });
    function raccourciSeance(action,s) {
      if(action==='rappel')naviguerCoach('messages',{seanceNav:true,seance:s.id,ref:s.ref});
      else naviguerCoach('paiements',{seanceNav:true,ref:s.ref,seance:s.id,journal:action==='journal'});
    }
    var clientsFinanciers = Array.from(new Map(clientsAdmin.concat(window.neykraGestionCoach.clientsPresentiel()).map(function (x) { return [x.ref,x]; })).values());
    vue.querySelectorAll("[data-admin-seances], [data-admin-finance]").forEach(function(bloc){
      window.NK_ADMIN_COACH.lierPresentiel(bloc,o==='presentiel'?clientsPresentiel:clientsFinanciers,esc,o==='paiements'?function(ouvrir,ref,seance){
        if(T.onglet!=='paiements')return;
        const s=seance&&window.neykraGestionCoach.presentiel()?.seances.find(s=>s.id===seance);
        if(s?.paiement&&T.lienFile?.seance===seance&&T.lienFile.suivantes){
          confirmerActionFile('paiements','seance:'+seance);
          return;
        }
        T.paiementRef=ref;
        dessiner();
        if(ouvrir)vue.querySelector('[data-admin-finance]').open=true;
        if(seance)window.neykraGestionCoach.ouvrirEcriture(vue,{type:'seance',ref,seance});
      }:o==='presentiel'?function(ouvrir,ref,seance){
        if(T.onglet!=='presentiel')return;
        T.prSel=ref; T.prSeance=seance;
        dessiner();
      }:null,raccourciSeance);
    });
    if(T.seanceNavigation){
      const navSeance=T.seanceNavigation;
      const scroll=e=>{if(e)requestAnimationFrame(()=>e.isConnected&&e.scrollIntoView({block:'nearest'}));};
      if(o==='messages'){
        const carte=[...vue.querySelectorAll('[data-pr-rappel-seance]')].find(b=>b.dataset.prRappelSeance===navSeance.seance)?.closest('article');
        const groupe=carte?.closest('details');
        if(groupe)groupe.open=true;
        scroll(carte);
      }else if(o==='paiements'){
        if(navSeance.journal)scroll(vue.querySelector('[data-paie-journal]'));
        else if(vue.querySelector('[data-admin-finance]')?.ouvrirEcriture?.(navSeance))scroll(vue.querySelector('[data-admin-finance] details[open][data-seance]'));
      }else if(o==='presentiel')scroll(vue.querySelector('[data-pr-agenda] details[open][data-seance]'));
    }
    ouvrirCibleFile();
    var accesAdmin = vue.querySelector("[data-admin-acces]");
    if(accesAdmin && accesAdmin.dataset.adminAcces){
      const parcours=document.createElement('details');
      parcours.className='card ad';
      parcours.dataset.clTuile='onboarding';
      accesAdmin.before(parcours);
      const ref=accesAdmin.dataset.adminAcces, compte=TOKEN, session=sessionCoach;
      const actif=()=>!pinMode&&parcours.isConnected&&compte===TOKEN&&session===sessionCoach&&T.sel===ref;
      monterParcoursCoach(parcours,ref,coachLocal,accesAdmin,contactCourant(),api,actif);
      if(ouvertes.includes('onboarding')||T.ouvrirOnboarding===ref){parcours.open=true;T.ouvrirOnboarding=null;}
    }
    if (accesAdmin) window.NK_ADMIN_COACH.lierAcces(accesAdmin,api,esc,function (info) {
      var url=window.NK_COACH_DOSSIER.urlClasseur(info.classeur);
      fichesAcces.set(accesAdmin.dataset.adminAcces,{url,etat:url?'Classeur rattaché':'Sans classeur',sansClasseur:!url,alias:info.alias||info.pseudo});
      if (T.onglet==='clients'&&T.sel===accesAdmin.dataset.adminAcces) actualiserReperesDossier();
    });
    var objCoach = vue.querySelector("[data-obj-coach]");
    if (objCoach && window.NK_OBJ_COACH) window.NK_OBJ_COACH.lier(objCoach,api,esc);
    var nouveauAdmin = $("#ad-nouveau");
    if(nouveauAdmin) {
      $('#cl-nouveau').onclick = function () { nouveauAdmin.showModal(); };
      $('#cl-nouveau-fermer').onclick = function () { nouveauAdmin.close(); };
      const compteCreation=TOKEN,sessionCreation=sessionCoach;
      window.NK_ADMIN_COACH.lierNouveau(nouveauAdmin,api,function(ref,etat){
        if(etat==='incertain'){
          nouveauAdmin.close();T.dossierMasque=true;T.ouvrirOnboarding=null;
          toast('Suivi enregistré, accès non confirmé. Vérifie le classeur dans Clients avant toute remise.');
          chargerClients();return;
        }
        T.ouvrirOnboarding=ref;
        toast(etat==='historique'?'Accès historique conservé.':'Lien personnel vérifié.');
        nouveauAdmin.close();T.sel=ref;T.dossierMasque=false;fichesAcces.delete(ref);
        try{coachLocal.setItem("nk_coach_sel",ref);}catch(e){}
        chargerClients();
      },()=>!pinMode&&!!compteCreation&&compteCreation===TOKEN&&sessionCreation===sessionCoach);
    }
    var org = vue.querySelector("[data-compet-client]");
    if (org) {
      var competition = org.closest('details'), competitionChargee = false;
      function ouvrirCompetition() {
        if (!competition.open || competitionChargee) return;
        competitionChargee = true;
        window.NK_ORGANISATION.lierCoach(org, org.dataset.competClient, api, {sansTitre:true});
      }
      competition.addEventListener('toggle', ouvrirCompetition);
      ouvrirCompetition();
    }
    var achC = vue.querySelector("[data-achats-coach]");
    if (achC && window.NK_ORGANISATION && window.NK_ORGANISATION.lierCoachAchats) window.NK_ORGANISATION.lierCoachAchats(achC, achC.dataset.achatsCoach, api, esc);
    var profil = vue.querySelector('[data-cl-tuile="profil"]');
    if (profil) {
      function ouvrirProfil() {
        if (profil.open && T.sel && (!T.fiche || T.fiche.ref !== T.sel)) chargerFiche(T.sel);
      }
      profil.addEventListener('toggle', ouvrirProfil);
      ouvrirProfil();
    }
    vue.querySelectorAll('[data-voir]').forEach(function (e) { e.onclick = function () { voir(e.dataset.voir); }; });
    vue.querySelectorAll('[data-fermer]').forEach(function (e) { e.onclick = function () { T.ouvert = null; fermerCorrectionsPubliees(); dessiner(); chargerBrouillonsVideo(); precharger(); }; });
    vue.querySelectorAll('[data-pt]').forEach(function (e) { e.oninput = function () { ptsDe(e.dataset.id).p[+e.dataset.pt] = e.value; sauverBrouillonVideo(e.dataset.id); }; });
    vue.querySelectorAll('[data-pr]').forEach(function (e) { e.oninput = function () { ptsDe(e.dataset.pr).r = e.value; sauverBrouillonVideo(e.dataset.pr); }; });
    vue.querySelectorAll('[data-pts-sauver]').forEach(function (e) {
      e.onclick = function () {
        var id = e.dataset.ptsSauver, P = ptsPropres(id);
        api({ a: 'coach_points', src: id, pts: P.p, rem: P.r }).then(function () { effacerBrouillonVideo(id); T.msg['p' + id] = 'Points enregistrés : le client les voit avec sa correction.'; dessiner(); })
          .catch(function () { T.msg['p' + id] = 'Enregistrement impossible pour le moment.'; dessiner(); });
      };
    });
    vue.querySelectorAll('[data-fiche]').forEach(function (e) { e.onclick = function () { ouvrirFiche(e.dataset.fiche); }; });
    vue.querySelectorAll('[data-jour]').forEach(function (e) { e.onchange = function () { var j = e.value, ref = e.dataset.jour; api({ a: 'coach_jour_bilan', ref: ref, jour: j }).then(function () { if (T.fiche && T.fiche.ref === ref) { T.fiche.jour = j; T.fiche.msg = 'Jour du bilan enregistré : ' + j + '.'; dessiner(); } }).catch(function () { if (T.fiche) { T.fiche.msg = 'Enregistrement impossible, réessaie.'; dessiner(); } }); }; });
    vue.querySelectorAll('[data-remplir]').forEach(function (e) { e.onclick = function () { remplirFiche(e.dataset.remplir); }; });
    vue.querySelectorAll('[data-ong]').forEach(function (e) { e.onclick = function () { T.ong = e.dataset.ong; dessiner(); }; });
    if (T.fiche && T.fiche.ong === 'ph' && document.getElementById('phc') && window.photosCoach) window.photosCoach(T.fiche.ref, document.getElementById('phc'), api, esc);
    vue.querySelectorAll('[data-editer]').forEach(function (e) {
      e.onclick = function () {
        var id = e.dataset.editer, L = T.lecture[id];
        if (!L || !L.url || !window.ouvrirEditeur) return;
        var xi = (T.liste || []).filter(function (y) { return y.id === id; })[0] || {};
        var tp = api({ a: 'coach_tuto', id: id }).then(function (r) { return r && r.ok ? (r.liens || []) : []; }).catch(function () { return []; });
        e.disabled = true;
        window.neykraVideoCoach.lire(id).catch(function () { return null; }).then(function (prise) {
          e.disabled = false;
          if (T.ouvert !== id || T.onglet !== 'corr') return;
          window.ouvrirEditeur({
            id: id, url: L.url, tutosP: tp, info: xi.desc || '', taille: xi.taille || 0, prise: prise,
            points: function () { return blocPoints(xi, true); },
            pointsSaisis: function (champ) {
              if (champ.matches('[data-pt]')) ptsDe(id).p[+champ.dataset.pt]=champ.value;
              else if (champ.matches('[data-pr]')) ptsDe(id).r=champ.value;
              else return;
              sauverBrouillonVideo(id);
            },
            priseSauvee: chargerBrouillonsVideo,
            envoyer: function (blob, type, prog, zone, etat) {
              var P = ptsDe(id);
              zone.querySelectorAll('[data-pt]').forEach(function (champ) { P.p[+champ.dataset.pt] = champ.value; });
              P.r = zone.querySelector('[data-pr]').value;
              if (!validerPoints(id)) return Promise.reject({ annule: true });
              return envoyerCorrection(id, blob, type, prog, etat);
            },
            fin: function (recu) { T.msg[id] = messageEnvoi(recu); correctionConfirmee(id); }
          });
        });
      };
    });
    vue.querySelectorAll('[data-scribe-pilote]').forEach(function (b) {
      b.onclick = function () {
        var video = (T.liste || []).find(function (x) { return x.id === b.dataset.scribePilote; });
        if (video && video.corr) window.NK_SCRIBE_PILOTE.ouvrir(video, api, chargerBlobCoach);
      };
    });
    vue.querySelectorAll('[data-retranscrire]').forEach(function (b) {
      b.onclick = function () {
        var video = (T.liste || []).find(function (x) { return x.id === b.dataset.retranscrire; });
        if (video && video.corr) refaireSousTitres(video);
      };
    });
    vue.querySelectorAll('[data-video-corbeille]').forEach(function (b) {
      b.onclick = async function () {
        var id = b.dataset.videoCorbeille, x = (T.liste || []).find(function (f) { return f.id === id; });
        if (!x || T.occupe[id] || !confirm(x.corr
          ? 'Mettre cette vidéo et sa correction à la corbeille ? Elles seront retirées des espaces Coach et client.'
          : 'Mettre cette vidéo à la corbeille ? Elle sera retirée des espaces Coach et client.')) return;
        T.occupe[id] = true; b.disabled = true;
        try {
          await api({ a: 'coach_media_suppr', id: id });
          retenirDiagnostic(x.corr);
          var lecture = T.lecture[id], joint = T.joints[id];
          if (lecture && lecture.url) URL.revokeObjectURL(lecture.url);
          if (joint && joint.url) URL.revokeObjectURL(joint.url);
          preparees.delete(id);
          delete T.lecture[id]; delete T.joints[id]; delete T.envoyes[id]; delete T.msg[id]; delete T.pts[id];
          if (T.ouvert === id) T.ouvert = null;
          T.liste = (T.liste || []).filter(function (f) { return f.id !== id; });
          if (window.neykraVideoCoach) { window.neykraVideoCoach.supprimer(id).catch(function () {}); effacerBrouillonVideo(id); }
          if (window.caches) caches.open(CACHE).then(function (c) { return c.delete(cleC(id, x.taille)); }).catch(function () {});
        } catch (e) {
          T.msg[id] = { t: 'Mise à la corbeille impossible. Réessaie.', ko: true };
        } finally { delete T.occupe[id]; dessiner(); }
      };
    });
    vue.querySelectorAll('[data-lire-corr]').forEach(e => {
      e.onclick=()=>lireCorrectionPubliee(e.dataset.lireCorr);
    });
    vue.querySelectorAll('[data-dl],[data-dl-corr]').forEach(e => {
      e.onclick=()=>{
        const id=e.dataset.dl || e.dataset.dlCorr, x=T.liste?.find(v=>v.id===id);
        const corr=Boolean(e.dataset.dlCorr);
        const media=corr?T.correctionPrete?.[id]:T.lecture[id];
        if (!x || !media?.url || corr && window.NK_COACH_CORRECTIONS.expiree({exp:media.exp || x.exp})) return;
        const nom=String(x.nom || 'video').split('/').join(' ');
        const a=document.createElement('a');
        a.href=media.url; a.download=(corr?'Correction · ':'')+nom;
        document.body.appendChild(a); a.click(); a.remove();
      };
    });
    vue.querySelectorAll('[data-envoi-joint]').forEach(function (e) {
      e.onclick = function () { envoyerJoint(e.dataset.envoiJoint); };
    });
    vue.querySelectorAll('[data-joindre]').forEach(function (e) {
      var id = e.dataset.joindre, f = document.getElementById('f-' + id);
      e.onclick = function () { f.click(); };
      f.onchange = function () { if (f.files && f.files[0]) joindre(id, f.files[0]); };
    });
  }

  $('#nk-coach-securite').onclick = function () { $('#nk-coach-compte').open=false; naviguerCoach('securite'); };

  function charger() {
    T.charge = true;
    if (!accesVerifie) { $('#tabs').replaceChildren(); vue.innerHTML='<h1>Espace coach</h1><p role="status">Vérification de ton accès…</p>'; }
    else if (T.liste == null) dessiner();
    var code = TOKEN;
    api({ a: 'coach_liste' }).then(async function (r) {
      if (code !== TOKEN) return;
      if((pinEnabled()||protectedDevice())&&!pinMode&&!pinVaultReady){
        const vault=await api({a:'coach_pin_vault'});
        if(code!==TOKEN)return;
        if(vault.vaultKey)await activateVault(vault.vaultKey);
        else if(protectedDevice())throw Error('Coffre indisponible');
      }
      if(code!==TOKEN)return;
      if (!accesVerifie) history.replaceState({coachRoute:'tableau'}, '');
      accesVerifie = true;
      if (!Array.isArray(r.videos)) throw Error();
      enregistrerJetonCoach(code);
      T.charge = false; T.listeErreur = false; T.liste = r.videos; dessiner(); chargerClients(); precharger(); actualiserSoutien(); actualiserAlertesTraining();
    }).catch(function (e) {
      if (code !== TOKEN) return;
      T.charge = false; T.listeErreur = true;
      if (e && e.err === 'COACH_MFA_REQUISE') return;
      if (e && e.err === 'ACCES') {
        try { oublierJetonCoach(code); } catch (x) {}
        TOKEN = ''; acces();
      } else {
        if (!accesVerifie) { vue.innerHTML='<h1>Espace coach</h1><p role="status">Vérification indisponible.</p><button class="s" id="coach-retry">Réessayer</button>'; $('#coach-retry').onclick=charger; } else dessiner(); toast('Liste indisponible. Vérifie ta connexion.');
      }
    });
  }

  function signalerSource(id) {
    preparees.add(id);
    vue.querySelectorAll('[data-source-prete]').forEach(function (el) {
      if (el.dataset.sourcePrete === id) el.hidden = false;
    });
  }

  // Les vidéos restent sur l’appareil qui ouvre l’espace coach, sous le plafond du cache existant.
  async function precharger() {
    if(pinEnabled())return;
    if (T.pre || !accesVerifie || !TOKEN || !window.caches || document.hidden || navigator.onLine === false ||
        navigator.connection?.saveData || document.querySelector('.ed')) return;
    var compte = TOKEN;
    var videos = (T.liste || []).filter(function (x) { return !x.corr && x.taille > 0 && x.taille <= 120 * 1048576; })
      .sort(function (a,b) { return new Date(a.date) - new Date(b.date); }).slice(0, GARDER);
    T.pre = true;
    try {
      for (var x of videos) {
        if (compte !== TOKEN || document.hidden || T.ouvert || document.querySelector('.ed')) break;
        try {
          var source = await sourceCoach(x, false);
          if (await source.enCache && compte === TOKEN && !T.occupe[x.id]) signalerSource(x.id);
        } catch (e) { /* La lecture manuelle peut relancer cette vidéo. */ }
      }
    } finally { T.pre = false; }
  }
  function ouvrirDossierAlerte(e,source) {
    if (!T.cl?.clients?.some(c=>c.ref===e.ref)) return;
    naviguerCoach('clients',{...e,type:'alertes',source,cle:window.NK_COACH_AUJOURDHUI.cle(source,e.id),
      origine:T.onglet,suivantes:modeleFile().lignes.map(l=>l.cle)});
  }
  function resumeAlertes() {
    const sites=[
      ['#nk-soutien','[data-alertes]',T.soutien,T.soutienErreur,'soutien'],
      ['#nk-alertes-training','[data-training-alertes]',T.at10?.filter(window.NK_COACH_ALERTES.trainingAction),T.at10Erreur,'training']
    ];
    for (const [selecteur,liste,entries,erreur,source] of sites) {
      const bloc=$(selecteur);
      if (!bloc) continue;
      bloc.querySelector('[role=status]').textContent=erreur?'Source indisponible. Réessaie.':
        entries ? (entries.length ? entries.length+' dossier(s) à consulter' : 'Aucune alerte à traiter') : 'Chargement…';
      const zone=bloc.querySelector(liste);
      zone.innerHTML=(entries||[]).map((e,i)=>'<div class="an"><span>'+esc(e.nom)+
        (source==='training'?' · S'+esc(e.semaine):'')+'</span><button type="button" class="s" data-voir-alerte="'+i+'">Ouvrir le dossier</button></div>').join('');
      zone.querySelectorAll('button').forEach(b=>b.onclick=()=>ouvrirDossierAlerte(entries[b.dataset.voirAlerte],source));
    }
  }

  function afficherAlertesDossier() {
    const zone=vue.querySelector('[data-alertes-dossier]'), client=contactCourant();
    if (!zone || !client?.enLigne) return;
    const resultat=window.NK_COACH_ALERTES.dossier(client.ref,T.soutien,T.at10,T.at10Records);
    const liens=[], acquitter=[], decisions=[], ouverts=new Set([...zone.querySelectorAll('details[open]')].map(e=>e.dataset.alerteFile||e.dataset.progression));
    const marque=(item, source)=> {
      const i=acquitter.push({item,source})-1;
      return '<button type="button" class="s" data-acquitter-alerte="'+i+'">Marquer traité</button>';
    };
    function seance(ref,exo,lib) {
      if (!ref || !Number.isInteger(ref.semaine) || !Number.isInteger(ref.s) || ref.s<0 || ref.s>6) {
        return '<span class="lib">Référence de séance indisponible</span>';
      }
      const i=liens.push({...ref,ref:client.ref,exo})-1;
      return '<button type="button" class="s" data-seance-alerte="'+i+'">'+lib+' S'+esc(ref.semaine)+' · séance '+(ref.s+1)+'</button>';
    }
    function decision(source) {
      const n=decisions.push(source)-1;
      return '<button type="button" class="s" data-decision-alerte="'+n+'">Consigner une décision</button>';
    }
    function training(g,record) {
      const cle=window.NK_COACH_AUJOURDHUI.cle('training',g.id), attr=record?'data-progression':'data-alerte-file';
      return '<details '+attr+'="'+esc(cle)+'"'+(ouverts.has(cle)?' open':'')+'><summary>S'+esc(g.semaine)+
        ' · '+g.items.length+(record?' record(s)':' stagnation(s) à vérifier')+'</summary>'+
        g.items.map(x=>{
          const perf=v=>v?esc(v.reps)+' × '+esc(v.kg)+' kg':'—';
          const refs=x.references||[];
          return '<section><h4>'+esc(x.exo)+'</h4><p class="lib">'+esc(x.seance||'')+' · '+perf(x.avant)+' → '+perf(x.actuel)+
            (record?' · estimation Epley':' · Depuis S'+esc(x.depuis))+'</p>'+
            '<div class="nk-alerte-liens">'+seance(x.courante,x.exo,'Ouvrir')+
            (refs.length?refs.map(r=>seance(r,x.exo,'Référence')).join(''):'<span class="lib">Séance historique non référencée</span>')+'</div></section>';
        }).join('')+(record?'':decision('training:'+g.id)+marque(g,'training'))+'</details>';
    }
    const a=window.NK_COACH_ALERTES;
    zone.innerHTML='<section><h3>Signalements privés</h3>'+
      (resultat.prives.length ? resultat.prives.map(s=>{
        const cle=window.NK_COACH_AUJOURDHUI.cle('soutien',s.id);
        return '<details data-alerte-file="'+esc(cle)+'"'+(ouverts.has(cle)?' open':'')+'><summary>'+
          esc(a.libelle(s))+' · '+esc(s.date)+'</summary>'+
          (s.type==='recuperation'?'<p class="lib">'+esc((s.indicateurs||[]).join(', '))+' · jours validés depuis le '+esc(s.depuis)+'</p>':'')+
          '<p>'+esc(a.orienter(s))+'</p>'+decision('soutien:'+s.id)+marque(s,'soutien')+'</details>';
      }).join(''):'<p class="lib">'+(T.soutienErreur?'Signalements indisponibles.':T.soutien?'Aucun signalement en attente.':'Chargement…')+'</p>')+
      '</section><section><h3>Stagnations</h3>'+
      (resultat.stagnations.length?resultat.stagnations.map(g=>training(g,false)).join(''):
        '<p class="lib">'+(T.at10Erreur?'Training indisponible.':T.at10?'Aucune stagnation à vérifier.':'Chargement…')+'</p>')+
      '</section><section><h3>Progression · records</h3>'+
      (resultat.records.length?resultat.records.map(g=>training(g,true)).join(''):'<p class="lib">Aucun record récent disponible.</p>')+
      '</section><p role="status" class="lib" data-retour-alerte></p>';
    zone.querySelectorAll('[data-decision-alerte]').forEach(b=>b.onclick=()=>decisionDepuis(client.ref,decisions[b.dataset.decisionAlerte]));
    zone.querySelectorAll('[data-seance-alerte]').forEach(b=>b.onclick=()=>{
      T.seanceAlerte=liens[b.dataset.seanceAlerte];
      dessiner();
      const programme=vue.querySelector('[data-g-training]');
      if (programme) { programme.open=true; programme.scrollIntoView({block:'nearest'}); }
    });
    zone.querySelectorAll('[data-acquitter-alerte]').forEach(b=>b.onclick=async()=>{
      const {item,source}=acquitter[b.dataset.acquitterAlerte], compte=TOKEN,session=sessionCoach;
      const training=source==='training';
      b.disabled=true;
      try {
        const r=await api(training?{a:'coach_alertes_training_traiter',id:item.id,version:item.version}:
          {a:'coach_soutien_traiter',id:item.id});
        if (compte!==TOKEN || session!==sessionCoach || !accesVerifie) return;
        if (!r.traite) throw Error();
        if (training) {
          (T.at10Traites ||= new Map()).set(item.id,item.version);
          T.at10=T.at10.filter(g=>g.id!==item.id||g.version!==item.version);
        }
        else { (T.soutienTraites ||= new Set()).add(item.id); T.soutien=T.soutien.filter(s=>s.id!==item.id); }
        afficherAlertesDossier(); nav(); confirmerActionFile(source,item.id);
        if (training) actualiserAlertesTraining(true);
        else actualiserSoutien();
      } catch (e) {
        b.disabled=false;
        if(zone.isConnected)zone.querySelector('[data-retour-alerte]').textContent=
          e?.err==='CONFLIT'?'Le suivi a changé. Actualise les alertes.':'Action non confirmée. Réessaie.';
      }
    });
    ouvrirCibleFile();
  }

  async function actualiserSoutien() {
    if(!TOKEN||!accesVerifie||document.hidden||T.soutienReq)return;
    const compte=TOKEN,session=sessionCoach;
    T.soutienReq=true;
    try {
      const r=await api({a:'coach_soutien_liste'});
      if(compte!==TOKEN||session!==sessionCoach||!accesVerifie)return;
      if(!Array.isArray(r.alertes))throw Error();
      const recues=[...new Map(r.alertes.filter(s=>s?.id&&!T.soutienTraites?.has(s.id)).map(s=>[s.id,s])).values()];
      const nouveau=recues.filter(s=>!T.soutien?.some(x=>x.id===s.id));
      T.soutien=recues; T.soutienErreur=false;
      if(nouveau.length)toast('🔔 '+nouveau.length+' nouveau(x) signalement(s) privé(s)');
      nav();
    } catch (_) { if(compte===TOKEN&&session===sessionCoach)T.soutienErreur=true; }
    finally {
      T.soutienReq=false;
      if(compte===TOKEN&&session===sessionCoach&&accesVerifie){
        if(vueFile())dessiner(); else {resumeAlertes(); afficherAlertesDossier();}
      }
    }
  }
  setInterval(actualiserSoutien,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)actualiserSoutien();});

  async function actualiserAlertesTraining(force) {
    if(!TOKEN||!accesVerifie||document.hidden||T.at10Req||navigator.onLine===false)return;
    if(force!==true&&T.at10Date&&Date.now()-T.at10Date<15000)return;
    const compte=TOKEN,session=sessionCoach;
    T.at10Req=true;
    try {
      const r=await api({a:'coach_alertes_training_liste'});
      if(compte!==TOKEN||session!==sessionCoach||!accesVerifie)return;
      if(!Array.isArray(r.groupes))throw Error();
      const groupes=r.groupes.filter(g=>T.at10Traites?.get(g.id)!==g.version&&window.NK_COACH_ALERTES.trainingAction(g));
      const nouveau=groupes.filter(g=>!T.at10?.some(x=>x.id===g.id&&x.version===g.version));
      T.at10=groupes; T.at10Records=r.records||[]; T.at10Erreur=false; T.at10Date=Date.now();
      if(nouveau.length)toast('🏋 '+nouveau.length+' groupe(s) de stagnations à vérifier');
      nav();
    } catch (_) { if(compte===TOKEN&&session===sessionCoach)T.at10Erreur=true; }
    finally {
      T.at10Req=false;
      if(compte===TOKEN&&session===sessionCoach&&accesVerifie){
        if(vueFile())dessiner(); else {resumeAlertes(); afficherAlertesDossier();}
      }
    }
  }
  setInterval(actualiserAlertesTraining,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)actualiserAlertesTraining(true);});
  window.addEventListener('online',()=>actualiserAlertesTraining(true));
  function rafraichir() {
    if (!TOKEN || T.ouvert || document.visibilityState !== 'visible') return;
    api({ a: 'coach_liste' }).then(function (r) {
      if (!Array.isArray(r.videos)) throw Error();
      var n = r.videos, av = (T.liste || []).map(function (y) { return y.id + (y.corr ? 'c' : ''); }).join(), ap = n.map(function (y) { return y.id + (y.corr ? 'c' : ''); }).join();
      var erreurAvant = T.listeErreur;
      T.listeErreur=false; T.liste = n; if (av !== ap || (erreurAvant && vueFile())) dessiner(); precharger();
    }).catch(function () { T.listeErreur=true; if (vueFile()) dessiner(); });
  }
  setInterval(rafraichir, 300000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') rafraichir(); });

  async function lireCorrectionPubliee(id) {
    const x=T.liste?.find(v=>v.id===id);
    if (!x?.corr || window.NK_COACH_CORRECTIONS.expiree(x)) return;
    const compte=TOKEN,session=sessionCoach;
    T.correctionPrete ||= {};
    const etat=T.correctionPrete[id]={charge:true};
    dessiner();
    try {
      const blob=await chargerBlobCoach(x.corr,'',()=>{});
      if (compte!==TOKEN || session!==sessionCoach || T.correctionPrete[id]!==etat || !visibleSource(id)) return;
      etat.exp=blob.exp || window.NK_COACH_CORRECTIONS.expiration(x);
      if (window.NK_COACH_CORRECTIONS.expiree(etat)) throw {err:'EXPIREE'};
      etat.url=URL.createObjectURL(blob);
      if (etat.exp) etat.timer=setTimeout(() => {
        if (T.correctionPrete[id]!==etat) return;
        URL.revokeObjectURL(etat.url);
        etat.url=null; etat.err='Cette correction a expiré.';
        if (visibleSource(id)) dessiner();
      },Math.max(0,etat.exp-Date.now()));
    } catch (e) {
      etat.err=e.err==='EXPIREE'?'Cette correction a expiré.':'Correction indisponible. Réessaie.';
    } finally { etat.charge=false; if (visibleSource(id)) dessiner(); }
  }
  function fermerCorrectionsPubliees() {
    Object.values(T.correctionPrete || {}).forEach(o => { clearTimeout(o.timer); if(o.url) URL.revokeObjectURL(o.url); });
    T.correctionPrete={};
  }

  function visibleSource(id) { return T.onglet === 'corr' && T.ouvert === id; }

  async function voir(id) {
    fermerCorrectionsPubliees();
    Object.keys(T.lecture).forEach(function (autre) {
      if (autre !== id && T.lecture[autre].url) { URL.revokeObjectURL(T.lecture[autre].url); delete T.lecture[autre]; }
    });
    T.ouvert = id;
    var L = T.lecture[id];
    if (L?.url || L?.chargement) return dessiner();
    var x = (T.liste || []).find(function (y) { return y.id === id; });
    if (!x || T.occupe[id]) return dessiner();
    var compte = TOKEN, session = sessionCoach;
    if (!T.pts[id] && window.neykraVideoCoach?.lireSaisie) {
      window.neykraVideoCoach.lireSaisie(id).then(b => {
        if (!b || compte!==TOKEN || session!==sessionCoach || !visibleSource(id)) return;
        if (b.points && (!T.pts[id] || JSON.stringify(T.pts[id])===JSON.stringify(pointsPublies(x)))) T.pts[id]=b.points;
        if (b.fichier && !T.joints[id]) T.joints[id]={fichier:b.fichier,url:URL.createObjectURL(b.fichier)};
        dessiner();
      }).catch(() => {});
    }
    preparees.delete(id);
    L = T.lecture[id] = { chargement:true, txt:'Recherche sur cet appareil…' };
    dessiner();
    try {
      var source = await sourceCoach(x, true, function (p) {
        L.txt = 'Chargement… ' + p + ' %';
        if (visibleSource(id)) {
          var texte = vue.querySelector('[data-source-progression]');
          if (texte) texte.textContent = L.txt;
        }
      });
      if (compte !== TOKEN || session !== sessionCoach || T.lecture[id] !== L || !(T.liste || []).some(function (v) { return v.id === id; })) return;
      if (visibleSource(id)) L.url = URL.createObjectURL(source.blob);
      else delete T.lecture[id];
      source.enCache.then(function (pret) {
        if (pret && compte === TOKEN && !T.occupe[id]) signalerSource(id);
      });
    } catch (e) {
      L.txt = e.err==='EXPIREE'?'Cette vidéo a expiré.':'Impossible de charger la vidéo. Ferme et réessaie.';
    } finally {
      L.chargement = false;
      if (visibleSource(id)) dessiner();
      else precharger();
    }
  }

  function sourceCoach(x, premierPlan, progression) {
    var cle = cleC(x.id, x.taille), t = transfertsSources.get(cle), compte = TOKEN;
    if (t && t.compte === compte) {
      if (progression) t.progression = progression;
      return t.resultat;
    }
    t = { progression:progression, compte:compte };
    transfertsSources.set(cle, t);
    t.resultat = (async function () {
      var blob = await lireCache(x.id, x.taille);
      if (compte !== TOKEN) throw {err:'ACCES'};
      if (blob?.size && (!x.taille || blob.size === Number(x.taille))) return {blob:blob,enCache:Promise.resolve(true)};
      blob = await chargerBlobCoach(x.id, x.mime, function (p) { t.progression?.(p); }, premierPlan ? 4 : 2);
      if (compte !== TOKEN) throw {err:'ACCES'};
      return { blob:blob, enCache:ecrireCache(x.id, x.taille, blob, compte) };
    })();
    function oublier() { if (transfertsSources.get(cle) === t) transfertsSources.delete(cle); }
    t.resultat.then(function (source) { return source.enCache; }).then(oublier, oublier);
    return t.resultat;
  }

  /* Téléchargement par morceaux, avec une concurrence plus faible en préchargement. */
  async function chargerBlobCoach(id, mime, progression, concurrence) {
    var compte = TOKEN, session = sessionCoach;
    if (!compte) throw {err:'ACCES'};
    var premier = await api({ a: 'coach_morceau', id: id, o: 0 });
    if (compte !== TOKEN || session !== sessionCoach) throw {err:'ACCES'};
    var entete = octets(premier.d), total = Number(premier.total), pas = entete.length;
    if (!pas || !Number.isSafeInteger(total) || total < pas || total > MAX) throw { err: 'TAILLE' };
    var nb = Math.ceil(total / pas), parts = [entete], fait = pas, suivant = 1, mort = false;
    progression(Math.round(fait * 100 / total));
    async function morceau(k, essai) {
      if (compte !== TOKEN || session !== sessionCoach) throw {err:'ACCES'};
      try {
        var r = await api({ a: 'coach_morceau', id: id, o: k * pas }), u = octets(r.d);
        if (u.length !== Math.min(pas, total - k * pas)) throw { err: 'TAILLE' };
        return u;
      } catch (e) {
        if (essai >= 2 || mort || /^(ACCES|EXPIREE)$/.test(e?.err)) throw e;
        return morceau(k, essai + 1);
      }
    }
    async function ouvrier() {
      while (!mort && suivant < nb) {
        var k = suivant++, u = await morceau(k, 0);
        if (mort) return;
        parts[k] = u;
        fait += u.length;
        progression(Math.round(fait * 100 / total));
      }
    }
    try { await Promise.all(Array.from({length:Math.min(concurrence || 3, nb - 1)}, ouvrier)); }
    catch (e) { mort = true; throw e; }
    if (compte !== TOKEN || session !== sessionCoach) throw {err:'ACCES'};
    var blob = new Blob(parts, { type: premier.mime || mime || 'video/mp4' });
    if (blob.size !== total) throw { err: 'TAILLE' };
    if (Number.isFinite(premier.exp)) {
      if (premier.exp <= Date.now()) throw {err:'EXPIREE'};
      blob.exp=premier.exp;
    }
    return blob;
  }

  async function refaireSousTitres(video) {
    if (T.retranscrit || T.occupe[video.id] || window.NK_COACH_CORRECTIONS.expiree(video)) return;
    const compte=TOKEN, session=sessionCoach;
    T.retranscrit = video.id;
    T.occupe[video.id] = true;
    function afficher(t, ko) {
      T.msg[video.id] = { t:t, ko:Boolean(ko) };
      if (T.onglet === 'corr') dessiner();
    }
    var message, erreur = false;
    try {
      afficher('Récupération de la correction…');
      var blob = await chargerBlobCoach(video.corr, '', function (p) { afficher('Récupération de la correction… ' + p + ' %'); });
      var resultat = await window.NK_SCRIBE_PILOTE.transcrire(video, blob, api, afficher);
      if (compte!==TOKEN || session!==sessionCoach) return;
      afficher('Enregistrement des nouveaux sous-titres…');
      var interruption = resultat.interruption;
      delete resultat.interruption;
      var publie = await api({a:'coach_corr_fin',src:video.id,corr:video.corr,transcriptionSeule:true,transcription:resultat});
      if (!publie.transcrit) throw {err:'SCRIBE_PUBLICATION'};
      retenirDiagnostic(video.corr, interruption);
      var cause = interruption && window.NK_SCRIBE_PILOTE.erreur({err:interruption});
      message = resultat.partielle ? 'Sous-titres partiels publiés. ' + (cause || 'Passages incertains masqués.') : 'Sous-titres ElevenLabs · Scribe v3 publiés côté client.';
    } catch (e) {
      var code = window.NK_SCRIBE_PILOTE.erreur(e) ? e.err : 'SCRIBE_TRANSPORT';
      retenirDiagnostic(video.corr, code);
      message = window.NK_SCRIBE_PILOTE.erreur({err:code});
      erreur = true;
    } finally {
      if (compte!==TOKEN || session!==sessionCoach) return;
      T.retranscrit = '';
      T.occupe[video.id] = false;
      afficher(message, erreur);
    }
  }

  function messageEnvoi(recu) {
    var base = recu?.transcrit ? (recu.partielle ? 'Correction et sous-titres partiels envoyés.' : 'Correction et sous-titres envoyés.') :
      'Correction envoyée sans sous-titres.';
    return { t:base + (recu?.diagnosticTranscription ? ' ' + recu.diagnosticTranscription : ''), ko:false };
  }

  async function envoyerCorrection(src, blob, type, prog, etat) {
    const compte=TOKEN, session=sessionCoach;
    function verifier() {
      if (compte!==TOKEN || session!==sessionCoach) throw {err:'ACCES'};
    }
    function apiCorrection(req) { verifier(); return api(req); }
    var ext = /webm/.test(type) ? 'webm' : /quicktime/.test(type) ? 'mov' : 'mp4';
    var memo = T.envoyes[src];
    if (!memo || memo.blob !== blob) {
      memo = T.envoyes[src] = { blob: blob, corr: null };

    }
    if (!memo.corr) {
      try {
        var demande = { a: 'coach_corr_init', src: src, type: type, taille: blob.size, ext: ext };
        var r = await apiCorrection(demande);
        try { memo.corr = await window.neykraVideoCoach.transferer(r.url, blob, type, prog); }
        catch (e) {
          if (!e.modeSimple) throw e;
          r = await apiCorrection(demande);
          memo.corr = await window.neykraVideoCoach.transfererSimple(r.url, blob, type, prog);
        }
      } catch (e) { throw { etape: 'Transfert' }; }
    }
    if (!memo.transcription) {
      memo.transcription = window.NK_SCRIBE_PILOTE.transcrire({id:src,corr:memo.corr}, blob, apiCorrection, etat || function () {})
        .then(function (r) { memo.codeTranscription = r.interruption; delete r.interruption; return r; })
        .catch(function (e) { memo.codeTranscription = window.NK_SCRIBE_PILOTE.erreur(e) ? e.err : 'SCRIBE_TRANSPORT'; return null; });
    }
    if (etat) etat('Vidéo transférée. Préparation des sous-titres…');
    var P = ptsPropres(src), transcription = await memo.transcription;
    try {
      var recu = await apiCorrection({ a: 'coach_corr_fin', src: src, corr: memo.corr, pts: P.p, rem: P.r, transcription: transcription });
      delete T.envoyes[src];
      var code = transcription && !recu.transcrit ? 'SCRIBE_PUBLICATION' : memo.codeTranscription;
      retenirDiagnostic(memo.corr, code);
      return Object.assign(recu, {partielle:!!transcription?.partielle,
        diagnosticTranscription:window.NK_SCRIBE_PILOTE.erreur({err:code})});
    } catch (e) { throw { etape: 'Validation de la correction' }; }
  }

  function joindre(src, f) {
    if (T.occupe[src]) return;
    if (f.type && f.type.indexOf('video/') !== 0) { T.msg[src] = { t: 'Ce fichier n’est pas une vidéo.', ko: true }; return dessiner(); }
    if (!f.size || f.size > MAX) { T.msg[src] = { t: 'Fichier vide ou trop lourd (300 Mo maximum).', ko: true }; return dessiner(); }
    if (T.joints[src]) URL.revokeObjectURL(T.joints[src].url);
    T.joints[src] = { fichier: f, url: URL.createObjectURL(f) };
    (T.brouillonsVideo ||= {})[src]=true;
    window.neykraVideoCoach.sauvegarderFichier(src,f).catch(() => {
      if (!visibleSource(src) || T.joints[src]?.fichier!==f) return;
      T.msg[src]={t:'Brouillon disponible dans cette page. La sauvegarde du fichier sur cet appareil a échoué.',ko:true};
      dessiner();
    });
    T.msg[src] = null;
    dessiner();
  }

  async function envoyerJoint(src) {
    var joint = T.joints[src];
    if (!joint || T.occupe[src] || !validerPoints(src)) return;
    T.occupe[src] = true; T.pct[src] = 0; T.msg[src] = null; dessiner();
    var fichier = joint.fichier;
    try {
      var recu = await envoyerCorrection(src, fichier, fichier.type || 'video/mp4', function (p) {
        T.pct[src] = p;
        if (T.ouvert === src) { var i = vue.querySelector('.md-barre i'); if (i) i.style.width = p + '%'; }
      }, function (t) {
        T.msg[src] = { t: t, ko: false };
        if (T.ouvert === src) dessiner();
      });
      URL.revokeObjectURL(joint.url); delete T.joints[src];
      T.msg[src] = messageEnvoi(recu); correctionConfirmee(src);
    } catch (e) {
      T.msg[src] = { t: (e.etape || 'Envoi') + ' : réessaie. Le brouillon reste disponible sur cet appareil.', ko: true };
    } finally { T.occupe[src] = false; T.pct[src] = null; dessiner(); }
  }

  var jourAffiche=window.neykraGestionCoach.aujourdRappels();
  setInterval(function () {
    var jour=window.neykraGestionCoach.aujourdRappels();
    if (jour===jourAffiche) return;
    jourAffiche=jour;
    if (accesVerifie&&(vueFile()||T.onglet==='messages')) dessiner();
  },30000);
  window.addEventListener('storage',function (e) {
    if (e.key===window.neykraGestionCoach.cleRappels&&accesVerifie&&(vueFile()||T.onglet==='messages')) dessiner();
  });
  try{pinFull=sessionStorage.getItem('nk_pin_full_next')==='1';sessionStorage.removeItem('nk_pin_full_next');}catch(e){}
  if(protectedDevice()||(pinEnabled()&&window.NK_COACH_PIN.read())){TOKEN='';oublierJetonCoach();memoriserSessionCoach('');acces();}
  else if (TOKEN) charger(); else acces();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();

/* Espace coach : photos des bilans d'un client et création des visuels avant/après (jamais accessible au client). */
(function () {
  'use strict';
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var POSES = [['face', 'Face'], ['dos', 'Dos'], ['profil', 'Profil'], ['bras', 'Profil bras tendu']];
  var coachLocal = window.NK_COACH_VAULT?.local || localStorage;
  var ST = Object.create(null), IMG = new Map(), file = Promise.resolve(), generation = 0;
  window.viderPhotosCoach = function () {
    generation++;
    window.fermerVisionneuseCoach?.();
    Object.values(ST).flatMap(s => s.vis).forEach(o => URL.revokeObjectURL(o.url));
    ST = Object.create(null); IMG = new Map(); file = Promise.resolve();
  };
  function dc(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + MOIS[Number(p[1]) - 1] + ' ' + p[0]; }
  function kg(p) { return (Math.round(p * 10) / 10).toFixed(1).replace('.', ','); }
  function groupes(L) {
    var g = {};
    L.forEach(function (p) { var o = g[p.date] || (g[p.date] = { date: p.date, poses: {}, poids: null }); o.poses[p.pose] = p; if (p.poids != null && o.poids == null) o.poids = p.poids; });
    return Object.keys(g).sort().map(function (k) { return g[k]; });
  }
  function image(src) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ko(new Error('image')); }; i.src = src; }); }
  function semaines(a, b) { return Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 6048e5)); }
  function sousTitre(av, ap) {
    var s = semaines(av.date, ap.date), dur = s + (s > 1 ? ' semaines' : ' semaine');
    if (av.poids == null || ap.poids == null) return 'En ' + dur;
    var d = Math.round((ap.poids - av.poids) * 10) / 10, sg = d < 0 ? '- ' : d > 0 ? '+ ' : '';
    return sg + Math.abs(d).toFixed(1).replace('.', ',') + ' kg en ' + dur;
  }
  function don(api, ref, id) {
    var cle = JSON.stringify([ref, id]);
    if (IMG.has(cle)) return IMG.get(cle);
    var epoch = generation, images = IMG;
    var p = file.then(function () {
      if (epoch !== generation) throw Error('Session terminée');
      return api({ a: 'coach_photo_donnee', ref: ref, id: id });
    }).then(function (r) {
      if (epoch !== generation || !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(r.data || '')) throw Error('Photo indisponible');
      return r.data;
    }).catch(function (e) { images.delete(cle); throw e; });
    IMG.set(cle, p);
    file = p.catch(function () {});
    return p;
  }
  /* Flou (mosaïque) de la tête : zone estimée à partir du haut de la silhouette détectée. */
  function flouter(img, taille) {
    var V = window.visuelsPhotos; V.cible(img, 0.5625); var b = V.cible.box;
    var W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'); g.drawImage(img, 0, 0);
    /* Tête : on repère le haut de la silhouette (cheveux compris) et son centre horizontal sur les premières lignes, indépendamment des bras tendus. */
    var bx = b || { x0: W * 0.25, x1: W * 0.75, y0: H * 0.05, y1: H * 0.95 }, hx = (bx.x0 + bx.x1) / 2, hy0 = bx.y0, hw = 0;
    try {
      var k = 200 / Math.max(W, H), sw = Math.max(8, Math.round(W * k)), sh = Math.max(8, Math.round(H * k)), sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
      var sg = sc.getContext('2d'); sg.drawImage(img, 0, 0, sw, sh); var sd = sg.getImageData(0, 0, sw, sh).data;
      var Y0 = Math.max(0, Math.floor(bx.y0 * k)), Y1 = Math.min(sh - 1, Math.floor((bx.y0 + (bx.y1 - bx.y0) * 0.14) * k)), sx = 0, sn = 0, mnx = 1e9, mxx = -1, X, Y;
      for (Y = Y0; Y <= Y1; Y++) for (X = 0; X < sw; X++) { var o = (Y * sw + X) * 4, r0 = sd[o], g0 = sd[o + 1], b0 = sd[o + 2], mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0); if ((mx ? (mx - mn) / mx : 0) > 0.28 || 0.299 * r0 + 0.587 * g0 + 0.114 * b0 < 110) { sx += X; sn++; if (X < mnx) mnx = X; if (X > mxx) mxx = X; } }
      if (sn > 12) { hx = (sx / sn) / k; hw = (mxx - mnx) / k; }
    } catch (e) {}
    var bh = bx.y1 - bx.y0, hh = bh * 0.17 * taille, cx = hx, cy = hy0 + hh * 0.5, rx = Math.max(hh * 0.75, hw * 0.75), ry = hh * 0.72;
    var x0 = Math.max(0, Math.floor(cx - rx)), y0 = Math.max(0, Math.floor(cy - ry)), w = Math.min(W - x0, Math.ceil(rx * 2)), h = Math.min(H - y0, Math.ceil(ry * 2));
    var n = Math.max(10, Math.round(hh / 7)), t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(w / n)); t.height = Math.max(1, Math.round(h / n));
    var tg = t.getContext('2d'); tg.drawImage(c, x0, y0, w, h, 0, 0, t.width, t.height);
    /* Gris doux peu contrasté : jamais de blocs noirs. */
    var td = tg.getImageData(0, 0, t.width, t.height), q = td.data, i2, L;
    for (i2 = 0; i2 < q.length; i2 += 4) { L = 0.299 * q[i2] + 0.587 * q[i2 + 1] + 0.114 * q[i2 + 2]; L = 150 + (L - 150) * 0.3; q[i2] = q[i2 + 1] = q[i2 + 2] = L; }
    tg.putImageData(td, 0, 0);
    g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip(); g.imageSmoothingEnabled = false;
    g.drawImage(t, 0, 0, t.width, t.height, x0, y0, w, h); g.restore();
    return image(c.toDataURL('image/jpeg', 0.92));
  }

  window.photosCoach = function (ref, box, api, esc, origineDossier) {
    var S = ST[ref] || (ST[ref] = { fmt: 'carrousel', cadre: 'remplir', flou: '0', taille: '1', vis: [], msg: '' });
    const epoch = generation;
    const racine = box;
    racine.innerHTML = '<section class="card" data-v4-comparateur></section><details class="card" data-v4-mesures><summary>Mensurations et calendrier</summary><section class="nk-photos" data-photos-comparer></section></details><details class="card" data-photos-legacy><summary>Galerie et création de visuels</summary><div></div></details>';
    const comparateur = racine.querySelector('[data-photos-comparer]');
    const exportation = racine.querySelector('[data-photos-legacy]');
    box = exportation.querySelector('div');
    exportation.open = Boolean(S.exportation);
    exportation.ontoggle = function () { S.exportation = exportation.open; if (S.exportation) dessiner(); };
    var semaineCible=window.NK_COACH_DOSSIER.semaine(origineDossier?.semaine);
    if (semaineCible!=null && S.cible!==origineDossier) {
      S.cible=origineDossier; S.ouv={...S.ouv,[semaineCible]:true};
      S.apresPhoto=semaineCible; S.avantPhoto=undefined;
    }
    function sel(id, val, opts) { return '<select id="' + id + '" class="ph-sel">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
    function lab(t, h) { return '<label class="log-choix"><span>' + t + '</span>' + h + '</label>'; }
    function galerie() {
      var V = window.visuelsPhotos;
      if (!S.liste || !V) return '';
      var m = S.mes && Array.isArray(S.mes.jalons) && Array.isArray(S.mes.lignes) ? S.mes : null;
      var sems = [0].concat(V.jalons), dernier = -1;
      sems.forEach(function (sem) { if (Object.keys(V.photosJalon(S.liste, sem)).length) dernier = sem; });
      function colDe(sem) { return m ? m.jalons.indexOf(sem) : -1; }
      function aDesMesures(sem) { var c = colDe(sem); return c >= 0 && m.lignes.some(function (l) { return l.v[c] != null; }); }
      function precedente(sem) { for (var k = sems.indexOf(sem) - 1; k >= 0; k--) if (aDesMesures(sems[k])) return sems[k]; return null; }
      var blocs = sems.map(function (sem) {
        var poses = V.photosJalon(S.liste, sem), cles = Object.keys(poses), col = colDe(sem), prec = precedente(sem), cp = prec == null ? -1 : colDe(prec);
        var dates = cles.map(function (k) { return poses[k].date; }).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d || ''); }).sort();
        var date = dates.length ? dates[dates.length - 1] : '';
        var sam = date && new Date(date + 'T12:00:00Z').getUTCDay() === 6;
        var libDate = date ? (sam ? 'Sam. ' : '') + dc(date) : '';
        var lignes = col >= 0 ? m.lignes.filter(function (l) { return l.v[col] != null; }) : [];
        var poidsTxt = '', chips = lignes.map(function (l) {
          var estPoids = /^poids/i.test(l.l), x = l.v[col];
          var d = (cp >= 0 && l.v[cp] != null) ? Math.round((x - l.v[cp]) * 10) / 10 : null;
          if (estPoids && !poidsTxt) poidsTxt = kg(x) + ' kg';
          return '<span style="white-space:nowrap"><b>' + esc(l.l) + '</b> ' + kg(x) + (estPoids ? ' kg' : ' cm') +
            (d == null ? '' : ' <small style="opacity:.8">(' + (d > 0 ? '+' : d < 0 ? '−' : '±') + kg(Math.abs(d)) + ')</small>') + '</span>';
        });
        if (!poidsTxt) {
          var pp = cles.map(function (k) { return poses[k].poids; }).filter(function (x) { return x != null; })[0];
          if (pp != null) { poidsTxt = kg(pp) + ' kg'; chips.unshift('<span style="white-space:nowrap"><b>Poids</b> ' + kg(pp) + ' kg</span>'); }
        }
        var ouvert = S.ouv && S.ouv[sem] !== undefined ? S.ouv[sem] : sem === dernier;
        var titre = 'Semaine ' + sem + (libDate ? ' · ' + libDate : '') + (poidsTxt ? ' · ' + poidsTxt : '') + (cles.length ? '' : ' · aucune photo');
        var h = '<details class="ph-jalon ph-sem" data-coach-jalon="' + sem + '" data-sem="' + sem + '"' + (ouvert ? ' open' : '') + '>' +
          '<summary style="font-weight:700;cursor:pointer;min-height:28px;font-size:16px">' + esc(titre) + '</summary>' +
          (chips.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin:10px 0 4px;font-size:14px">' + chips.join('') + '</div>' +
            (prec != null ? '<p class="notes" style="margin:0 0 8px">Entre parenthèses : écart avec la séance photo précédente (S' + prec + ').</p>' : '') :
            '<p class="notes">Mensurations non renseignées.</p>') +
          (cles.length < POSES.length ? '<p class="notes" style="margin:0 0 8px">' + esc(V.avancement(S.liste, sem)) + '</p>' : '') +
          '<div class="ph-grid ph-coach-grid">' + POSES.map(function (p) {
            var photo = poses[p[0]];
            if (!photo) return '<figure><div class="ph-vide">Pose manquante</div><figcaption>' + esc(p[1]) + '</figcaption></figure>';
            var datePrise = /^\d{4}-\d{2}-\d{2}$/.test(photo.datePrise || '') ? '<small>Prise le ' + esc(dc(photo.datePrise)) + '</small>' : '';
            return '<figure><img class="ph-th" style="cursor:zoom-in" data-coach-pose="' + esc(photo.id) + '" data-pose="' + esc(p[0]) + '" data-cap="' + esc(p[1] + ' · S' + sem + (libDate ? ' · ' + libDate : '')) + '" alt="' + esc(p[1] + ' · S' + sem) + '">' +
              '<figcaption>' + esc(p[1]) + datePrise + '</figcaption></figure>';
          }).join('') + '</div></details>';
        return h;
      });
      return '<section aria-label="Photos de progression"><h2>Photos de progression</h2>' + blocs.reverse().join('') + '</section>';
    }
    /* Visionneuse plein écran : zoom (pincer, double-toucher, molette), déplacement, passage à la même pose d'une autre séance. */
    function visionneuse(img) {
      var pose = img.dataset.pose, tous = Array.prototype.slice.call(box.querySelectorAll('img[data-coach-pose][data-pose="' + pose + '"]'));
      var i = tous.indexOf(img), sc = 1, tx = 0, ty = 0, pts = {}, d0 = 0, sc0 = 1, tap = 0;
      var ov = document.createElement('div'); ov.id = 'phc-vz';
      ov.style.cssText = 'position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;touch-action:none';
      ov.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top));color:#fff;font-size:15px"><button type="button" data-v="p" aria-label="Séance plus ancienne" style="min-width:44px;min-height:44px;font-size:22px;background:#222;color:#fff;border:0;border-radius:10px">‹</button><span id="phc-vc" style="flex:1;text-align:center"></span><button type="button" data-v="n" aria-label="Séance plus récente" style="min-width:44px;min-height:44px;font-size:22px;background:#222;color:#fff;border:0;border-radius:10px">›</button><button type="button" data-v="x" aria-label="Fermer" style="min-width:44px;min-height:44px;font-size:20px;background:#222;color:#fff;border:0;border-radius:10px">✕</button></div>' +
        '<div id="phc-vs" style="flex:1;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:none"><img id="phc-vi" alt="" draggable="false" style="max-width:100%;max-height:100%;object-fit:contain;transform-origin:center;user-select:none;-webkit-user-select:none;-webkit-user-drag:none;will-change:transform"></div>';
      document.body.appendChild(ov); var prevOv = document.body.style.overflow; document.body.style.overflow = 'hidden';
      var im = ov.querySelector('#phc-vi'), st = ov.querySelector('#phc-vs');
      function ap() { im.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; }
      function reset() { sc = 1; tx = 0; ty = 0; ap(); }
      function montrer() {
        var cur = tous[i]; reset(); ov.querySelector('#phc-vc').textContent = cur.dataset.cap || '';
        ov.querySelector('[data-v="p"]').disabled = i >= tous.length - 1; ov.querySelector('[data-v="n"]').disabled = i <= 0;
        im.removeAttribute('src');
        don(api, ref, cur.dataset.coachPose).then(function (src) { if (tous[i] === cur && ov.isConnected) im.src = src; }).catch(function () { ov.querySelector('#phc-vc').textContent += ' · Chargement impossible'; });
      }
      function fermer() {
        document.body.style.overflow = prevOv; document.removeEventListener('keydown', cle); ov.remove();
        if (window.fermerVisionneuseCoach === fermer) window.fermerVisionneuseCoach = null;
      }
      window.fermerVisionneuseCoach = fermer;
      function cle(e) { if (e.key === 'Escape') fermer(); else if (e.key === 'ArrowLeft' && i < tous.length - 1) { i++; montrer(); } else if (e.key === 'ArrowRight' && i > 0) { i--; montrer(); } }
      document.addEventListener('keydown', cle);
      ov.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-v]'); if (!b) return;
        if (b.dataset.v === 'x') fermer(); else if (b.dataset.v === 'p' && i < tous.length - 1) { i++; montrer(); } else if (b.dataset.v === 'n' && i > 0) { i--; montrer(); }
      });
      st.addEventListener('pointerdown', function (e) {
        try { st.setPointerCapture(e.pointerId); } catch (x) {}
        pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var a = Object.keys(pts).map(function (k) { return pts[k]; });
        if (a.length === 2) { d0 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1; sc0 = sc; }
        else { var t = Date.now(); if (t - tap < 300) { if (sc > 1.05) reset(); else { sc = 2.5; ap(); } } tap = t; }
      });
      st.addEventListener('pointermove', function (e) {
        var p = pts[e.pointerId]; if (!p) return;
        var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        var a = Object.keys(pts).map(function (k) { return pts[k]; });
        if (a.length === 2) { sc = Math.min(6, Math.max(1, sc0 * (Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) / d0))); ap(); }
        else if (sc > 1) { tx += dx; ty += dy; ap(); }
      });
      function fin(e) { delete pts[e.pointerId]; if (sc < 1.02) reset(); }
      st.addEventListener('pointerup', fin); st.addEventListener('pointercancel', fin);
      st.addEventListener('wheel', function (e) { e.preventDefault(); sc = Math.min(6, Math.max(1, sc * (e.deltaY < 0 ? 1.15 : 0.87))); if (sc === 1) { tx = 0; ty = 0; } ap(); }, { passive: false });
      montrer();
    }
    function chargerGalerie() {
      var photos = box.querySelectorAll('img[data-coach-pose]');
      function charger(img) {
        don(api, ref, img.dataset.coachPose).then(function (src) { if (img.isConnected) img.src = src; }).catch(function () {
          if (img.isConnected) img.alt += ' · Chargement impossible';
        });
      }
      if (!window.IntersectionObserver) return photos.forEach(charger);
      var observateur = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
          if (e.isIntersecting) { observateur.unobserve(e.target); charger(e.target); }
        });
      }, { rootMargin: '170px' });
      photos.forEach(function (img) { observateur.observe(img); });
      return observateur;
    }
    var observateurGalerie;
    function dessiner() {
      if (!box.isConnected || !exportation.open || epoch !== generation) return;
      var ouverts = Array.from(box.querySelectorAll('[data-coach-jalon] details[open]')).map(function (x) { return x.parentNode.dataset.coachJalon; });
      var G = S.liste ? groupes(S.liste) : [], h = '<div class="card" style="margin-top:10px">' + galerie() + '<h2>Comparaison avant/après</h2>' + (S.mes && window.visuelsPhotos && window.visuelsPhotos.tableMes ? window.visuelsPhotos.tableMes(esc, S.mes) : '');
      if (!S.liste) h += '<div class="lib">' + (S.err || 'Chargement des photos…') + '</div>';
      else if (G.length < 2) h += '<div class="lib">' + (G.length ? 'Une seule date de photos : il en faut deux pour créer un avant/après.' : 'Aucune photo pour ce client.') + '</div>';
      else {
        var opt = G.map(function (g, i) { return [g.date, 'Semaine ' + Math.max(0, Math.round((Date.parse(g.date) - Date.parse(G[0].date)) / 6048e5)) + ' · ' + dc(g.date) + (g.poids != null ? ' · ' + kg(g.poids) + ' kg' : '')]; });
        h += lab('Avant', sel('phc-a', S.a, opt)) + lab('Après', sel('phc-b', S.b, opt)) +
          '<div id="phc-ap"></div>' + lab('Titre (prénom)', '<input id="phc-t" class="ph-dt" value="' + esc(S.titre || '') + '">') +
          lab('Format', sel('phc-f', S.fmt, [['carrousel', 'Carrousel Instagram (4:5)'], ['story', 'Story (9:16)']])) +
          lab('Cadrage', sel('phc-c', S.cadre, [['remplir', 'Remplir le cadre'], ['entier', 'Photo entière (bords floutés)']])) +
          lab('Pose de la page mensurations', sel('phc-p', poseMes() || 'non', optsPoseMes())) +
          '<div id="phc-mc"></div>' +
          '<button class="s" id="phc-repb" style="width:100%;margin:2px 0 8px;min-height:44px">' + (S.repOuv ? '✕ Fermer les repères' : '📍 Placer les repères sur la photo') + '</button><div id="phc-rep"></div>' +
          lab('Visage', sel('phc-x', S.flou, [['0', 'Visible'], ['1', 'Flouté (mosaïque)']])) +
          (S.flou === '1' ? lab('Taille du flou', sel('phc-z', S.taille, [['1', 'Normale'], ['1.35', 'Large (photo coupée aux genoux)']])) : '') +
          '<button class="p" id="phc-go" style="width:100%"' + (S.occ ? ' disabled' : '') + '>Créer les visuels</button>';
      }
      h += '<p class="lib" id="phc-m" style="margin-top:10px">' + esc(S.msg) + '</p>';
      if (S.vis.length) {
        h += '<button class="p" id="phc-save" style="width:100%;margin:6px 0 12px">💾 Enregistrer dans Photos (' + S.vis.length + ')</button>';
        S.vis.forEach(function (o, i) { h += '<div style="margin-bottom:12px"><img src="' + o.url + '" alt="' + esc(o.nom) + '" style="width:100%;display:block;border-radius:12px;border:1px solid var(--line)"><button class="s" data-un="' + i + '" style="width:100%;margin-top:6px;min-height:44px">💾 ' + esc(o.nom) + '</button></div>'; });
      }
      box.innerHTML = h + '</div>';
      ouverts.forEach(function (sem) {
        var details = box.querySelector('[data-coach-jalon="' + sem + '"] details');
        if (details) details.open = true;
      });
      if (observateurGalerie) observateurGalerie.disconnect();
      observateurGalerie = chargerGalerie();
      Array.prototype.forEach.call(box.querySelectorAll('details.ph-sem'), function (d) {
        d.addEventListener('toggle', function () { S.ouv = S.ouv || {}; S.ouv[d.dataset.sem] = d.open; });
      });
      if (!box.__vz) { box.__vz = true; box.addEventListener('click', function (e) { var im = e.target.closest && e.target.closest('img[data-coach-pose]'); if (im) visionneuse(im); }); }
      var $ = function (s) { return box.querySelector(s); };
      if ($('#phc-a')) {
        $('#phc-a').onchange = function () { S.a = this.value; apercu(); };
        $('#phc-b').onchange = function () { S.b = this.value; apercu(); };
        $('#phc-t').oninput = function () { S.titre = this.value; };
        $('#phc-f').onchange = function () { S.fmt = this.value; };
        $('#phc-c').onchange = function () { S.cadre = this.value; };
        $('#phc-p').onchange = function () { S.posem = this.value; if (S.repOuv) reperes(); };
        $('#phc-repb').onclick = function () { S.repOuv = !S.repOuv; this.textContent = S.repOuv ? '✕ Fermer les repères' : '📍 Placer les repères sur la photo'; reperes(); };
        $('#phc-x').onchange = function () { S.flou = this.value; dessiner(); };
        if ($('#phc-z')) $('#phc-z').onchange = function () { S.taille = this.value; };
        $('#phc-go').onclick = generer;
        apercu();
      }
      if ($('#phc-save')) $('#phc-save').onclick = function () { partager(S.vis.map(function (o) { return o.fichier; })); };
      Array.prototype.forEach.call(box.querySelectorAll('[data-un]'), function (b) { b.onclick = function () { partager([S.vis[+b.dataset.un].fichier]); }; });
    }
    /* Page mensurations : pose choisie, repères (points sur la photo « après ») mémorisés par photo. */
    function communes() {
      var G = S.liste ? groupes(S.liste) : [], ga = G.filter(function (g) { return g.date === S.a; })[0], gb = G.filter(function (g) { return g.date === S.b; })[0];
      return ga && gb ? POSES.filter(function (p) { return ga.poses[p[0]] && gb.poses[p[0]]; }) : [];
    }
    function poseMes() {
      if (S.posem === 'non') return null;
      var c = communes(), ok = c.filter(function (p) { return p[0] === S.posem; })[0] || c.filter(function (p) { return p[0] === 'face'; })[0] || c[0];
      return ok ? ok[0] : null;
    }
    function optsPoseMes() { return communes().map(function (p) { return [p[0], p[1]]; }).concat([['non', 'Aucune (sans page mensurations)']]); }
    function lirePins(id) { try { return JSON.parse(coachLocal.getItem('nk_rep_' + id) || 'null'); } catch (e) { return null; } }
    function ecrirePins(id, p) { try { if (p) coachLocal.setItem('nk_rep_' + id, JSON.stringify(p)); else coachLocal.removeItem('nk_rep_' + id); } catch (e) {} }
    function jalonDe(g) { var r = null; Object.keys(g.poses).forEach(function (k) { if (r == null && g.poses[k].jalon != null) r = g.poses[k].jalon; }); return r; }
    function majPoses() {
      var s = box.querySelector('#phc-p'); if (!s) return;
      var cur = poseMes() || 'non';
      s.innerHTML = optsPoseMes().map(function (o) { return '<option value="' + esc(o[0]) + '"' + (cur === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
      majCases();
      if (S.repOuv) reperes();
    }
    // Cases à cocher : mesures à afficher sur la page mensurations (mollets déjà exclus pour les femmes)
    function majCases() {
      var el = box.querySelector('#phc-mc'); if (!el) return;
      var V = window.visuelsPhotos, G = S.liste ? groupes(S.liste) : [], ga = G.filter(function (g) { return g.date === S.a; })[0], gb = G.filter(function (g) { return g.date === S.b; })[0];
      var ja = ga ? jalonDe(ga) : null, jb = gb ? jalonDe(gb) : null;
      var L = V && V.mesuresPage && S.mes && ja != null && jb != null ? V.mesuresPage(S.mes, ja, jb) : [];
      if (!L.length) { el.innerHTML = '<p class="lib" style="margin:0 0 8px">Mensurations à afficher : aucune renseignée aux deux semaines choisies.</p>'; return; }
      S.masq = S.masq || {};
      el.innerHTML = '<p class="lib" style="margin:0 0 4px"><b>Mensurations à afficher sur la page</b> (décoche celles à masquer)</p>' + L.map(function (r) {
        var e = String(Math.abs(r.e)).replace('.', ',');
        return '<label style="display:flex;align-items:center;gap:10px;min-height:40px"><input type="checkbox" data-mk="' + esc(r.k) + '"' + (S.masq[r.k] ? '' : ' checked') + ' style="width:22px;height:22px"><span>' + esc(r.lib) + ' <span class="lib">(' + (r.e > 0 ? '+' : r.e < 0 ? '−' : '') + e + ' cm)</span></span></label>';
      }).join('');
      Array.prototype.forEach.call(el.querySelectorAll('input[data-mk]'), function (c) { c.onchange = function () { S.masq[c.dataset.mk] = !c.checked; }; });
    }
    function reperes() {
      var el = box.querySelector('#phc-rep'); if (!el) return;
      if (!S.repOuv) { el.innerHTML = ''; return; }
      var V = window.visuelsPhotos, G = S.liste ? groupes(S.liste) : [], gb = G.filter(function (g) { return g.date === S.b; })[0], pose = poseMes(), ph = gb && pose && gb.poses[pose];
      if (!ph || !V || !V.reperesDefaut) { el.innerHTML = '<p class="lib">Choisis deux dates avec une pose commune.</p>'; return; }
      el.innerHTML = '<p class="lib">Chargement de la photo…</p>';
      don(api, ref, ph.id).then(function (d) { return Promise.all([d, image(d)]); }).then(function (r) {
        if (!S.repOuv || !el.isConnected) return;
        var P = Object.assign({}, V.reperesDefaut(r[1]), lirePins(ph.id) || {}), n = 0;
        var pts = V.REPERES.map(function (d) {
          n++; var p = P[d[0]] || [0.5, 0.5];
          return '<div data-k="' + d[0] + '" style="position:absolute;left:' + (p[0] * 100) + '%;top:' + (p[1] * 100) + '%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#0770f9;border:3px solid #fff;color:#fff;font:700 14px/24px sans-serif;text-align:center;touch-action:none;box-shadow:0 0 0 1px #000">' + n + '</div>';
        }).join('');
        el.innerHTML = '<p class="lib" style="margin:0 0 6px">Glisse chaque point sur le bon muscle de la photo « après ». ' + V.REPERES.map(function (d, i) { return '<b>' + (i + 1) + '</b> ' + esc(d[1]); }).join(' · ') + '. Épaules : celle qui est à gauche sur la photo. Bras : le biceps.</p>' +
          '<div id="phc-rz" style="position:relative;width:100%;max-width:340px;margin:0 auto 8px;touch-action:none;user-select:none;-webkit-user-select:none"><img src="' + r[0] + '" alt="" style="width:100%;display:block;border-radius:10px;pointer-events:none">' + pts + '</div>' +
          '<button class="s" id="phc-rr" style="width:100%;margin-bottom:8px;min-height:44px">↺ Remettre les repères par défaut</button>';
        var zone = el.querySelector('#phc-rz');
        Array.prototype.forEach.call(zone.querySelectorAll('[data-k]'), function (pt) {
          pt.addEventListener('pointerdown', function (e) { e.preventDefault(); pt.setPointerCapture(e.pointerId); pt.__go = true; });
          pt.addEventListener('pointermove', function (e) {
            if (!pt.__go) return; var b = zone.getBoundingClientRect();
            var u = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), v = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
            pt.style.left = (u * 100) + '%'; pt.style.top = (v * 100) + '%'; P[pt.dataset.k] = [u, v];
          });
          var fin = function () { if (pt.__go) { pt.__go = false; ecrirePins(ph.id, P); } };
          pt.addEventListener('pointerup', fin); pt.addEventListener('pointercancel', fin);
        });
        el.querySelector('#phc-rr').onclick = function () { ecrirePins(ph.id, null); reperes(); };
      }).catch(function () { el.innerHTML = '<p class="lib">Photo indisponible.</p>'; });
    }
    function pageMensurations(ga, gb, taille) {
      var V = window.visuelsPhotos, pose = poseMes(); S.note = '';
      if (!pose || !V || !V.pageMes) return Promise.resolve(null);
      var ja = jalonDe(ga), jb = jalonDe(gb), lignes = ja == null || jb == null ? [] : V.mesuresPage(S.mes, ja, jb, S.masq || {});
      if (!lignes.length) { S.note = 'Page mensurations non créée : aucune mensuration à afficher pour les deux semaines choisies (non renseignées, ou toutes décochées).'; return Promise.resolve(null); }
      var pa = ga.poses[pose], pb = gb.poses[pose];
      return Promise.all([don(api, ref, pa.id), don(api, ref, pb.id)]).then(function (d) { return Promise.all([image(d[0]), image(d[1])]); })
        .then(function (im) { var pins = Object.assign({}, V.reperesDefaut(im[1]), lirePins(pb.id) || {}); return S.flou === '1' ? Promise.all([flouter(im[0], taille), flouter(im[1], taille)]).then(function (f) { return [f, pins]; }) : [im, pins]; })
        .then(function (r) {
          return { nom: 'Mensurations', c: V.pageMes({ titre: String(S.titre || '').trim(), sous: sousTitre(ga, gb), av: { img: r[0][0], date: ga.date, poids: ga.poids, sem: ja }, ap: { img: r[0][1], date: gb.date, poids: gb.poids, sem: jb }, cadre: S.cadre, lignes: lignes, pins: r[1] }) };
        }).catch(function () { S.note = 'Page mensurations non créée (erreur).'; return null; });
    }
    function apercu() {
      var el = box.querySelector('#phc-ap'); if (!el || !S.liste) return;
      var G = groupes(S.liste), ga = G.filter(function (g) { return g.date === S.a; })[0], gb = G.filter(function (g) { return g.date === S.b; })[0];
      var h = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:13px;font-weight:700;margin:4px 0 0"><span>Avant' + (ga ? ' · ' + dc(ga.date) : '') + '</span><span>Après' + (gb ? ' · ' + dc(gb.date) : '') + '</span></div>';
      POSES.forEach(function (p) {
        var a = ga && ga.poses[p[0]], b = gb && gb.poses[p[0]];
        if (!a && !b) return;
        var im = function (x) { return x ? '<img class="ph-th" data-pid="' + esc(x.id) + '" alt="' + esc(p[1]) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">' : '<div class="ph-vide">—</div>'; };
        h += '<div class="ph-cp">' + esc(p[1]) + '</div><div class="ph-cr">' + im(a) + im(b) + '</div>';
      });
      h += '<div style="height:12px"></div>';
      el.innerHTML = h;
      Array.prototype.forEach.call(el.querySelectorAll('img[data-pid]'), function (i) { don(api, ref, i.dataset.pid).then(function (d) { i.src = d; }).catch(function () {}); });
      majPoses();
    }
    function msg(t) { S.msg = t; var e = box.querySelector('#phc-m'); if (e) e.textContent = t; }
    function partager(fs) {
      if (navigator.canShare && navigator.canShare({ files: fs })) {
        navigator.share({ files: fs, title: 'NEYKRA' }).catch(function (e) { if (!e || e.name !== 'AbortError') msg('Partage impossible. Touche longuement une image pour l’enregistrer.'); });
      } else msg('Partage indisponible ici : touche longuement une image pour l’enregistrer.');
    }
    function generer() {
      var G = groupes(S.liste), ga = G.filter(function (g) { return g.date === S.a; })[0], gb = G.filter(function (g) { return g.date === S.b; })[0];
      if (!ga || !gb || ga.date === gb.date) return msg('Choisis deux dates différentes.');
      if (ga.date > gb.date) { var tmp = ga; ga = gb; gb = tmp; }
      var poses = POSES.filter(function (p) { return ga.poses[p[0]] && gb.poses[p[0]]; });
      if (!poses.length) return msg('Aucune pose en commun entre ces deux dates.');
      var titre = String(S.titre || '').trim(); if (!titre) return msg('Indique le titre (prénom).');
      var V = window.visuelsPhotos, taille = Number(S.taille) || 1;
      S.occ = true; S.vis.forEach(function (o) { URL.revokeObjectURL(o.url); }); S.vis = []; S.msg = 'Création des visuels…'; dessiner();
      V.polices().then(function () {
        return Promise.all(poses.map(function (p) {
          return Promise.all([don(api, ref, ga.poses[p[0]].id), don(api, ref, gb.poses[p[0]].id)]).then(function (d) { return Promise.all([image(d[0]), image(d[1])]); })
            .then(function (im) { return S.flou === '1' ? Promise.all([flouter(im[0], taille), flouter(im[1], taille)]) : im; })
            .then(function (im) { return { nom: p[1], c: V.visuel({ fmt: S.fmt, titre: titre, sous: sousTitre(ga, gb), av: { img: im[0], date: ga.date, poids: ga.poids }, ap: { img: im[1], date: gb.date, poids: gb.poids }, cadre: S.cadre }) }; });
        }));
      }).then(function (liste) {
        return S.fmt === 'carrousel' ? pageMensurations(ga, gb, taille).then(function (pm) { if (pm) liste.push(pm); return liste; }) : liste;
      }).then(function (liste) {
        if (S.fmt === 'carrousel') liste.push({ nom: 'Page finale', c: V.pageFin() });
        return Promise.all(liste.map(function (o, i) {
          return new Promise(function (ok) { o.c.toBlob(ok, 'image/jpeg', 0.92); }).then(function (b) {
            return { nom: o.nom, fichier: new File([b], 'neykra-' + S.fmt + '-' + (i + 1) + '.jpg', { type: 'image/jpeg' }), url: URL.createObjectURL(b) };
          });
        }));
      }).then(function (vis) {
        if (epoch !== generation) { vis.forEach(o => URL.revokeObjectURL(o.url)); return; }
        S.vis = vis; S.msg = vis.length + ' visuel(s) prêt(s).' + (S.note ? ' ' + S.note : ''); })
        .catch(function () { S.msg = 'Création impossible. Vérifie la connexion.'; })
        .then(function () { S.occ = false; dessiner(); });
    }
    S.actualiser = function () {
      if (!racine.isConnected || epoch !== generation) return;
      const zoneV4 = racine.querySelector('[data-v4-comparateur]');
      window.NK_COMPARATEUR.monter(zoneV4,{ref,prenom:S.prenom,photos:S.liste,charge:S.charge,erreur:S.err,mesures:S.mes,source:id=>don(api,ref,id),stockage:coachLocal});
      window.NK_COACH_PHOTOS.lier(comparateur,S,semaineCible,esc,id => don(api,ref,id),() => charger(true));
      dessiner();
    };
    function charger(force) {
      if (epoch !== generation || !racine.isConnected || S.charge) return;
      if (force) {
        S.err=''; S.suiviErreur=false; S.suivi=null; S.liste=null; S.mes=null;
        IMG.forEach((_,cle) => { if (JSON.parse(cle)[0]===ref) IMG.delete(cle); });
      }
      if (S.liste && S.suivi && S.mes && Date.now() - S.date < 120000) return;
      S.charge=true;
      const lire = (a, appliquer, echec) => api({a,ref}).then(r => {
        if (epoch === generation) appliquer(r);
      }).catch(() => { if (epoch === generation) echec?.(); });
      Promise.all([
        lire('coach_photos', r => {
          S.liste=r.photos || []; S.prenom=r.prenom || ''; S.err='';
          if (!S.titre) S.titre=S.prenom;
          const G=groupes(S.liste);
          if (!G.some(g=>g.date===S.a)) S.a=G[0]?.date;
          if (!G.some(g=>g.date===S.b)) S.b=G.at(-1)?.date;
        }, () => { S.err='Photos indisponibles pour ce client.'; }),
        lire('coach_photo_mesures', r => { S.mes=r; }),
        lire('coach_photos_suivi', r => { S.suivi=r; S.suiviErreur=false; }, () => { S.suiviErreur=true; })
      ]).finally(() => {
        S.charge=false;
        if (epoch === generation) { S.date=Date.now(); S.actualiser(); }
      });
      S.actualiser();
    }
    charger(false);
    S.actualiser();
  };
})();







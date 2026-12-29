/* Succès NEYKRA : score, rang (A coloré), pseudo, boîtes à ouvrir et animations. Module autonome. */
(function () {
  'use strict';
  var CAT = { entrainement: ['Entraînement', '#0770F9'], nutrition: ['Nutrition', '#4CC38A'], pas: ['Pas', '#2FD0C8'], sommeil: ['Sommeil', '#A78BFA'], assiduite: ['Assiduité', '#F2C14E'], partage: ['Partage', '#FF6B8B'], coach: ['Objectifs de ton coach', '#FFFFFF'] };
  var ORDRE = ['entrainement', 'nutrition', 'pas', 'sommeil', 'assiduite', 'partage', 'coach'];
  var RANG = ['bronze', 'argent', 'or', 'platine', 'sommet'];
  var RCOL = ['#CD7F32', '#C9D1D9', '#F2C14E', '#B58CFF', '#0770F9'];
  var SANS_GRADE='#8392a2', NOMG=['Bronze','Argent','Or','Platine','Diamant'];
  function couleurGrade(r){return RCOL[r]||SANS_GRADE;}
  function nomGrade(r){return r>=0?'Rang '+NOMG[r]:'Pas encore de rang';}
  var GS = NEYKRA.seuils;
  var D = null, dernier = 0, enCours = null, ecran = null;
  var reduit = false; try { reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function tok() { if(location.pathname.endsWith("/qa/training.html"))return ""; try { const id=JSON.parse(localStorage.getItem('nk_token'))||'';return window.NK_PRIVATE&&!window.NK_PRIVATE.same(id)?'':id; } catch (e) { return ''; } }
  function appel(a, extra) {
    if (!window.NEKRA_API || !tok() || !window.NK_ACCESS_READY?.()) return Promise.reject({ err: 'CONFIG' });
    return window.NK_CAPACITE.envoyer(Object.assign({ a: a, k: tok() }, extra || {}))
      .then(function (j) { if (!j.ok) throw j; return j; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nb(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }
  function son() { if(location.pathname.endsWith("/qa/training.html"))return window.NK_SON?.estActif?.(); try { return localStorage.getItem((window.NK_PRIVATE?.key('nk_son')||'nk_son')) !== '0'; } catch (e) { return true; } }

  /* ---------- Badge : le A du logo, seule la couleur change ---------- */
  function badgeA(i, w, ch, st) {
    var P = '3,26 25.6,0 48,26 41.3,26 25.6,7 9.7,26', D = 9.5, ST = '<polygon class="sc-star" style="transform-box:fill-box;transform-origin:center" points="25.6,-17 27.6,-11.5 33.4,-11.5 28.7,-8.2 30.5,-2.6 25.6,-6 20.7,-2.6 22.5,-8.2 17.8,-11.5 23.6,-11.5" fill="#fff"/>';
    if (i < 0 || !ch) {
      var c0 = i >= 0 ? RCOL[i] : '#4a4f55', s0 = i >= 0 ? '<polygon points="' + P + '" fill="' + c0 + '"/>' : '<polygon points="' + P + '" fill="'+SANS_GRADE+'" fill-opacity=".16" stroke="'+SANS_GRADE+'" stroke-width="1.2"/>';
      if (i === 4 && ch === undefined) s0 += ST;
      return '<svg width="' + (w || 44) + '" viewBox="' + (ch === 0 ? (st === 'room' ? '-4 -20 58 50' : '-4 -4 58 34') : '-4 -20 58 50') + '" aria-hidden="true">' + s0 + '</svg>';
    }
    var c = RCOL[i], s = '', star = (ch === 5 && st !== false) || st === true, top = (star || st === 'room') ? -20 : -4, bas = 26 + (ch - 1) * D + 4;
    for (var k = ch - 1; k >= 0; k--) s += '<g transform="translate(0,' + ((ch - 1 - k) * D) + ')"><polygon class="sc-ch" data-k="' + k + '" points="' + P + '" fill="' + c + '"/></g>';
    if (star) s += ST;
    return '<svg width="' + (w || 44) + '" viewBox="-4 ' + top + ' 58 ' + (bas - top) + '" aria-hidden="true">' + s + '</svg>';
  }
  function rangIdx(r) { return RANG.indexOf(r); }
  function tierOf(g) { return g < 0 ? -1 : Math.min(4, Math.floor(g / 6)); }
  function formation(){return window.NK4?.snapshot?.()||{xp:0,annuel:false,acquis:0,total:window.NK_TRAINING_DATA?.cat?.length||108};}
  function gradeDe(sc) { return NEYKRA.grade(sc,formation().annuel===true).index; }
  function nomRang(sc){var i=gradeDe(sc);return i<0?'Pas encore de rang':NEYKRA.grade(GS[i],true).nom;}
  function chev(sc) { var g = gradeDe(sc); return g < 0 ? 0 : Math.min(5,g % 6 + 1); }
  function etoile(sc){var g=gradeDe(sc);return g>=0&&g%6===5;}
  function suivant(score) { var g = gradeDe(score); if (g >= 29) return null; return { seuil: GS[g + 1], i: tierOf(g + 1), avant: g >= 0 ? GS[g] : 0 }; }
  function rar(s) { return s.pts >= 100 ? 2 : s.pts >= 40 ? 1 : 0; }
  function rangDe(sc) { return tierOf(gradeDe(sc)); }
  var compteOuvertures = '', ouvertures = new Set(), synchronisations = new Set(), prochainEssai = new Map();
  function cleOuvertures() { return 'nk_succes_ouverts_v3:' + compteOuvertures; }
  function retenirOuvertures() {
    if (!compteOuvertures) return;
    try {
      var deja = JSON.parse(localStorage.getItem(cleOuvertures()) || '[]');
      deja.forEach(function (id) { ouvertures.add(String(id)); });
      localStorage.setItem(cleOuvertures(), JSON.stringify(Array.from(ouvertures)));
    } catch (ignore) {}
  }
  function ouverturesDuCompte() {
    var compte = tok();
    if (compte !== compteOuvertures) {
      compteOuvertures = compte;
      ouvertures = new Set();
      synchronisations = new Set();
      prochainEssai = new Map();
      try {
        if (compte) ouvertures = new Set(JSON.parse(localStorage.getItem(cleOuvertures()) || '[]').map(String));
      } catch (ignore) {}
    }
    return ouvertures;
  }
  function estOuvert(s) { return s.ouvert || ouverturesDuCompte().has(String(s.id)); }
  function synchroniserOuverture(id) {
    var requetes = synchronisations, attente = prochainEssai, cle = String(id);
    if (requetes.has(cle) || (attente.get(cle) || 0) > Date.now()) return;
    requetes.add(cle);
    attente.set(cle, Date.now() + 30000);
    // Seule la relecture du profil confirme l’état serveur. Un accusé OK peut précéder cette relecture.
    appel('succes_ouvrir', { id: id }).catch(function () {}).finally(function () { requetes.delete(cle); });
  }
  function synchroniserOuvertures() {
    var registre = ouverturesDuCompte();
    (D.succes || []).forEach(function (s) {
      if (s.ouvert) registre.add(String(s.id));
      else if (s.gagne && registre.has(String(s.id))) synchroniserOuverture(s.id);
    });
    retenirOuvertures();
  }
  function enregistrerOuverture(s) {
    ouverturesDuCompte().add(String(s.id));
    retenirOuvertures();
    majTuiles();
    synchroniserOuverture(s.id);
  }
  window.addEventListener('storage', function (e) {
    if (!compteOuvertures || e.key !== cleOuvertures()) return;
    try { JSON.parse(e.newValue || '[]').forEach(function (id) { ouvertures.add(String(id)); }); } catch (ignore) {}
    majTuiles();
    if (ecran) dessinerEcran();
  });
  function enAttente() { var p = 0; (D && D.succes ? D.succes : []).forEach(function (x) { if (x.gagne && !estOuvert(x)) p += x.pts; }); return p; }
  function pointsSucces() { return D ? Math.max(0, (Number(D.score) || 0) - enAttente()) : 0; }
  function scoreAff() { return pointsSucces()+formation().xp; }
  function rangAff() { return rangDe(scoreAff()); }
  function pctNiv(sc) { var n = suivant(sc); return n ? Math.min(100, Math.floor((sc - n.avant) / (n.seuil - n.avant) * 100)) : 100; }
  function cleRang(){return 'nk_rang_v2:'+tok();}
  function rangVu() { try { var v = localStorage.getItem(cleRang()); return v === null ? null : parseInt(v, 10); } catch (e) { return null; } }
  function setRangVu(i) { try { localStorage.setItem(cleRang(), String(i)); } catch (e) {} }

  /* ---------- Chargement ---------- */
  var compteCharge = '';
  function charger(force) {
    var compte = tok();
    if (compte !== compteCharge) {
      compteCharge = compte;
      D = null;
      enCours = null;
      dernier = 0;
      ouverturesDuCompte();
    }
    if (!compte || !window.NK_ACCESS_READY?.()) return Promise.resolve(null);
    if (enCours) return enCours;
    if (!force && D && Date.now() - dernier < 20000) return Promise.resolve(D);
    var requete = appel('succes').then(function (j) {
      if (tok() !== compte || enCours !== requete || !window.NK_ACCESS_READY?.()) return null;
      D = j;
      dernier = Date.now();
      try { if(j.besoinPseudo)localStorage.removeItem('nk_succes:'+compte);else localStorage.setItem('nk_succes:' + compte, JSON.stringify(j)); } catch (e) {}
      if (j.besoinPseudo) {
        window.dispatchEvent(new Event('nk-pseudo-requis'));
        if (!pseudoReporte()) pseudoEcran();
      } else {
        synchroniserOuvertures();
        if (rangVu() === null) setRangVu(gradeDe(scoreAff()));
      }
      majTuiles(); appliquerChimie();
      return j;
    }).catch(function () { return null; }).finally(function () {
      if (enCours === requete) enCours = null;
    });
    enCours = requete;
    return enCours;
  }
  window.addEventListener('online', function () { charger(true); });
  function nbBoites() { return D && D.succes ? D.succes.filter(function (x) { return x.gagne && !estOuvert(x); }) : []; }

  /* ---------- Style ---------- */
  var st = document.createElement('style');
  st.textContent = '.sc-tuile{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 10px;padding:8px 12px;border-radius:14px;background:#0770F91a;border:1px solid #0770F955;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
    '.sc-tuile .sc-a{width:36px;flex:none}.sc-tuile b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sc-pts{font-weight:800;font-size:14px;color:#d6e4ff;white-space:nowrap}.sc-tuile small{display:block;color:#9fb0c2;font-size:12.5px;margin-top:2px}.sc-bar{height:5px;border-radius:3px;background:#ffffff1f;margin-top:7px;overflow:hidden}.sc-bar i{display:block;height:100%;background:#0770F9;border-radius:3px}' +
    '.sc-pastille{display:inline-block;margin-top:6px;padding:2px 10px;border-radius:99px;background:#F2C14E;color:#241a00;font-size:12px;font-weight:800}' +
    '.sc-ov{position:fixed;inset:0;z-index:99990;background:#0b0c0d;color:#E4E5E7;overflow:auto;padding:calc(env(safe-area-inset-top) + 14px) 16px 40px;font-family:var(--font,Manrope,system-ui,sans-serif)}' +
    '.sc-ov h2{font-size:22px;margin:0 0 4px}.sc-ov p{margin:0 0 10px;line-height:1.55;color:#C3C9CF;font-size:14.5px}.sc-x{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 8px);width:40px;height:40px;border-radius:50%;border:1px solid #34373B;background:#202225;color:#fff;font-size:20px}' +
    '.sc-btn{display:block;width:100%;padding:14px;border:0;border-radius:12px;background:#0770F9;color:#fff;font:inherit;font-weight:800;font-size:16px;margin:10px 0}.sc-btn.sec{background:#202225;border:1px solid #34373B;font-weight:600}' +
    '.sc-in{width:100%;padding:13px;border-radius:12px;border:1px solid #34373B;background:#141516;color:#fff;font:inherit;font-size:18px;letter-spacing:.04em}.sc-err{color:#ff7a59;font-size:13.5px;min-height:20px;margin:6px 0}' +
    '.sc-cat{margin:18px 0 6px;font-size:15px;font-weight:800;display:flex;align-items:center;gap:8px}.sc-cat i{width:10px;height:10px;border-radius:50%}.sc-cat span{margin-left:auto;color:#8B939B;font-weight:600;font-size:13px}' +
    '.sc-ligne{display:flex;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #1b1f23}.sc-ligne b{display:block;font-size:14.5px}.sc-ligne small{color:#9fa6ad;font-size:12.5px}.sc-ico{width:34px;height:34px;flex:none;border-radius:50%;border:2px solid;display:grid;place-items:center;font-size:14px;font-weight:800}' +
    '.sc-fiche{margin-top:22px;border:1px solid #2a2f35;border-radius:14px;padding:14px}.sc-niv{display:flex;align-items:center;gap:12px;padding:6px 0;font-size:14px}.sc-niv .sc-a{width:42px;flex:none}' +
    '.sc-scene{position:fixed;inset:0;z-index:99995;background:#0b0c0d;display:flex;flex-direction:column;align-items:center;justify-content:center}.sc-svg{width:min(82vw,340px);height:min(82vw,340px);overflow:visible}' +
    '.sc-carte{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 20px);max-width:460px;margin:0 auto;padding:16px;border-radius:16px;background:#15171a;border:1px solid var(--cc);opacity:0;transform:translateY(24px);transition:.5s}.sc-carte.on{opacity:1;transform:none}' +
    '.sc-carte small.k{display:block;color:var(--cc);font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.sc-carte b{display:block;font-size:20px;margin:4px 0}.sc-carte p{margin:0 0 6px;color:#C3C9CF;font-size:14.5px;line-height:1.5}.sc-carte .pt{color:#fff;font-weight:800;font-size:14px}' +
    '.sc-carte .rg{display:flex;gap:8px}.sc-carte .rg button{flex:1;margin:8px 0 0}' +
    '.sc-att .core{transform-box:fill-box;transform-origin:center;animation:scPulse var(--pv,1.1s) ease-in-out infinite}.sc-ouv .core{animation:scOuv .7s ease-in forwards}.sc-rev .core{animation:scIn .9s ease-out both}' +
    '@keyframes scPulse{50%{transform:scale(1.13)}}@keyframes scShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes scOuv{to{transform:scale(3.2);opacity:0}}' +
    '.sc-svg .fx{opacity:0}.sc-rev .fx{animation:scIn .8s ease-out forwards;animation-delay:var(--d,0s)}@keyframes scIn{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}' +
    '.sc-svg .fx,.sc-svg .tb{transform-box:fill-box;transform-origin:center}.sc-spin{animation:scSpin 14s linear infinite}.sc-spin2{animation:scSpin 9s linear infinite reverse}@keyframes scSpin{to{transform:rotate(360deg)}}' +
    '.sc-rev .draw{stroke-dasharray:var(--l,400);stroke-dashoffset:var(--l,400);animation:scDraw 1.2s ease-out forwards;animation-delay:var(--d,0s);opacity:1}@keyframes scDraw{to{stroke-dashoffset:0}}' +
    '.sc-rev .sweep{animation:scSpin 2.4s linear infinite}.sc-rev .blink{animation:scBlink 1.4s ease-in-out infinite;animation-delay:var(--d,0s)}@keyframes scBlink{0%,100%{opacity:1}50%{opacity:.25}}' +
    '.sc-flash{position:absolute;inset:0;background:var(--cc);opacity:0;pointer-events:none}.sc-flash.on{animation:scFlash .6s ease-out}@keyframes scFlash{0%{opacity:.55}100%{opacity:0}}' +
    '.sc-svg .draw,.sc-svg .blink,.sc-svg .irisg{opacity:0}.sc-rev .irisg{animation:scIrisO 1.2s cubic-bezier(.2,.8,.2,1) forwards}@keyframes scIrisO{from{opacity:0;transform:scale(.45) rotate(-50deg)}to{opacity:1;transform:none}}' +
    '.sc-barr{display:flex;align-items:center;gap:8px;margin-top:7px}.sc-barr .sc-bar{flex:1;margin:0}.sc-barr em{font-style:normal;font-size:12.5px;font-weight:800;color:#d6e4ff;min-width:36px;text-align:right}' +
    '.sc-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sc-tg{position:relative;border:1px solid #23272c;border-radius:12px;background:#121416;padding:10px 6px 9px;color:#dfe3e7;font:inherit;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:92px;cursor:pointer}.sc-tg svg{width:40px;height:40px}.sc-tg span{font-size:12px;line-height:1.2;text-align:center;color:#c3c9cf;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.sc-tg.ver{cursor:default;border-style:dashed;background:#0e1012}.sc-tg.ver span{color:#5b626a}.sc-tg.ver.obj span{color:#c3c9cf}.sc-tg.att{animation:scGlow 1.6s ease-in-out infinite}@keyframes scGlow{50%{box-shadow:0 0 14px var(--cc)}}.sc-tg i.j{position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:#F2C14E;box-shadow:0 0 6px #F2C14E}' +
    '.sc-niv.rv{width:100%;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}.sc-niv em{margin-left:auto;font-style:normal;font-size:12px;color:#7fb2ff}' +
    '.sc-rang{background:radial-gradient(circle at 50% 45%,#10151c,#0b0c0d 70%)}.sc-rb{position:relative;width:170px;height:147px}.sc-rb>div{position:absolute;inset:0}.sc-rb1{opacity:0}.sc-rt{text-align:center;margin-top:26px;opacity:0;padding:0 24px}.sc-rt small{display:block;color:var(--cc);font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.sc-rt b{display:block;font-size:30px;margin:6px 0}.sc-rt p{margin:0;color:#C3C9CF;font-size:15px;line-height:1.5}.sc-rbtn{position:absolute;left:20px;right:20px;bottom:calc(env(safe-area-inset-bottom) + 24px);width:auto;max-width:460px;margin:0 auto;opacity:0;pointer-events:none}' +
    '.sc-rb>div{align-items:flex-start;justify-content:center;display:flex}.sc-rb svg{overflow:visible}.sc-rb0{opacity:.25}.sc-rcore{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px}.sc-rays{position:absolute;width:460px;height:460px;margin:-230px 0 0 -230px;border-radius:50%;background:repeating-conic-gradient(var(--cc) 0 3deg,transparent 3deg 15deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 66%);mask:radial-gradient(circle,#000 12%,transparent 66%);opacity:0;pointer-events:none}.sc-aide2{margin-top:30px;color:#8B939B;font-size:14px}' +
    '.sc-pills{display:flex;align-items:center;gap:8px;margin:0 0 8px 54px}.sc-pills em{font-style:normal;font-size:12px;color:#7fb2ff}.sc-pill{width:34px;height:34px;border-radius:50%;border:1px solid #34373B;background:#15171a;color:#fff;font:inherit;font-weight:700}';
  document.head.appendChild(st);

  /* ---------- Sons (WebAudio) : attente, ouverture et révélation propres à chaque animation ---------- */
  var AC = null, VOL = 0.4, VF = 1, rangSources = null;
  function ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function ton(f, t0, d, type, v, f2) {
    var a = ctx(); if (!a || !son()) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((v || 0.3) * VOL * VF, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05);
    if (rangSources) rangSources.push(o);
  }
  var SONS = {
    porte: { att: function () { [0, 0.5, 1.0].forEach(function (x) { ton(110, x, 0.4, 'sine', 0.6); ton(55, x, 0.4, 'sine', 0.5); }); }, ouv: function () { ton(180, 0, 0.9, 'sawtooth', 0.22, 900); ton(90, 0, 0.9, 'sine', 0.5, 450); }, rev: function () { ton(392, 0, 1.4, 'triangle', 0.35); ton(494, 0.06, 1.4, 'triangle', 0.3); ton(587, 0.12, 1.5, 'triangle', 0.3); ton(784, 0.2, 1.6, 'sine', 0.2); } },
    hexa: { att: function () { for (var i = 0; i < 6; i++) ton(660, i * 0.22, 0.07, 'square', 0.12); }, ouv: function () { [440, 554, 659, 880].forEach(function (f, i) { ton(f, i * 0.11, 0.3, 'triangle', 0.32); }); }, rev: function () { ton(880, 0, 1.2, 'sine', 0.3); ton(1109, 0.08, 1.2, 'sine', 0.25); ton(1319, 0.16, 1.3, 'sine', 0.2); } },
    radar: { att: function () { [0, 0.6, 1.2].forEach(function (x) { ton(1000, x, 0.5, 'sine', 0.3); ton(1000, x + 0.15, 0.4, 'sine', 0.12); }); }, ouv: function () { ton(300, 0, 0.8, 'sine', 0.4, 1600); }, rev: function () { ton(1200, 0, 0.7, 'sine', 0.35); ton(1600, 0.25, 0.9, 'sine', 0.3); ton(2000, 0.5, 1.1, 'sine', 0.2); } },
    orbites: { att: function () { ton(220, 0, 1.6, 'sine', 0.3); ton(331, 0.1, 1.6, 'sine', 0.2); ton(224, 0.8, 1.2, 'sine', 0.2); }, ouv: function () { ton(500, 0, 0.45, 'triangle', 0.35, 250); ton(250, 0.45, 0.5, 'triangle', 0.35, 1000); }, rev: function () { [523, 659, 784, 1046].forEach(function (f, i) { ton(f, i * 0.14, 1.3, 'sine', 0.3); }); } },
    iris: { att: function () { for (var i = 0; i < 4; i++) { ton(1500, i * 0.4, 0.04, 'square', 0.14); ton(900, i * 0.4 + 0.07, 0.05, 'square', 0.1); } }, ouv: function () { ton(1500, 0, 0.05, 'square', 0.25); ton(300, 0.05, 0.7, 'sawtooth', 0.14, 1200); }, rev: function () { ton(1568, 0, 2, 'sine', 0.38); ton(2349, 0, 1.6, 'sine', 0.15); ton(784, 0, 2, 'sine', 0.2); } },
    cristal: { att: function () { [1800, 2400, 2100, 2700, 1900].forEach(function (f, i) { ton(f, i * 0.28, 0.35, 'sine', 0.12); }); }, ouv: function () { ton(130, 0, 0.35, 'square', 0.3, 55); ton(2200, 0.1, 0.8, 'sine', 0.25); }, rev: function () { [2093, 2637, 3136, 4186].forEach(function (f, i) { ton(f, i * 0.1, 1.2, 'sine', 0.22); }); } }
  };
  function dingCarte() { ton(1318, 0, 0.9, 'sine', 0.35); ton(1976, 0.12, 1.0, 'sine', 0.25); }
  function sonRare(n) { if (n >= 1) { [1568, 2093, 2637].forEach(function (f, i) { ton(f, 0.1 + i * 0.09, 0.9, 'sine', 0.14); }); } if (n >= 2) { ton(65, 0, 1.6, 'sine', 0.7, 40); ton(130, 0, 1.4, 'triangle', 0.3); [523, 659, 784, 1046, 1319].forEach(function (f, i) { ton(f, 0.2 + i * 0.12, 1.8, 'sine', 0.22); }); } }
  function sonAtt2() { ton(80, 0, 2.2, 'sawtooth', 0.12, 260); ton(160, 0, 2.2, 'sine', 0.2, 520); }
  function sonRang(g, B, nA, T, star = g % 5 === 4) {
    var t = Math.min(4, Math.floor(g / 5)), s = g % 5, b = [262, 294, 330, 392, 440][t] * (1 + s * 0.05), nt = 3 + Math.floor(g / 4);
    nA = nA || 1; T = T || 0.42; var Bf = B + 0.25 + (nA - 1) * T;
    ton(110, 0, B, 'sawtooth', 0.1, b * 2); ton(b / 2, 0, B, 'sine', 0.35, b * 1.2);
    for (var k = 0; k < nt; k++) ton(b * 3, k * (B / nt), 0.09, 'square', 0.07);
    for (var j = 0; j < nA; j++) { var f = b * Math.pow(1.122, j), tj = B + 0.25 + j * T; ton(f, tj, 0.7, 'sine', 0.4, f * 0.97); ton(f * 2.01, tj, 0.4, 'sine', 0.13); ton(f / 2, tj, 0.28, 'sine', 0.5, f / 4); }
    [1, 1.25, 1.5, 2, 2.5, 3].slice(0, 3 + Math.min(t, 2) + (s >= 2 ? 1 : 0)).forEach(function (m, i) { ton(b * m, Bf + i * 0.12, 2.0, 'triangle', 0.3); ton(b * m * 2, Bf + 0.05 + i * 0.12, 1.6, 'sine', 0.12); });
    if (t >= 2) ton(65, Bf, 1.6, 'sine', 0.5, 40);
    if (star) {
      var V = Bf, N = [1, 1.125, 1.25, 1.5, 1.667, 2], u = b;
      ton(b, V + 0.4, 0.55, 'sine', 0.22, b * 3); ton(b * 2, V + 0.45, 0.5, 'triangle', 0.07, b * 5);
      for (var i = 0; i < 13; i++) { var fp = u * N[i % 6] * (i < 6 ? 1 : 1.5), tp = V + 0.94 + i * 0.126; ton(fp, tp, 0.35, 'sine', 0.17); ton(fp * 2.005, tp, 0.2, 'sine', 0.04); }
      var tc = 0; [0.14, 0.12, 0.1, 0.08, 0.07, 0.06, 0.05, 0.04].forEach(function (d, j) { tc += d; var ff = u * 1.5 * Math.pow(1.1, j + 1); ton(ff, V + 2.62 + tc, 0.28, 'sine', 0.16 + j * 0.01); ton(ff * 2.005, V + 2.62 + tc, 0.16, 'sine', 0.04); });
      ton(b, V + 2.62, 0.78, 'sine', 0.14, b * 3.2);
      [1, 1.25, 1.5, 2, 2.5].forEach(function (m, i) { ton(b * m, V + 3.4 + i * 0.06, 3.0, 'triangle', 0.28); ton(b * 2 * m, V + 3.42 + i * 0.06, 2.2, 'sine', 0.1); });
      if (t >= 4) ton(b, V + 3.4, 3.2, 'sine', 0.3);
    }
  }
  function burst(host, col, n, dist, dur) {
    if (reduit || !host || !host.animate) return;
    var rc = host.getBoundingClientRect(), root = host.closest('.sc-scene') || document.body;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'), sz = 3 + Math.random() * 4, a = Math.random() * 6.2832, d = dist * (0.45 + Math.random() * 0.8);
      p.style.cssText = 'position:absolute;left:' + (rc.left + rc.width / 2) + 'px;top:' + (rc.top + rc.height / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;border-radius:50%;background:' + col + ';box-shadow:0 0 8px ' + col + ';pointer-events:none';
      root.appendChild(p);
      (function (p, a, d) { var an = p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d).toFixed(0) + 'px) scale(.2)', opacity: 0 }], { duration: dur * (0.7 + Math.random() * 0.6), easing: 'cubic-bezier(.1,.8,.2,1)', fill: 'forwards' }); an.onfinish = function () { try { p.remove(); } catch (e) {} }; })(p, a, d);
    }
  }
  function ring(host, col, delay) {
    if (reduit || !host || !host.animate) return;
    var rc = host.getBoundingClientRect(), root = host.closest('.sc-scene') || document.body, r = document.createElement('i');
    r.style.cssText = 'position:absolute;left:' + (rc.left + rc.width / 2) + 'px;top:' + (rc.top + rc.height / 2) + 'px;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid ' + col + ';pointer-events:none;opacity:0';
    root.appendChild(r);
    var an = r.animate([{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(3.6)', opacity: 0 }], { duration: 1200, delay: delay || 0, easing: 'ease-out', fill: 'forwards' }); an.onfinish = function () { try { r.remove(); } catch (e) {} };
  }
  var TXT_RANG = ['Ton premier niveau est atteint. Le début d’une belle progression.', 'Tu continues de progresser, et ça se voit.', 'Un cap important. Ta régularité paie.', 'Quelle constance. Bravo.', 'Tu as atteint le sommet. Bravo.'];
  var SUBTXT = ['Un chevron de plus.', 'Tu avances régulièrement.', 'Chaque chevron compte.', 'Dernier chevron avant le niveau suivant.'];
  function passageRang(g, replay, training) {
    var star = training ? training.index % 6 === 5 : g % 6 === 5;
    var reduced = reduit || training?.reduced;
    var t = training ? Math.floor(training.index/6) : tierOf(g), s = training ? Math.min(training.index%6,4) : Math.min(g%6,4), col = RCOL[t], I = g / 24, B = 1800 + 90 * g;
    var chN = s + 1, TS = 420;
    var hB = Math.round(130 * (26 + (chN - 1) * 9.5 + 4 - (star ? -20 : -4)) / 58);
    var sc = document.createElement('div'); sc.className = 'sc-scene sc-rang'; sc.style.setProperty('--cc', col);
    sc.innerHTML = '<div class="sc-flash"></div><div class="sc-rays"></div><div class="sc-rb" style="height:' + hB + 'px"><div class="sc-rb0"></div><svg class="sc-svg sc-att sc-rcore" viewBox="-110 -110 220 220" aria-hidden="true"><g class="core"><rect x="-16" y="-16" width="32" height="32" rx="3" transform="rotate(45)" fill="none" stroke="' + col + '" stroke-width="2.2"/><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="' + col + '" fill-opacity=".4"/></g></svg><div class="sc-rb1">' + badgeA(t, 130, chN, star) + '</div></div><div class="sc-aide2">' + (replay ? 'Touche pour revoir' : 'Touche pour ouvrir') + '</div><div class="sc-rt"><small>' + (g >= 24 ? 'Le sommet' : s === 4 ? 'Niveau complet' : s === 0 ? 'Nouveau niveau' : 'Nouveau rang') + '</small><b>' + nb(replay ? GS[g] : Math.max(scoreAff(), GS[g])) + ' points</b><p>' + (g >= 24 ? 'Cinq chevrons et l’étoile : tu es au sommet.' : s === 4 ? 'Cinq chevrons et l’étoile : ce niveau est conquis.' : s === 0 ? TXT_RANG[t] : SUBTXT[s - 1]) + '</p></div><button class="sc-btn sc-rbtn">' + (replay ? 'Fermer' : 'Continuer') + '</button>';
    (training?.host || document.body).appendChild(sc);
    if(training){
      sc.querySelector('.sc-rt small').textContent=replay?'Rang NEYKRA':'Nouveau rang';
      sc.querySelector('.sc-rt b').textContent=training.name;
      sc.querySelector('.sc-rt p').textContent=nb(training.points)+' points NEYKRA';
      sc.querySelector('.sc-rbtn').textContent='Passer';
    }
    var b0 = sc.querySelector('.sc-rb0'), b1 = sc.querySelector('.sc-rb1'), bx = sc.querySelector('.sc-rb'), core = sc.querySelector('.sc-rcore'), rays = sc.querySelector('.sc-rays'), ai = sc.querySelector('.sc-aide2'), tx = sc.querySelector('.sc-rt'), bt = sc.querySelector('.sc-rbtn'), fl = sc.querySelector('.sc-flash'), tim = [], lance = false, sk = null, sources = [], fini = false, complet = false;
    var rc = bx.getBoundingClientRect(); rays.style.left = (rc.left + rc.width / 2) + 'px'; rays.style.top = (rc.top + rc.height / 2) + 'px';
    function fin(interrompu) {
      if (fini) return false;
      fini = true;
      if (interrompu) sources.forEach(function (o) { try { o.stop(); } catch (e) {} });
      training?.stop(); tim.forEach(clearTimeout); if (sk) sk.cancel();
      try { sc.remove(); } catch (e) {}
      return true;
    }
    bt.onclick = function(){if(fin(!complet))training?.next()};
    if(training){
      training.cancel=function(){fin(true)};
      bt.disabled=false; bt.style.opacity=1; bt.style.pointerEvents='auto';
    }
    function bouton() { complet=true; if(training)bt.textContent=replay?'Fermer':'Continuer'; bt.disabled=false; bt.style.transition = 'opacity .6s'; bt.style.opacity = 1; bt.style.pointerEvents = 'auto'; }
    if (reduced) { ai.remove(); core.remove(); b0.style.opacity = 0; b1.style.opacity = 1; tx.style.opacity = 1; bouton(); return; }
    function go() {
      if (lance || fini) return; lance = true; ai.remove(); ctx();
      if(training)training.start();
      if (window.NK_SON?.estActif?.() !== false) {
        var precedent = rangSources;
        if (training) rangSources = sources;
        try { sonRang(g, B / 1000, chN, TS / 1000, star); } finally { rangSources = precedent; }
      }
      core.style.setProperty('--pv', '.5s');
      var am = 1 + 4 * I; sk = bx.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + (-am) + 'px,1px)' }, { transform: 'translate(' + am + 'px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 130, iterations: Infinity });
      if (g >= 3 && rays.animate) { rays.animate([{ opacity: 0 }, { opacity: 0.2 + 0.5 * I }], { duration: B + 1200, fill: 'forwards' }); rays.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 30000, iterations: Infinity }); }
      var nr = 2 + Math.floor(g / 4);
      for (var k = 0; k < nr; k++) (function (k) { tim.push(setTimeout(function () { ring(bx, col, 0); }, 250 + k * ((B - 700) / nr))); })(k);
      tim.push(setTimeout(function () {
        if (sk) sk.cancel();
        core.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(3.5)', opacity: 0 }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
        var ps = b1.querySelectorAll('polygon[data-k]'), stl = b1.querySelector('.sc-star');
        for (var q = 0; q < ps.length; q++) ps[q].style.opacity = 0;
        if (stl) stl.style.opacity = 0;
        b1.style.opacity = 1;
        function etoile() {
          if (!stl.animate) { stl.style.opacity = 1; return; }
          stl.style.opacity = 1;
          stl.animate([
            { transform: 'translateY(-80px) scale(.3) rotate(0deg)', opacity: 0, easing: 'ease-out' },
            { transform: 'translateY(-80px) scale(2.6) rotate(300deg)', opacity: 1, offset: .18, easing: 'linear' },
            { transform: 'translateY(-80px) scale(2.2) rotate(1260deg)', opacity: 1, offset: .74, easing: 'cubic-bezier(.6,0,1,.6)' },
            { transform: 'translateY(0) scale(1) rotate(1440deg)', opacity: 1 }], { duration: 3000, delay: 400, fill: 'backwards' });
          [900, 1500, 2100, 2600].forEach(function (d) { tim.push(setTimeout(function () { burst(stl, '#ffffff', 10, 70, 800); }, d)); });
          tim.push(setTimeout(function () {
            sc.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-16px,7px)' }, { transform: 'translate(14px,-9px)' }, { transform: 'translate(-9px,5px)' }, { transform: 'translate(6px,-3px)' }, { transform: 'translate(0,0)' }], { duration: 650, easing: 'ease-out' });
            burst(stl, '#ffffff', 70, 280, 1500); burst(stl, '#FF8A3D', 45, 230, 1400); burst(stl, '#F2C14E', 30, 180, 1300);
            ring(stl, '#ffffff', 0); ring(stl, col, 120); ring(stl, '#FF8A3D', 260);
            fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
          }, 3400));
        }
        for (var k = 0; k < chN; k++) (function (k) {
          tim.push(setTimeout(function () {
            var p = b1.querySelector('polygon[data-k="' + k + '"]'); if (!p) return;
            p.style.opacity = 1;
            if (p.animate) p.animate([{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
            if (k < chN - 1) { ring(bx, col, 0); return; }
            fl.classList.add('on'); if (g >= 8) tim.push(setTimeout(function () { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }, 300));
            bx.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (1.12 + 0.12 * I) + ')' }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' });
            burst(bx, col, 30 + g * 5, 150 + 130 * I, 1500);
            if (t >= 2) burst(bx, '#F2C14E', 14 + g * 2, 130 + 100 * I, 1600);
            if (chN < 5 && g >= 20) burst(bx, '#ffffff', 30, 180, 1300);
            ring(bx, col, 0); if (g >= 5) ring(bx, col, 250); if (g >= 10) ring(bx, '#F2C14E', 500); if (g >= 15) ring(bx, col, 750);
            if (star && stl) etoile();
          }, 250 + k * TS));
        })(k);
      }, B));
      var fin2 = 250 + (chN - 1) * TS + (star ? 3400 : 0);
      tim.push(setTimeout(function () { tx.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 600, fill: 'forwards' }); }, B + fin2 + 700));
      tim.push(setTimeout(bouton, B + fin2 + 1500));
    }
    if(training)go();
    sc.addEventListener('click', function (e) { if (e.target.closest('.sc-rbtn')) return; go(); });
  }

  /* ---------- Scènes : une animation par forme ---------- */
  function scene(forme, c) {
    var core = '<g class="core"><rect x="-16" y="-16" width="32" height="32" rx="3" transform="rotate(45)" fill="none" stroke="' + c + '" stroke-width="2.2"/><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="' + c + '" fill-opacity=".4"/></g>';
    var g = '', i, a;
    if (forme === 'porte') {
      g += '<g class="fx tb" style="--d:.1s"><g class="sc-spin"><circle r="92" fill="none" stroke="' + c + '" stroke-width="3" stroke-dasharray="36 14"/></g></g><g class="fx" style="--d:.3s"><circle r="66" fill="none" stroke="' + c + '" stroke-width="1.2"/></g>';
      for (i = 0; i < 9; i++) { a = i * 40; g += '<g class="fx" style="--d:' + (0.2 + i * 0.09) + 's"><g transform="rotate(' + a + ') translate(0,-78)"><path d="M-7 5 L0 -5 L7 5" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>'; }
      g += '<g class="fx tb" style="--d:.9s"><g class="sc-spin2"><circle r="50" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="6 8"/></g></g><g class="fx" style="--d:1s"><circle r="28" fill="' + c + '" fill-opacity=".18" stroke="' + c + '" stroke-width="2"/></g>';
    } else if (forme === 'hexa') {
      [32, 54, 76].forEach(function (r, k) { var p = []; for (var j = 0; j < 6; j++) { var t = Math.PI / 6 + j * Math.PI / 3; p.push((r * Math.cos(t)).toFixed(1) + ',' + (r * Math.sin(t)).toFixed(1)); } g += '<polygon class="draw" style="--l:' + Math.round(r * 6.2) + ';--d:' + (k * 0.25) + 's" points="' + p.join(' ') + '" fill="' + (k === 0 ? c + '2e' : 'none') + '" stroke="' + c + '" stroke-width="' + (3 - k * 0.6) + '" stroke-linejoin="round"/>'; });
      for (i = 0; i < 6; i++) { a = i * 60; g += '<g class="fx" style="--d:' + (0.6 + i * 0.07) + 's"><circle cx="' + (76 * Math.cos((30 + a) * Math.PI / 180)).toFixed(1) + '" cy="' + (76 * Math.sin((30 + a) * Math.PI / 180)).toFixed(1) + '" r="3.4" fill="' + c + '"/></g>'; }
    } else if (forme === 'radar') {
      g += '<circle class="fx" style="--d:0s" r="30" fill="none" stroke="' + c + '" stroke-width="1.4"/><circle class="fx" style="--d:.15s" r="56" fill="none" stroke="' + c + '" stroke-width="1.4"/><circle class="fx" style="--d:.3s" r="82" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-dasharray="30 8"/>';
      g += '<g class="fx" style="--d:.4s"><path d="M-92 0H92M0-92V92" stroke="' + c + '" stroke-width="1" opacity=".5"/></g><g class="fx tb" style="--d:.5s"><g class="sweep"><path d="M0 0L82 0" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><path d="M0 0L82 0A82 82 0 0 0 69 -44Z" fill="' + c + '" fill-opacity=".22"/></g></g>';
      g += '<circle class="blink" style="--d:.2s" cx="38" cy="-22" r="4" fill="' + c + '"/><circle class="blink" style="--d:.7s" cx="-30" cy="40" r="3.4" fill="' + c + '"/><circle class="blink" style="--d:1s" cx="-52" cy="-30" r="3" fill="' + c + '"/>';
    } else if (forme === 'orbites') {
      [0, 60, 120].forEach(function (r, k) { g += '<g transform="rotate(' + r + ')"><ellipse class="fx" style="--d:' + (k * 0.2) + 's" rx="84" ry="30" fill="none" stroke="' + c + '" stroke-width="1.8"/><circle class="fx" style="--d:' + (0.5 + k * 0.2) + 's" r="5.5" fill="' + c + '"><animateMotion dur="' + (3 + k * 0.7) + 's" repeatCount="indefinite" path="M84 0A84 30 0 1 1 -84 0A84 30 0 1 1 84 0"/></circle></g>'; });
      g += '<circle class="fx" style="--d:.7s" r="16" fill="' + c + '" fill-opacity=".3" stroke="' + c + '" stroke-width="2.4"/>';
    } else if (forme === 'iris') {
      var bl = ''; for (i = 0; i < 6; i++) bl += '<g transform="rotate(' + i * 60 + ')"><path d="M0 0 L62 -22 L72 14 Z" fill="' + c + '" fill-opacity=".32" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/></g>';
      g += '<g class="irisg tb">' + bl + '</g><circle class="fx" style="--d:.1s" r="88" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-dasharray="3 7"/><circle class="fx" style="--d:.6s" r="14" fill="' + c + '"/>';
    } else {
      var pts = [[0, -78], [44, -40], [44, 36], [0, 78], [-44, 36], [-44, -40]].map(function (p) { return p.join(','); }).join(' ');
      g += '<polygon class="fx" style="--d:0s" points="' + pts + '" fill="' + c + '" fill-opacity=".2" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/><g class="fx" style="--d:.35s"><path d="M0-78V78M-44-40L44 36M44-40L-44 36M-44-40H44M-44 36H44" stroke="' + c + '" stroke-width="1.4" opacity=".8" fill="none"/></g>';
      for (i = 0; i < 8; i++) { a = i * 45; g += '<g class="fx" style="--d:' + (0.8 + i * 0.05) + 's"><path d="M' + (96 * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (96 * Math.sin(a * Math.PI / 180)).toFixed(1) + 'L' + (110 * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (110 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/></g>'; }
    }
    return '<svg class="sc-svg sc-att" viewBox="-110 -110 220 220" aria-hidden="true">' + core + g + '</svg>';
  }

  /* ---------- Ouverture d'une boîte ---------- */
  function ouvrirBoite(s, suite, replay) {
    var col = (CAT[s.cat] || CAT.entrainement)[1], forme = s.forme || 'iris', so = SONS[forme] || SONS.iris, ra = rar(s), dl = ra === 2 ? 800 : 0;
    var lib = s.cat === 'coach' ? (ra === 2 ? 'Grand objectif atteint' : 'Objectif atteint') : ra === 2 ? 'Grand jalon' : ra === 1 ? 'Jalon' : 'Succès débloqué';
    var sc = document.createElement('div'); sc.className = 'sc-scene'; sc.style.setProperty('--cc', col);
    sc.innerHTML = '<div class="sc-flash"></div>' + scene(forme, col) + '<div style="margin-top:14px;color:#8B939B;font-size:14px" class="sc-aide">' + (replay ? 'Touche pour revoir' : 'Touche pour ouvrir') + '</div>' +
      '<div class="sc-carte"><small class="k"' + (ra ? ' style="color:#F2C14E"' : '') + '>' + lib + '</small><b>' + esc(s.titre) + '</b><p>' + esc(s.desc) + '</p><div class="pt">+ ' + s.pts + ' points</div><div class="rg"><button class="sc-btn" data-c>' + (replay ? 'Fermer' : suite ? 'Suivant' : 'Continuer') + '</button></div></div>';
    document.body.appendChild(sc);
    var svg = sc.querySelector('.sc-svg'), carte = sc.querySelector('.sc-carte'), fl = sc.querySelector('.sc-flash'), lance = false, tim = [], sk = null;
    function fin() { tim.forEach(clearTimeout); try { sc.remove(); } catch (e) {} }
    function go() {
      if (lance) return; lance = true; sc.querySelector('.sc-aide').remove(); ctx();
      if (!replay && !estOuvert(s)) enregistrerOuverture(s);
      if (reduit) { svg.setAttribute('class', 'sc-svg sc-rev'); carte.classList.add('on'); return; }
      svg.style.setProperty('--pv', ra === 2 ? '.6s' : '.9s'); VF = 1; so.att();
      if (ra === 2) { sonAtt2(); if (svg.animate) sk = svg.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,1px)' }, { transform: 'translate(3px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 140, iterations: Infinity }); }
      tim.push(setTimeout(function () { if (sk) sk.cancel(); svg.setAttribute('class', 'sc-svg sc-ouv'); VF = 0.62; so.ouv(); fl.classList.add('on'); }, 1900 + dl));
      tim.push(setTimeout(function () {
        svg.setAttribute('class', 'sc-svg sc-rev'); so.rev();
        if (ra >= 1) { sonRare(ra); burst(svg, col, ra === 2 ? 60 : 28, ra === 2 ? 200 : 150, 1300); }
        if (ra === 2) { burst(svg, '#F2C14E', 34, 170, 1500); ring(svg, col, 0); ring(svg, '#F2C14E', 300); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
      }, 2800 + dl));
      tim.push(setTimeout(function () { carte.classList.add('on'); dingCarte(); }, 4600 + dl));
    }
    svg.parentNode.addEventListener('click', function (e) { if (e.target.closest('.sc-carte')) return; go(); });
    carte.querySelector('[data-c]').onclick = function () { fin(); if (replay) return; if (suite) suite(); else apres(); };

  }
  function ouvrirSuivante() {
    var b = nbBoites(); if (!b.length) { apres(); return; }
    ouvrirBoite(b[0], b.length > 1 ? ouvrirSuivante : null);
  }
  function rafraichir() { charger(true).then(function () { majTuiles(); if (ecran) dessinerEcran(); }); }
  function apres() {
    charger(true).then(function () {
      majTuiles(); if (ecran) dessinerEcran();
      if (!D || D.besoinPseudo) return;
      var gr = gradeDe(scoreAff()), v = rangVu();
      if (v === null) setRangVu(gr); else if (gr > v) window.NK4?.promotion?.(gr,false);
    });
  }

  /* ---------- Pseudo ---------- */
  var ERR = { FORMAT: 'Entre 3 et 16 caractères : lettres et chiffres seulement.', INTERDIT: 'Ce pseudo n’est pas possible. Essaie un autre.', PRIS: 'Ce pseudo est déjà pris. Essaie un autre.', DEJA: 'Tu as déjà un pseudo.' };
  var pseudoOuvert = false, reportPseudo = false;
  function pseudoReporte() {
    try { return reportPseudo || sessionStorage.getItem('nk_pseudo_plus_tard') === '1'; }
    catch (e) { return reportPseudo; }
  }
  function pseudoEcran() {
    if (pseudoOuvert || !window.NK_ACCESS_READY?.()) return; pseudoOuvert = true;
    var ov = document.createElement('div'); ov.className = 'sc-ov';
    ov.innerHTML = '<h2 style="margin-top:50px">Choisis ton pseudo</h2><p>C’est le nom qui t’accompagne dans NEYKRA et dans la communauté, si tu décides de partager. Pas de nom ni de prénom : 3 à 16 caractères, lettres et chiffres.</p><p style="color:#F2C14E"><b>Attention :</b> une fois validé, tu ne pourras plus le modifier toi-même. Choisis-le bien.</p><input class="sc-in" id="sc-ps" maxlength="16" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Ton pseudo"><div class="sc-err" id="sc-er"></div><button class="sc-btn" id="sc-ok">Valider mon pseudo</button><button type="button" class="sc-btn sec" id="sc-plus-tard">Plus tard · Accéder à mon espace</button>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('#sc-ps'), er = ov.querySelector('#sc-er');
    var plusTard = ov.querySelector('#sc-plus-tard'), validerPseudo = ov.querySelector('#sc-ok');
    plusTard.onclick = function () {
      reportPseudo = true;
      try { sessionStorage.setItem('nk_pseudo_plus_tard', '1'); } catch (e) {}
      ov.remove();
      pseudoOuvert = false;
    };
    validerPseudo.onclick = function () {
      var p = inp.value.trim(); er.textContent = '';
      if (!/^[A-Za-z0-9 ]{3,16}$/.test(p)) { er.textContent = ERR.FORMAT; return; }
      if (!ov._conf) { ov._conf = true; er.style.color = '#F2C14E'; er.textContent = 'Tu confirmes « ' + p + ' » ? Tu ne pourras plus le changer. Touche encore « Valider » pour confirmer.'; inp.oninput = function () { ov._conf = false; er.textContent = ''; }; return; }
      er.style.color = '';
      validerPseudo.disabled = plusTard.disabled = true;
      appel('pseudo', { pseudo: p }).then(function () {
        ov.remove();
        pseudoOuvert = reportPseudo = false;
        try { sessionStorage.removeItem('nk_pseudo_plus_tard'); } catch (e) {}
        return charger(true);
      }).then(function () { majTuiles(); })
        .catch(function (e) { er.textContent = ERR[e && e.err] || 'Impossible pour le moment. Réessaie dans un instant.'; })
        .finally(function () { validerPseudo.disabled = plusTard.disabled = false; });
    };
  }

  /* ---------- Tuile Accueil ---------- */
  var tuiles = [];
  /* Pseudo et grade affichés tout de suite avec la dernière lecture, puis actualisés. */
  function memo() {
    var c = tok(); if (!c) return false;
    if (c !== compteCharge) { compteCharge = c; D = null; enCours = null; dernier = 0; ouverturesDuCompte(); }
    try {
      if (JSON.parse(localStorage.getItem('nk_acces_refuse:' + c) || 'false')) return false;
      if (!D) D = JSON.parse(localStorage.getItem('nk_succes:' + c) || 'null');
    } catch (e) {}
    return !!D;
  }
  function tuileHtml() {
    if (!memo()) return ''; if (D.besoinPseudo) return '<button class="sc-tuile" data-sc><span class="sc-a">' + badgeA(-1, 54) + '</span><div><b>Ton score</b><small>Choisis ton pseudo pour démarrer.</small></div></button>';
    var S = scoreAff(), r = rangDe(S), n = suivant(S), b = nbBoites().length, pct = pctNiv(S), reste = n ? n.seuil - S : 0;
    var info = n ? 'Encore ' + nb(reste) + ' point' + (reste > 1 ? 's' : '') + ' pour le prochain rang.' : 'Tu as atteint le sommet.';
    var gc = couleurGrade(r), gs = 'border:2px solid ' + gc + ';background:#0b0c0d;padding:10px 14px;box-shadow:0 0 16px ' + gc + '33', glab = nomRang(S);
    return '<button class="sc-tuile" data-sc style="' + gs + '"><span class="sc-a">' + badgeA(r, 36, chev(S), etoile(S)) + '</span><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)">' + esc(D.pseudo || '') + '</b><span class="sc-pts" style="color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)">' + nb(S) + ' pt' + (S > 1 ? 's' : '') + '</span></div><small style="color:' + gc + ';font-weight:700;margin:1px 0 0">' + glab + '</small>' + (n ? '<div class="sc-barr"><div class="sc-bar"><i style="width:' + pct + '%;background:' + couleurGrade(r) + '"></i></div><em>' + pct + ' %</em></div>' : '<small>Sommet atteint</small>') + (b ? '<span class="sc-pastille">' + b + ' succès à ouvrir</span>' : '') + '</div></button>';
  }
  /* Code secret : 3 appuis rapides sur le pseudo = masque / affiche toute la partie Chimie (pour montrer l'appli). */
  var cptSecret = 0, tmSecret = null;
  var chimieCompte=false;
  window.NK_CHIMIE_COMPTE=function(oui){chimieCompte=oui===true;appliquerChimie();};
  function appliquerChimie() {
    if(document.body) document.body.classList.toggle('nk-chimie-personnelle', chimieCompte || D?.pseudo?.toLowerCase() === 'zerotoprimeshape');
    var off = false; try { off = !chimieCompte && localStorage.getItem('nk_cacher_chimie') === '1'; } catch (e) {}
    if (!document.getElementById('nk-chimie-css')) {
      var cs = document.createElement('style'); cs.id = 'nk-chimie-css';
      cs.textContent = ['chimie', 'physio', 'protocole', 'sante', 'outils'].map(function (t) { return 'body.nk-chimie-off #tabs [data-t="' + t + '"],body.nk-chimie-off #st-bar [data-st="' + t + '"],body.nk-chimie-off .aj-action[data-aj="' + t + '"]'; }).join(',') + '{display:none!important}';
      document.head.appendChild(cs);
    }
    if (document.body) document.body.classList.toggle('nk-chimie-off', off);
    if (off) { var on = document.querySelector('#tabs button.on'); if (on && /^(chimie|physio|protocole|sante|outils)$/.test(on.dataset.t || '')) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); } }
  }
  function basculerChimie() {
    var off = false; try { off = localStorage.getItem('nk_cacher_chimie') === '1'; localStorage.setItem('nk_cacher_chimie', off ? '0' : '1'); } catch (e) {}
    appliquerChimie();
    try { if (window.NK_SON) window.NK_SON.jouer('tic'); } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(off ? 30 : [30, 60, 30]); } catch (e) {}
  }
  function toucheTuile(e) {
    if (D?.pseudo?.toLowerCase() === 'zerotoprimeshape' && e && e.target && e.target.closest && e.target.closest('b')) {
      clearTimeout(tmSecret); cptSecret++;
      if (cptSecret >= 3) { cptSecret = 0; basculerChimie(); return; }
      tmSecret = setTimeout(function () { cptSecret = 0; ouvrirEcran(); }, 450);
      return;
    }
    ouvrirEcran();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquerChimie); else appliquerChimie();
  setInterval(appliquerChimie, 2000);

  function majTuiles() {
    tuiles = tuiles.filter(function (el) { return el.isConnected; });
    tuiles.forEach(function (el) { const html=tuileHtml(); if(el._nkHtml===html&&(!html||el.firstElementChild))return;el._nkHtml=html;el.innerHTML=html; var bt = el.querySelector('[data-sc]'); if (bt) bt.onclick = toucheTuile; });
  }
  function tuile(el) { if (tuiles.indexOf(el) < 0) tuiles.push(el); majTuiles(); charger(false); }

  /* ---------- Écran « Mes récompenses » ---------- */
  function profilScore() {
    if (!memo() || D.besoinPseudo) return null;
    var score = scoreAff(), rang = rangDe(score), n=suivant(score);
    return { pseudo:D.pseudo, score:score, grade:NOMG[rang] || '', couleur:couleurGrade(rang), libelleGrade:nomRang(score), rang:nomRang(score),
      prochainRang:n?NEYKRA.grade(n.seuil,true).nom:'', seuilRang:n?.seuil, couleurProchainRang:n?RCOL[n.i]:undefined };

  }

  function ouvrirEcran() {
    if(!window.NK_ACCESS_READY?.())return;
    if (D && D.besoinPseudo) { pseudoEcran(); return; }
    if (ecran) return;
    ecran = document.createElement('div'); ecran.className = 'sc-ov'; document.body.appendChild(ecran); dessinerEcran(); charger(true).then(function () { if (ecran) dessinerEcran(); });
  }
  function fermerEcran() { if (ecran) { ecran.remove(); ecran = null; } }
  function hexp(r, c, w) { var p = []; for (var j = 0; j < 6; j++) { var t = Math.PI / 6 + j * Math.PI / 3; p.push((r * Math.cos(t)).toFixed(1) + ',' + (r * Math.sin(t)).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"/>'; }
  function mini(f, c, lock) {
    var g = '', i;
    if (f === 'porte') g = '<circle r="40" fill="none" stroke="' + c + '" stroke-width="5" stroke-dasharray="14 6"/><path d="M-14 8L0-8L14 8" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
    else if (f === 'hexa') g = hexp(40, c, 5) + hexp(21, c, 4);
    else if (f === 'radar') g = '<circle r="40" fill="none" stroke="' + c + '" stroke-width="4"/><circle r="22" fill="none" stroke="' + c + '" stroke-width="4"/><path d="M0 0L36-14" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="-18" r="5" fill="' + c + '"/>';
    else if (f === 'orbites') g = [0, 60, 120].map(function (r) { return '<ellipse rx="42" ry="15" transform="rotate(' + r + ')" fill="none" stroke="' + c + '" stroke-width="4"/>'; }).join('') + '<circle r="8" fill="' + c + '"/>';
    else if (f === 'iris') { for (i = 0; i < 6; i++) g += '<path transform="rotate(' + i * 60 + ')" d="M0 0L31-11L36 7Z" fill="' + c + '" fill-opacity=".35" stroke="' + c + '" stroke-width="3.5" stroke-linejoin="round"/>'; }
    else g = '<polygon points="0,-42 22,-21 22,19 0,42 -22,19 -22,-21" fill="' + c + '" fill-opacity=".25" stroke="' + c + '" stroke-width="5" stroke-linejoin="round"/>';
    return '<svg viewBox="-50 -50 100 100" aria-hidden="true">' + g + (lock ? '<text y="13" text-anchor="middle" font-size="36" font-weight="800" fill="#59616a">?</text>' : '') + '</svg>';
  }
  function dessinerEcran() {
    if (!ecran) return;
    if (!D) { ecran.innerHTML = '<button class="sc-x" data-x aria-label="Fermer">×</button><h2 style="margin-top:50px">Mes récompenses</h2><p>Chargement…</p>'; ecran.querySelector('[data-x]').onclick = fermerEcran; return; }
    var S = scoreAff(), r = rangDe(S), n = suivant(S), b = nbBoites(), att = enAttente(), pct = pctNiv(S), G=gradeDe(S), f=formation(), all=D.succes||[], acquired=all.filter(x=>x.gagne).length;
    var ouvertes=Array.from(ecran.querySelectorAll('details[data-collection][open]')).map(x=>x.dataset.collection), position=ecran.scrollTop;
    var h = '<button class="sc-x" data-x aria-label="Fermer">×</button>';
    h += '<div style="display:flex;align-items:center;gap:14px;margin-top:46px"><div style="width:76px;flex:none">' + badgeA(r, 76, chev(S), etoile(S)) + '</div><div><h2>' + nb(S) + ' points NEYKRA</h2><p style="margin:0">' + esc(D.pseudo || '') + '</p><strong style="color:' + couleurGrade(r) + '">' + nomRang(S) + '</strong></div></div>';
    if (n) h += '<div class="sc-barr" style="margin:12px 0 4px"><div class="sc-bar" style="height:7px"><i style="width:' + pct + '%;background:' + couleurGrade(r) + '"></i></div><em>' + pct + ' %</em></div><p style="font-size:13px">' + (S>=n.seuil?'Objectifs annuels à terminer.':'Encore '+nb(n.seuil-S)+' points pour '+NEYKRA.grade(n.seuil,true).nom+'.') + '</p>';
    else h += '<p>Tu as atteint le sommet.</p>';
    if (b.length) h += '<button class="sc-btn" data-o>Ouvrir un succès (' + b.length + ')</button><p style="font-size:13px;color:#F2C14E">Tes ' + nb(att) + ' points en attente s’ajoutent dès que tu ouvres tes succès.</p>';
    if(G>rangVu()&&rangVu()!==null) h+='<button class="sc-btn sec" data-discover>Découvrir mon rang</button>';
    function collection(id,nom,x,total){return '<details class="sc-fiche sc-collection" data-collection="'+id+'"'+(ouvertes.includes(id)?' open':'')+'><summary><span>'+nom+'</span><strong>'+x+' / '+total+'</strong><progress max="'+Math.max(1,total)+'" value="'+x+'" aria-label="'+nom+'"></progress></summary>';}
    h+=collection('accomplissements','Mes accomplissements',f.acquis,f.total)+'<div data-training-panel></div></details>';
    h+=collection('succes','Mes succès',acquired,all.length);
    ORDRE.forEach(function (k) {
      var tous = all.filter(function (x) { return x.cat === k; });
      if (!tous.length) return;
      var g = tous.filter(function (x) { return x.gagne; }), col = CAT[k][1];
      h += '<div class="sc-cat"><i style="background:' + col + '"></i>' + CAT[k][0] + '<span>' + g.length + ' / ' + tous.length + '</span></div><div class="sc-grille">';
      tous.forEach(function (x) {
        if (x.gagne && estOuvert(x)) h += '<button class="sc-tg" data-ouv="' + esc(x.id) + '">' + (rar(x) ? '<i class="j"></i>' : '') + mini(x.forme, col) + '<span>' + esc(x.titre) + '</span><small>+'+nb(x.pts)+' pts</small></button>';
        else if (x.gagne) h += '<button class="sc-tg att" style="--cc:' + col + ';border-color:' + col + '" data-box="' + esc(x.id) + '">' + mini(x.forme, col) + '<span style="color:' + col + '">'+esc(x.titre)+' · À ouvrir</span></button>';
        else h += '<div class="sc-tg ver obj">' + mini(x.forme, '#777f88', false) + '<span>' + esc(x.titre||'Succès') + '</span><small>'+esc(x.desc||'Condition non renseignée')+'</small><small>+'+nb(x.pts)+' pts</small></div>';
      });
      h += '</div>';
    });
    h+='</details>';
    h += '<details class="sc-fiche sc-collection" data-collection="rangs"'+(ouvertes.includes('rangs')?' open':'')+'><summary><span>Mes 30 rangs NEYKRA</span><strong>'+Math.max(0,G+1)+' / 30</strong></summary><p>Ton score rassemble les points de tes succès dans l’application et de tes accomplissements Training. Diamant ★ : '+nb(GS[29])+' points, au moins 12 mois et, par semestre, 90 % des séances prévues, 90 % des échauffements et 9 semaines en progrès.</p>';
    NOMG.forEach(function (nom,i) {
      h += '<section class="sc-rank-tier" style="--rank-accent:'+RCOL[i]+'"><div class="sc-rank-heading"><span class="sc-rank-emblem">'+badgeA(i, 30, 1, false)+'</span><strong>'+nom+'</strong>'+(tierOf(G)===i?'<span class="sc-rank-current-label">Rang actuel</span>':'')+'</div><div class="sc-rank-grid">';
      for(var q=0;q<6;q++){
        var gg=i*6+q, label=q===5?'Étoile':'Grade '+(q+1), state=gg===G?'actuel':gg<G?'acquis':'verrouillé';
        h+='<button type="button" class="sc-rank-card" data-rv="'+gg+'"'+(gg>G?' disabled':'')+(gg===G?' aria-current="true"':'')+' aria-label="'+nom+' '+label+' · '+nb(GS[gg])+' points · '+state+'"><span class="sc-rank-name">'+(q===5?'★ Étoile':label)+(gg<G?'<span class="sc-rank-check" aria-hidden="true">✓</span>':'')+'</span><span class="sc-rank-points">'+nb(GS[gg])+' <small>pts</small></span>'+(gg===G?'<span class="sc-rank-status">Actuel</span>':'')+'</button>';
      }
      h+='</div></section>';
    });
    h += '</details><p style="font-size:12.5px;color:#8B939B;margin-top:14px">Ton pseudo et ton score ne sont visibles dans la communauté que si tu choisis de les partager.</p>';
    h += '<button class="sc-btn sec" data-s style="margin-top:18px">Son : ' + (son() ? 'activé' : 'coupé') + '</button>';
    ecran.innerHTML = h;
    window.NK4?.panel(ecran.querySelector("[data-training-panel]"));
    ecran.scrollTop=position;
    var discover=ecran.querySelector("[data-discover]");if(discover)discover.onclick=function(){window.NK4?.promotion?.(G,false);};
    ecran.querySelector('[data-x]').onclick = fermerEcran;
    var o = ecran.querySelector('[data-o]'); if (o) o.onclick = function () { fermerEcran(); ouvrirSuivante(); };
    function par(id) { return D.succes.filter(function (x) { return x.id === id; })[0]; }
    [].forEach.call(ecran.querySelectorAll('[data-ouv]'), function (el) { el.onclick = function () { var x = par(el.getAttribute('data-ouv')); if (x) ouvrirBoite(x, null, true); }; });
    [].forEach.call(ecran.querySelectorAll('[data-box]'), function (el) { el.onclick = function () { var x = par(el.getAttribute('data-box')); if (x) { fermerEcran(); ouvrirBoite(x, null); } }; });
    [].forEach.call(ecran.querySelectorAll('[data-rv]'), function (el) { el.onclick = function () { window.NK4?.promotion?.(parseInt(el.getAttribute('data-rv'), 10), true); }; });
    ecran.querySelector('[data-s]').onclick = function () { try { localStorage.setItem((window.NK_PRIVATE?.key('nk_son')||'nk_son'), son() ? '0' : '1'); } catch (e) {} dessinerEcran(); };
  }

  setTimeout(function () { if (tok()) charger(false); }, 1500);
  window.NK_SUCCES = { pseudoConfirme:function(){
    return !!(dernier && compteCharge && compteCharge===tok() && D && !D.besoinPseudo && String(D.pseudo||'').trim() && window.NK_ACCESS_READY?.());
  }, reveilSon:ctx, pointsSucces:pointsSucces, rangVu:function(i){if(i>=(rangVu()??-1))setRangVu(i);}, rafraichirRang:function(){majTuiles();if(ecran)dessinerEcran();}, verrouiller:function(){window.NK4?.stop();try{localStorage.removeItem('nk_succes:'+tok());localStorage.removeItem('nk_aj:'+tok());}catch(e){}D=null;dernier=0;enCours=null;pseudoOuvert=false;fermerEcran();document.querySelectorAll('.sc-ov').forEach(function(x){x.remove();});}, couleurGrade:couleurGrade,nomGrade:nomGrade, pret: function () { return memo(); }, profilScore:profilScore, tuile: tuile, charger: charger, ouvrir: ouvrirEcran, boite: ouvrirBoite, rangup: passageRang, badge: badgeA, chev: chev, gradeDe: gradeDe, tier: rangDe, savoirLu: function () { if (D && !D.besoinPseudo) appel('savoir_lu').catch(function () {}); } };
})();



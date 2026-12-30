/* Onglet « Tracking » : reflète la feuille TRACKING 7J du client (colonnes visibles uniquement, semaine en cours).
   Actions API : tracking (lecture), tracking_ecrire (saisie d'une case). */
(function () {
  'use strict';
  try { var __gd = document.createElement('style'); __gd.textContent = '#vue[data-tab="tracking"] .tk-g.card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--tk-accent,#91add0),color-mix(in srgb,var(--tk-accent,#91add0) 15%,transparent))}.tk-consigne::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--tk-accent,#91add0),color-mix(in srgb,var(--tk-accent,#91add0) 15%,transparent))}'; document.head.appendChild(__gd); } catch (e) {}
  var CLE = 'nk_trk';
  var T = { data: null, j: null, pend: {}, chaine: Promise.resolve(), charge: false, vu: 0, version: 0 };


  var st = document.createElement('style');
  st.textContent =
    '.tk-tete{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.tk-tete h1{margin:0}' +
    '.tk-jours{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0}' +
    '.tk-jours button{background:var(--card);border:1px solid var(--line);border-radius:12px;color:var(--txt);font:700 13px var(--font);min-height:54px;padding:4px 0;line-height:1.25}' +
    '.tk-jours button small{display:block;color:var(--mut);font-weight:600;font-size:12px}' +
    '.tk-jours button.on{border-color:var(--acc);color:var(--acc2)}.tk-jours button.sel small{color:#dbe8ff}' +
    '#vue[data-tab="tracking"] .tk-g.card{border-left:0;position:relative;}' +
    '#vue[data-tab="tracking"] .tk-validation.card{border-left:1px solid var(--line)}' +
    '#vue[data-tab="tracking"] .tk-validation.card::before{content:none}' +
    '.tk-g summary{font-size:15px;text-transform:none;color:var(--tk-accent,#91add0)}' +
    '.tk-l{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:center;min-height:52px;padding:6px 0;border-bottom:1px solid var(--line)}' +
    '.tk-l:last-child{border-bottom:0}' +
    '.tk-l label,.tk-l .tk-n{font-size:14px;line-height:1.3;color:var(--txt)}' +
    '.tk-l .tk-u{color:var(--mut);font-size:12px;margin-left:4px}' +
    '.tk-l.ro .tk-n{color:var(--mut)}.tk-l.ro .tk-val{text-align:right;font-weight:700;color:var(--acc2)}' +
    '.tk-l.ko .tk-n::after{content:" ⚠";color:#D1E2FC}' +
    '.tk-l input[type=text],.tk-l input[type=number],.tk-l input[type=time],.tk-l input:not([type]){padding:8px 10px;min-height:46px;font-size:16px}' +
    '.tk-l select{width:100%;min-height:46px;padding:8px 10px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font);color-scheme:dark}' +
    '.tk-l input[type=checkbox]{width:30px;height:30px;min-height:0;padding:0;justify-self:end;accent-color:#1B5EAC}' +
    '.tk-l[hidden]{display:none}.tk-l.ro .tk-kcal{color:#8adca8}' +
    '.tk-l.ro .tk-score{justify-self:end;padding:4px 10px;border-radius:8px;color:var(--tk-texte);background:var(--tk-fond)}' +
    '.tk-note,.tk-aide{color:var(--mut);font-size:13px;line-height:1.45;margin:6px 0 0}' +
    '.tk-l .tk-aide{grid-column:1/-1;margin:0 0 4px}' +
    '.tk-consigne{margin:8px 0 10px;padding:8px 10px;border-left:0;position:relative;background:var(--card2);border-radius:0 8px 8px 0}';
  // Sous-blocs visuels uniquement : les identifiants de cellules et les écritures restent inchangés.
  st.textContent +=
    '#vue[data-tab="tracking"] .tk-activity-stack{display:grid;gap:8px;margin:6px 0 2px;min-width:0}' +
    '#vue[data-tab="tracking"] .tk-activity-block{min-width:0;padding:9px 10px 7px;border:1px solid #3b494d;border-radius:12px;background:linear-gradient(125deg,#77d4ce09,transparent 65%),var(--bg)}' +
    '#vue[data-tab="tracking"] .tk-activity-block[aria-label="Pas"] .tk-n{color:#92ded9;font-weight:750;font-size:14px!important}' +
    '#vue[data-tab="tracking"] .tk-activity-title{color:#92ded9;font-size:14px;font-weight:750;line-height:1.35;margin:0 0 4px;overflow-wrap:anywhere}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:6px 9px;padding:3px 0!important;min-height:0!important;border:0;align-items:center}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l[hidden]{display:none!important}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l>.tk-n{min-width:0!important;overflow-wrap:anywhere}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l>input:not([type=checkbox]),#vue[data-tab="tracking"] .tk-activity-block .tk-l>select{width:100%!important;max-width:100%!important;min-width:0!important;min-height:44px!important;height:44px!important;font-size:16px!important;padding-inline:8px!important}' +
    '@media(max-width:360px){#vue[data-tab="tracking"] .tk-activity-block .tk-l:has(>select){grid-template-columns:minmax(0,1fr)}#vue[data-tab="tracking"] .tk-activity-block .tk-l:has(>select)>.tk-n{padding-top:2px}}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l>.tk-aide{grid-column:1/-1;order:0!important;margin:0!important;line-height:1.35}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l.ro{grid-template-columns:minmax(0,1fr) auto;min-height:32px!important;margin-top:3px;border-top:1px solid var(--line);padding-top:6px!important}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-val{font-size:13px;min-width:0;max-width:100%;overflow-wrap:anywhere}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-val.tk-activity-energy{color:#ffbd66;font-weight:800;font-size:15px;white-space:nowrap;display:flex;align-items:center;justify-content:flex-end;gap:5px}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-val.tk-activity-energy::before{content:"🔥";font-size:14px}' +
    '#vue[data-tab="tracking"] .tk-activity-block.tk-activity-total{border-color:#705337;background:#27221c;padding:11px 10px}' +
    '#vue[data-tab="tracking"] .tk-activity-block.tk-activity-total .tk-l.ro{border-top:0;margin:0;padding:0!important;min-height:36px!important}' +
    '#vue[data-tab="tracking"] .tk-activity-total .tk-l.ro>.tk-n{font-size:14px!important;font-weight:800;color:var(--txt)}' +
    '#vue[data-tab="tracking"] .tk-activity-total .tk-val.tk-activity-energy{font-size:19px}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l.ro:has(.tk-val:not(.tk-activity-energy)){grid-template-columns:minmax(0,1fr) minmax(0,1fr)}' +
    '#vue[data-tab="tracking"] .tk-activity-block .tk-l.ro .tk-val:not(.tk-activity-energy){color:var(--mut)}';
  document.head.appendChild(st);

  function maj(s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function numeroSemaine(s) { return Number(String(s || '').match(/\d+/)?.[0] || 0); }
  function cleSaisies() { return T.scope && T.semaine ? CLE + ':envois:' + T.scope + ':' + T.semaine : ''; }
  function garderSaisies() {
    var cle=cleSaisies();
    if(!cle)return false;
    var ok=window.NK_SYNC.durable(localStorage,cle,T.pend,!Object.keys(T.pend).length);
    if(!ok)toast('Mémoire du téléphone indisponible. Garde l’application ouverte.');
    if(ok)window.NK_SYNC_REFRESH?.();return ok;
  }
  function restaurerJour(j) {
    if (!T.data?.v?.[j] || numeroSemaine(T.data.sem) !== T.semaine) return;
    Object.values(T.pend).forEach(function (p) {
      if (p.j === j && p.sem === T.data.sem) {
        var i = indice(p.c);
        if (i >= 0&&(p.type==null||T.data.champs[i].y===p.type)) T.data.v[j][i] = p.brute;
      }
    });
  }
  function etatTracking() {
    var zone = document.querySelector('#tk-pend');
    if (!actif() || !zone) return;
    var enAttente = Object.values(T.pend);
    var echec = enAttente.some(function (p) { return p.echec; });
    var message = zone.querySelector('span'), bouton = zone.querySelector('button');
    message.textContent = enAttente.some(function(p){return p.bloque;}) ? 'La valeur a changé entre-temps : vérifie ta saisie.' : echec ? '' :
      enAttente.length ? 'Enregistrement des saisies…' : (T.validation ? 'Validation en cours…' : T.confirmation || '');
    message.dataset.etat = echec ? 'attente' : '';
    bouton.hidden = !echec;
    zone.hidden = !message.textContent && !echec;
  }
  window.addEventListener('online', function () { if (T.api) reessayer(T.esc, T.api); });
  function sauve() { if (T.scope) try { const key=CLE+':'+T.scope;
    const d=T.data,reg=window.NK_REGULARITE;
    if(!d||!reg){localStorage.setItem(key,JSON.stringify(d));return;}
    const today=reg.aujourdHui(),last=reg.ajoute(today,-6);
    let old;try{old=JSON.parse(localStorage.getItem(key))}catch{}
    const weights={};
    for(const [date,value] of Object.entries(old?.recentKg||{}))if(reg.valideDate(date)&&date>=last&&date<=today&&Number.isFinite(value)&&value>0)weights[date]=value;
    for(const src of [old,d]){
      const dates=reg.dates(src,today),idx=src?.champs?.findIndex(c=>c.c==='I');
      if(!dates||!(idx>=0))continue;
      dates.forEach((date,i)=>{
        if(date<last||date>today)return;
        const kg=Number(String(src.v?.[i]?.[idx]??'').replace(',','.'));
        if(kg>0&&Number.isFinite(kg))weights[date]=kg;else delete weights[date];
      });
    }
    localStorage.setItem(key,JSON.stringify({...d,recentKg:weights})); } catch (e) {} }
  function toast(t) { var el = document.querySelector('#toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'tracking'; }
  function aujourdhui(jours) {
    var n = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
  }
  function joursSuivi(d, j, esc) {
    var aujourd = aujourdhui(d.jours);
    return '<div class="tk-jours">' + d.jours.map(function (x, i) {
      var jr = String(x.date || '').split('/')[0];
      var sel = i === j, auj = i === aujourd, fini = !!(d.validations && d.validations[i]);
      var stj = (sel ? 'background:var(--btn);color:#fff;' : '') + (auj ? 'border:2px solid #0770F9;box-shadow:0 0 0 2px rgba(7,112,249,.28),0 0 14px rgba(7,112,249,.45);font-weight:800;' + (sel ? '' : 'color:#4d9bff;background:rgba(7,112,249,.14);') : '');
      return '<button data-j="' + i + '" class="' + (i === j ? 'on sel' : '') + '"' + ' aria-pressed="' + sel + '"' + (auj ? ' aria-current="date"' : '') + (stj ? ' style="' + stj + '"' : '') + '>' + esc(maj(x.nom).slice(0, 3)) + '<small>' + esc(jr) + '</small>' + (fini ? '<span class="nk-jour-valide" aria-label="Journée validée">✓</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  window.nkJoursSuivi = joursSuivi;

  function hhmm(frac) {
    if (typeof frac !== 'number') return '';
    var m = Math.round(frac * 1440) % 1440;
    return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
  }
  function minutes(s) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '').trim()); return m ? (+m[1]) * 60 + (+m[2]) : -1; }

  var PAL = ['#7CC9AF', '#A9D6C4', '#E8D6A4', '#E4BCA3', '#E3AEB7'];
  function teinte(bon, val) { var n = parseInt(val, 10); if (!(n >= 1 && n <= 5)) return ''; var col = PAL[bon === 'b' ? 5 - n : n - 1]; return 'background:' + col + ';border-color:' + col+';color:#111928;-webkit-text-fill-color:#111928;font-weight:800;color-scheme:light'; }

  var ERREURS = {
    SEMAINE: 'La semaine a changé : recharge de l’écran.',
    PAUSE: 'Semaine clôturée : saisie impossible.',
    PROTEGE: 'Cette case est calculée automatiquement.',
    MASQUE: 'Ton coach a retiré ce suivi : l’écran est mis à jour.',
    VALEUR: 'Valeur refusée. Vérifie ce que tu as saisi.',
    MARCHE_PLATE: 'Renseigne tes pas pour la marche à plat.'
  };

  function valeurCalculee(c, aff, d, j) {
    var activiteRenseignee = c.kcal && c.kcal.every(function (col) {
      var i = d.champs.findIndex(function (ch) { return ch.c === col; });
      return i >= 0 && d.v[j][i] !== '' && d.v[j][i] != null;
    });
    return (aff || aff === 0) ? aff : (activiteRenseignee && d.poidsActivite === false ? 'Renseigne ton poids pour afficher l’estimation' : '—');
  }

  var DUREES = ['R', 'V', 'Y', 'AB'];
  var SUIVI_QUOTIDIEN = ['I', 'P', 'AK', 'AL'];
  var KCAL = ['S', 'W', 'Z', 'AC', 'AE', 'BO', 'BP', 'BQ', 'BZ', 'CA', 'CB', 'CC'];
  var COULEURS = ['#9bbce5', '#77d4ce', '#a5b6fb', '#cfb1ef', '#e9c687', '#9dceb3'];
  function brut(d,j,col) {
    var i = d.champs.findIndex(function (c) { return c.c === col; });
    return i < 0 ? null : d.v[j][i];
  }
  function rempli(x) { return typeof x === 'number' ? Number.isFinite(x) : typeof x === 'string' ? x.trim() !== '' : x === true; }
  function champRepasRedondant(c) {
    return c.y === 'bool' && /repas|aliment/i.test(String(c.g||'')) && /^(?:(?:repas\s+)?(?:plan(?:\s+alimentaire)?|libre))$/i.test(String(c.t||'').trim());
  }
  function etatJourTracking(d, j) {
    if (!d || !Array.isArray(d.champs) || !Array.isArray(d.v?.[j])) return null;
    var champs = d.champs.filter(function (c) {
      return !c.l && !c.s && !champRepasRedondant(c) && (c.obligatoire === true || (c.obligatoire !== false && SUIVI_QUOTIDIEN.includes(c.c)));
    });
    var manquants = champs.filter(function (c) {
      var x = brut(d,j,c.c);
      return c.c === 'I' ? !(Number(x) > 0) : !rempli(x);
    });
    return { champs: champs, manquants: manquants, doublon: false, nombre: manquants.length };
  }
  function nettoyer(s) {
    return String(s || '').replace(/🔥\uFE0F?/gu, '').replace(/\s*[·(]?\s*(?:facultati(?:f|ve)s?|obligatoires?)\)?\s*$/i, '').trim();
  }
  function tapisIncline(valeur) {
    return /^marche inclin[eé]e\b/i.test(String(valeur || '').trim());
  }
  function emojiTitre(nom){var n=String(nom).toLowerCase();return /poids|mesure/.test(n)?'⚖️':/marche|^pas$/.test(n)?'👣':/escalier/.test(n)?'🪜':/vélo|velo/.test(n)?'🚲':/secondaire/.test(n)?'🏃':/activit/.test(n)?'🏃':/récup|recup|sommeil/.test(n)?'🌙':/ressenti|biofeedback/.test(n)?'🧠':/hydrat|boisson/.test(n)?'💧':/écart|ecart|aliment/.test(n)?'🍽️':/observation/.test(n)?'📝':/training|muscu/.test(n)?'🏋️':'';}
  function iconeTitre(nom){var ico=emojiTitre(nom);return ico?'<span class="tk-titre-emoji" aria-hidden="true">'+ico+'</span>':'';}
  function couleurGroupe(nom) {
    if (/activit|entra[iî]n/i.test(nom)) return COULEURS[1];
    if (/r[ée]cup[ée]ration|sommeil/i.test(nom)) return COULEURS[2];
    if (/ressenti/i.test(nom)) return COULEURS[3];
    if (/repas|aliment|nutri/i.test(nom)) return COULEURS[4];
    if (/observation/i.test(nom)) return COULEURS[5];
    return COULEURS[0];
  }
  function scoreSommeil(raw, aff) {
    var valeur = raw === '' ? aff : (raw ?? aff);
    var n = String(valeur ?? '').trim().replace(',', '.');
    return n && Number.isFinite(Number(n)) ? Number(n) : null;
  }
  (function () {
    var st = document.createElement('style');
    st.textContent = '.tk-score.tk-top{position:relative;font-weight:800;background:linear-gradient(110deg,#c9eace 0%,#f3e6a0 25%,#9fe3b0 50%,#f3e6a0 75%,#c9eace 100%)!important;background-size:250% 100%;animation:tkShine 3s linear infinite,tkGlow 2.2s ease-in-out infinite}' +
      '@keyframes tkShine{to{background-position:-250% 0}}' +
      '@keyframes tkGlow{0%,100%{box-shadow:0 0 0 0 rgba(120,230,160,0)}50%{box-shadow:0 0 14px 3px rgba(120,230,160,.65)}}' +
      '.tk-score.tk-top::after{content:"\\2726";position:absolute;top:-7px;right:-4px;font-size:15px;color:#ffe27a;pointer-events:none;animation:tkStar 1.6s ease-in-out infinite}' +
      '@keyframes tkStar{0%,100%{transform:scale(.4) rotate(0);opacity:0}50%{transform:scale(1.15) rotate(40deg);opacity:1}}' +
      '@media (prefers-reduced-motion:reduce){.tk-score.tk-top,.tk-score.tk-top::after{animation:none}}';
    document.head.appendChild(st);
  })();
  /* Sommeil calculé ici, instantanément (mêmes formules que la feuille : durée = MOD(réveil − coucher ; 1), score = heures × 10 + minutes ÷ 6). */
  function minJour(x){
    if (typeof x === 'number' && Number.isFinite(x)) return Math.round(((x % 1) + 1) % 1 * 1440) % 1440;
    if (typeof x === 'string') { var m = /^\s*(\d{1,2})\s*[:h]\s*(\d{2})/.exec(x); if (m) return (+m[1] * 60 + +m[2]) % 1440; }
    return null;
  }
  function sommeilNatif(d, j) {
    var k = minJour(brut(d, j, 'AK')), l = minJour(brut(d, j, 'AL'));
    if (k == null || l == null) return null;
    var dur = (l - k + 1440) % 1440, h = Math.floor(dur / 60), m = dur % 60;
    return { aff: (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m, score: h * 10 + m / 6, dur: dur };
  }
  function afficherCalculee(el, c, i, d, j) {
    var raw = d.v[j][i], aff = d.a[j][i];
    el.classList.remove('tk-activity-energy');
    var sn = (c.c === 'AI' || c.c === 'AJ') ? sommeilNatif(d, j) : null;
    if((c.c==='AI'||c.c==='AJ')&&!sn&&d.champs.some(x=>x.c==='AK')&&d.champs.some(x=>x.c==='AL')){
      el.classList.remove('tk-score','tk-top');el.textContent='—';return;
    }
    if (c.c === 'AJ' && sn) { el.textContent = sn.aff; return; }
    if (c.c === 'S' && !tapisIncline(brut(d,j,'Q'))) {
      el.textContent = '—';
      return;
    }
    if (c.c === 'AI' && !sn && !(Number(brut(d,j,'AJ')) > 0)) { el.classList.remove('tk-score', 'tk-top'); el.textContent = '—'; return; }
    var score = c.c === 'AI' ? (sn ? sn.score : scoreSommeil(raw,aff)) : null;
    if (score !== null) {
      var couleurs = score < 60 ? ['#f4a8a3','#662b37'] : score < 70 ? ['#ffe8a5','#603702'] : ['#c9eace','#164a35'];
      el.textContent = String(Math.min(100,Math.max(0,Math.round(score))));
      el.classList.add('tk-score');
      el.classList.toggle('tk-top', score >= 80);
      el.style.setProperty('--tk-fond', couleurs[0]);
      el.style.setProperty('--tk-texte', couleurs[1]);
    } else {
      el.classList.remove('tk-score', 'tk-top');
      el.classList.toggle('tk-kcal', KCAL.includes(c.c) && typeof raw === 'number' && raw > 0);
      var valeur = valeurCalculee(c,aff,d,j);
      // Seul le résultat fourni par le serveur est présenté, jamais recalculé ici.
      if (el.closest('.tk-activity-block') && ['S','W','Z','AC','AE'].includes(c.c) &&
          /^\s*\d+(?:[ \u00a0\u202f]\d{3})*(?:[.,]\d+)?(?:\s*kcal)?\s*$/i.test(String(valeur))) {
        valeur = String(valeur).trim();
        var energie = Number(valeur.replace(/kcal$/i,'').replace(/\s/g,'').replace(',','.'));
        if (energie > 0) el.classList.add('tk-activity-energy');
        if (!/kcal$/i.test(valeur)) valeur += ' kcal';
      }
      el.textContent = valeur;
    }
  }
  var AIDES = {
    I: 'Pèse-toi le matin, à jeun, après être passé aux toilettes et idéalement à la même heure.',
    Q: 'Pour la marche à plat, renseigne tes pas.'
  };

  function champ(c, i, j, d, esc, aideGroupe, titreActivite, nomActivite) {
    var raw = d.v[j][i], id = 'tk-' + c.c;
    var duree = DUREES.includes(c.c);
    var titre = duree ? 'Minutes' : c.c === 'Q' ? 'Tapis (marche inclinée)' : c.c === 'P' ? 'Pas' : nettoyer(c.t);
    if (titreActivite) titre = titreActivite;
    var u = c.u && !duree && c.c !== 'P' && c.c !== 'AH' ? '<span class="tk-u">' + esc(c.u) + '</span>' : '';
    if (c.l || c.c === 'AI') return '<div class="tk-l ro"><div class="tk-n">' + esc(titre) + '</div><div class="tk-val" data-ro="' + c.c + '"></div></div>';
    var ko = T.pend[j + '|' + c.c]?.echec ? ' ko' : '';
    var aide = AIDES[c.c], descriptions = [];
    var titreRepas = String(c.t || '').toLowerCase();
    if ((/\blibre\b/.test(titreRepas) && (/repas/.test(titreRepas) || /repas|aliment/i.test(c.g || ''))) ||
        (/repas/.test(titreRepas) && c.o?.some(function (option) { return /\blibre\b/i.test(option); }))) {
      aide = 'Un repas libre est un repas dont tu ne connais pas assez précisément les quantités pour le renseigner, par exemple au restaurant ou chez des amis.';
    }
    if (aide) descriptions.push(id + '-aide');
    if (aideGroupe === 'tk-boissons' && c.y === 'bool') descriptions.push(aideGroupe);
    var attributs = ' id="' + id + '" data-c="' + c.c + '"' +
      (nomActivite && (duree || titreActivite) ? ' aria-label="' + esc(nomActivite + ' : ' + titre) + '"' : '') +
      (descriptions.length ? ' aria-describedby="' + descriptions.join(' ') + '"' : '');
    var tapisSansDuree = c.c === 'R' && !tapisIncline(brut(d,j,'Q'));
    var h = '<div class="tk-l' + ko + '" data-ligne="' + c.c + '"' + (tapisSansDuree ? ' hidden' : '') +
      '><label class="tk-n" for="' + id + '">' + esc(titre) + u + (c.c==='P'?iconeTitre(titre):'') + '</label>';
    if (c.y === 'bool') {
      var suite = d.champs.map(function (x, k) { return { x: x, k: k }; }).filter(function (o) { return o.x.s === c.c; });
      if (suite.length) {
        // plusieurs cases à cocher à la suite (ex. hydratation : 1 case = 0,5 L)
        h += '<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px">' +
          '<input type="checkbox"' + attributs + (raw === true ? ' checked' : '') + '>' +
          suite.map(function (o) { return '<input type="checkbox" aria-label="' + esc(titre) + '" data-c="' + o.x.c + '"' + (d.v[j][o.k] === true ? ' checked' : '') + '>'; }).join('') + '</div>';
      } else {
        h += '<input type="checkbox"' + attributs + (raw === true ? ' checked' : '') + '>';
      }
    } else if (c.y === 'list' || (c.y === 'time' && c.o && c.o.length)) {
      var cur = c.y === 'time' ? minutes(hhmm(raw)) : String(raw == null ? '' : raw);
      var ress = (c.g === 'RESSENTI' && c.n) ? (/[ée]nerg|motiv|sommeil/i.test(c.t) ? 'b' : 'm') : '';
      var options = c.o || [];
      if (c.c === 'Q') options = options.filter(tapisIncline);
      h += '<select' + attributs + (ress ? ' data-ress="' + ress + '" style="' + teinte(ress, cur) + '"' : '') + '><option value="">—</option>' + options.map(function (o) {
        var sel = c.y === 'time' ? minutes(o) === cur : o === cur;
        return '<option value="' + esc(o) + '"' + (sel ? ' selected' : '') + '>' + esc(nettoyer(o)) + '</option>';
      }).join('') + (c.y === 'list' && cur && options.indexOf(cur) < 0 ? '<option value="' + esc(cur) + '" selected disabled>' + esc(nettoyer(cur)) + '</option>' : '') + '</select>';
    } else if (c.y === 'time') {
      h += '<input type="time"' + attributs + ' value="' + hhmm(raw) + '">';
    } else if (c.y === 'num') {
      h += '<input type="number" inputmode="decimal" step="any" min="0"' + attributs + (duree ? ' data-duree="1" readonly' : '') + ' value="' + (typeof raw === 'number' ? raw : '') + '">';
    } else {
      h += '<input type="text"' + attributs + ' maxlength="500"' + (c.g === 'ÉCARTS ALIMENTAIRES' ? ' placeholder="Ex. 1 barre Mars"' : '') + ' value="' + esc(raw == null ? '' : raw) + '">';
    }
    if (aide) h += '<p class="tk-aide" id="' + id + '-aide">' + esc(aide) + '</p>';
    return h + '</div>';
  }

  var BLOCS_ACTIVITE = [
    { cols:['P'], nom:'Pas' },
    { cols:['Q','R','S'], nom:'Marche inclinée', saisie:'Intensité' },
    { cols:['U','V','W'], nom:'Escaliers', saisie:'Intensité' },
    { cols:['X','Y','Z'], nom:'Vélo d’appartement', saisie:'Intensité' },
    { cols:['AA','AB','AC'], nom:'Activité secondaire', saisie:'Activité' },
    { cols:['AE'], nom:'Total estimé', total:true }
  ];
  function contenuGroupe(G,j,d,esc,idAide) {
    var rendre = function(x,titre,nom) { return champ(x.c,x.i,j,d,esc,idAide,titre,nom); };
    if (!/activit/i.test(G.g)) return G.items.map(function(x){return rendre(x);}).join('');
    var blocs = BLOCS_ACTIVITE.map(function(b) {
      // Inclure aussi les dépendances kcal déclarées par le serveur.
      var calc = G.items.find(function(x){return x.c.c === b.cols[2];});
      var cols = calc && Array.isArray(calc.c.kcal) ? Array.from(new Set(b.cols.concat(calc.c.kcal))) : b.cols;
      return {b:b,cols:cols,items:[]};
    });
    var ordre = [], vus = new Set();
    G.items.forEach(function(x) {
      var bloc = blocs.find(function(z){return z.cols.includes(x.c.c);});
      if (!bloc) { if(!/^(?:stratégie|strategie)$/i.test(String(x.c.t).trim()))ordre.push({html:rendre(x)}); return; }
      bloc.items.push(x);
      if (!vus.has(bloc)) { vus.add(bloc); ordre.push(bloc); }
    });
    if (!vus.size) return G.items.map(function(x){return rendre(x);}).join('');
    return '<div class="tk-activity-stack">'+ordre.map(function(z) {
      if (!z.b) return z.html;
      var b=z.b, simple=b.cols.length===1;
      if(b.total)return '<section class="tk-activity-block tk-activity-total" aria-label="Stratégie et total estimé"><div class="tk-total-grid"><div class="tk-total-card tk-target-card"><span>Stratégie (kcal/j)</span><strong data-tk-strategie>—</strong></div><div class="tk-total-card tk-result-card"><span>Total estimé</span><strong data-tk-total>—</strong><small data-tk-quality hidden></small></div></div><p class="tk-sr-only" data-tk-activity-info role="status"></p></section>';

      return '<section class="tk-activity-block'+(b.total?' tk-activity-total':'')+'" aria-label="'+esc(b.nom)+'">'+
        (simple?'':'<h3 class="tk-activity-title">'+esc(b.nom)+iconeTitre(b.nom)+'</h3>')+
        z.items.map(function(x){
          var col=x.c.c, titre=col==='AE'?'Total estimé':b.cols[2]===col?'Calories estimées':
            (b.saisie && x.c.y==='list' && !x.c.l && !DUREES.includes(col) ? b.saisie : '');
          return rendre(x,titre,b.nom);
        }).join('')+(b.nom==='Pas'?'<div class="tk-l ro tk-pas-estime" hidden><div class="tk-n">Calories estimées</div><div class="tk-val" data-tk-pas-energie>—</div></div>':'')+'</section>';
    }).join('')+'</div>';
  }

  function dessiner(v, esc, api) {
    var d = T.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actif()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (T.charge ? 'Chargement…' : 'Tracking indisponible pour le moment.') + '</div>'; if(!T.charge)window.NK_MALADIE?.carte(v,api); return; }
    if (d.pause || !d.sem) { v.innerHTML = '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>'; window.NK_MALADIE?.carte(v,api); return; }
    if (T.j == null || T.j >= d.jours.length) T.j = aujourdhui(d.jours);
    var j = T.j;
    var h = (window.nkBandeau ? window.nkBandeau(d.sem) : '');
    if(typeof window.nkGuideOuvrir==='function')h+='<button type="button" class="tk-tuto" data-tk-guide><span>▶ Tutoriel Tracking</span><small>1 min 11</small></button>';
    h += joursSuivi(d, j, esc);
    const dateActive=[maj(d.jours[j].nom),d.jours[j].date].filter(Boolean).join(' ');
    h+='<div role="status" style="color:var(--acc2);margin:0 0 10px;font-weight:600" data-tk-date="'+esc(dateActive)+'">'+esc(dateActive)+'</div>';
    var etat=etatJourTracking(d,j);
    if(etat?.champs.length) {
      h+='<div id="tk-parcours"><button type="button" class="s" data-tk-next><span data-tk-next-label>Reprendre la saisie</span><strong data-tk-compteur>'+ (etat.champs.length-etat.nombre)+'/'+etat.champs.length+' renseignés</strong></button><progress class="tk-sr-only" aria-label="Champs renseignés" value="'+(etat.champs.length-etat.nombre)+'" max="'+etat.champs.length+'"></progress>';
      h+='</div>';
    }

    var groupes = [], index = {}, alimentVisible = d.champs.some(function (c) { return c.c === 'CH'; });
    d.champs.forEach(function (c, i) {
      if (c.s || champRepasRedondant(c) || (c.c === 'CI' && alimentVisible)) return;
      var g = c.g || 'Autres';
      if (index[g] == null) { index[g] = groupes.length; groupes.push({ g: g, items: [] }); }
      groupes[index[g]].items.push({ c: c, i: i });
    });
    groupes.forEach(function (G) {
      var idAide = '', consigne = '';
      if (G.g === 'HYDRATATION' && G.items.some(function (x) { return x.c.y === 'bool'; })) {
        idAide = 'tk-boissons';
        consigne = 'Coche une case par demi-litre réellement bu. Le total se met à jour au fil de la journée.';
      }
      var aide = consigne ? '<p class="tk-aide tk-consigne" id="' + idAide + '">' + esc(consigne) + '</p>' : '';
      h += '<details class="card tk-g" style="--tk-accent:' + couleurGroupe(G.g) + '" open><summary>' +
        esc(/ressenti/i.test(G.g)?'Biofeedback':maj(nettoyer(G.g))) + iconeTitre(G.g) + '</summary>' + aide + contenuGroupe(G,j,d,esc,idAide) + '</details>';
    });
    if (!groupes.length) h += '<div class="vide">Aucun suivi actif pour le moment. Ton coach les ajoutera ici.</div>';
    if (Array.isArray(d.validations)) h += '<div class="card tk-validation" data-tk-bas><label style="display:flex;gap:12px;align-items:center;min-height:44px;font-weight:600;cursor:pointer"><input id="tk-validation" data-tk-validation type="checkbox" style="width:24px;height:24px;flex:none"' + (d.validations[j] ? ' checked' : '') + (T.validation ? ' disabled' : '') + '> J’ai fini mon tracking</label></div>';
    h += '<div id="tk-pend" class="nk-etat-saisie" role="status" hidden><span></span><button id="tk-retry" class="s" type="button" hidden>Réessayer</button></div>';
    v.innerHTML = h;
    etatTracking();
    mettreAJourCalcules(v, d, j);
    liaison(v, esc, api);
    window.NK_MALADIE?.carte(v,api);
  }

  function mettreAJourCalcules(v, d, j) {
    d.champs.forEach(function (c, i) {
      var el = v.querySelector('[data-ro="' + c.c + '"]');
      if (el) afficherCalculee(el, c, i, d, j);
    });
    afficherStrategie(v,d,j);
  }

  // La référence vient de la Roadmap de la même semaine; les calories d'activité
  // sont contrôlées à partir des champs natifs, incluant la preuve anti-doublon.
  function totalActiviteJour(d,j,rep){
    if(!rep||!Number.isFinite(rep.parPas)||rep.parPas<=0||!d?.v?.[j])return null;
    var get=c=>brut(d,j,c), n=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0, vide=x=>x==null||x==='', p=get('P');
    if(!n(p)||!Number.isInteger(p)||d.poidsActivite===false)return null;
    var somme=0, sig=[p];
    for(var [id,type,duree,kcal] of [['tapis','Q','R','S'],['escaliers','U','V','W'],['velo','X','Y','Z'],['autres','AA','AB','AC']]){
      if(!d.champs.some(c=>c.c===type)||!d.champs.some(c=>c.c===duree))return null;
      var t=get(type),minutes=get(duree),k=get(kcal);
      if(vide(t)&&vide(minutes)){if(!vide(k)&&k!==0)return null;continue;}
      if(typeof t!=='string'||!t.trim()||!n(minutes)||minutes<=0||!n(k)||k<=0||(type==='Q'&&!tapisIncline(t)))return null;
      sig.push([id,t,minutes]);somme+=k;
    }
    var ae=get('AE');if(!n(ae)||Math.abs(ae-somme)>.01)return null;
    var conf=d.pasActivites?.[j];
    if(p>0&&somme>0&&!(conf?.requis===true&&conf?.confirme===true&&conf.signature===JSON.stringify(sig)))return null;
    var bo=get('BO'),pasKcal=p*rep.parPas;
    if(!vide(bo)){if(!n(bo)||(p>0&&bo===0)||(p===0&&bo!==0))return null;pasKcal=bo;}
    var total=pasKcal+somme,bq=get('BQ');
    if(!vide(bq)&&(!n(bq)||Math.abs(bq-total)>1))return null;
    return total;
  }
  window.NK_TRACKING_ACTIVITE_JOUR=totalActiviteJour;
  var COLS_ESTIM=['I','P','Q','R','U','V','X','Y','AA','AB'];
  function estimation(d,j,overlay){return window.NK_TRACKING_ESTIMATION?.estimate(d,j,T.repere,overlay)||null;}
  function fmtKcal(x){return new Intl.NumberFormat('fr-FR').format(Math.round(x))+' kcal';}
  function overlaySaisie(v,d,j){
    var el=document.activeElement, c=el?.dataset?.c;
    if(v?.contains(el)&&COLS_ESTIM.includes(c)&&!el.readOnly){
      var val=el.value, brute=brut(d,j,c);
      if(String(brute??'')!==val)return {[c]:val};
    }
    return {};
  }
  function energie(el,x){
    if(!el)return;
    el.textContent=x==null?'—':fmtKcal(x);
    el.classList.toggle('tk-activity-energy',x>0);
  }
  function afficherLocal(v,d,j,overlay){
    var est=estimation(d,j,overlay??overlaySaisie(v,d,j));if(!est)return false;
    var a=v.querySelector('[data-tk-strategie]'),b=v.querySelector('[data-tk-total]'),info=v.querySelector('[data-tk-activity-info]'),
        pas=v.querySelector('[data-tk-pas-energie]'),pending=Object.keys(T.pend).length>0,dirty=Object.keys(overlay??overlaySaisie(v,d,j)).length>0;
    var native=T.native && numeroSemaine(T.native.sem)===T.semaine&&!pending&&!dirty&&navigator.onLine!==false?T.native:null;
    var mismatch=false,compared=0,diffs=[];
    for(var [col,x] of Object.entries(est.rows)){
      var el=v.querySelector('[data-ro="'+col+'"]'); if(!el)continue;
      var server=native?brut(native,j,col):null;
      // Do not display outdated cached values while typing / offline / pending.
      if(native&&typeof server==='number'&&Number.isFinite(server)&&server>=0){
        if(x!=null){compared++;if(x!==server){mismatch=true;diffs.push(col+': '+fmtKcal(server)+' (local '+fmtKcal(x)+')');}}
        if(x!=null&&x!==server)el.title='Google Sheets : '+fmtKcal(server);
        else el.removeAttribute('title');
        energie(el,server);
      }else{el.removeAttribute('title');energie(el,x);}
    }
    if(pas){pas.closest('.tk-l').hidden=false;energie(pas,est.pas);}
    if(!a||!b||!info)return true;
    var target=est.target??T.repere?.cible??null;
    a.textContent=target!=null?fmtKcal(target):'—';
    a.title=est.target==null&&target!=null?'Repère de ton programme':'';
    b.textContent=est.total!=null?fmtKcal(est.total):est.partial!=null?fmtKcal(est.partial):'—';
    var serverTotal=native?totalActiviteJour(native,j,T.repere):null;
    // The historic reference may use stride length instead of the sheet step formula.
    // Compare the native BQ only, or AE + BO when both are exposed, not a reconstruction.
    if(native&&est.total!=null){
      var bo=brut(native,j,'BO'),ae=brut(native,j,'AE'),bq=brut(native,j,'BQ');
      var exact=typeof bq==='number'?bq:typeof bo==='number'&&typeof ae==='number'?bo+ae:null;
      if(exact!=null&&serverTotal!=null){compared++;if(Math.round(exact)!==est.total){mismatch=true;diffs.push('Total : '+fmtKcal(exact)+' (local '+fmtKcal(est.total)+')');if(pas&&typeof bo==='number')energie(pas,bo);b.textContent=fmtKcal(exact);}}
    }
    var reason=est.weight==null?'Poids moyen non disponible.':est.incomplete?'Estimation partielle : activité incomplète.':est.overlap?'Estimation partielle : pas et activités non additionnés (doublon possible).':est.pas==null?'Estimation partielle : pas non renseignés.':'Estimation locale.';
    if(window.NK_TRACKING_ESTIMATION.repereAtteint(est))reason+=' ✓ Repère estimé atteint.';
    if(mismatch)reason='Résultats Google Sheets affichés. Écart : '+diffs.map(x=>x.replace(/^S:/,'Marche :').replace(/^W:/,'Escaliers :').replace(/^Z:/,'Vélo :').replace(/^AC:/,'Activité :')).join(' · ')+'. Vérification nécessaire.';
    else if(pending||dirty)reason+=' Synchronisation en arrière-plan.';
    else if(navigator.onLine===false)reason+=' Hors ligne.';
    else if(compared)reason+=' Estimations comparées à Google Sheets.';
    if(target==null)reason+=' Stratégie indisponible.';
    else if(est.target==null)reason+=' Stratégie issue du programme.';
    info.textContent=reason;
    var quality=v.querySelector('[data-tk-quality]');if(quality){var label=mismatch?'Écart à vérifier':est.total==null&&est.partial!=null?'Partiel':est.total==null?'Non disponible':'';quality.textContent=label;quality.hidden=!label;quality.title=reason;}b.title=reason;
    return true;
  }
  // Keep the before-state of an explicit activity edit only. No celebration on data load.
  function activiteModifiee(c){return COLS_ESTIM.includes(c)&&c!=='I';}
  function instantaneFlamme(est){return est?{weight:est.weight,target:est.target,total:est.total,partial:est.partial}:null;}
  function flammeLocale(avant,apres,j,c){
    if(!activiteModifiee(c)||!window.NK_TRACKING_ESTIMATION?.franchissement(avant,apres))return false;
    if(!actif()||T.j!==j||!T.scope||Object.values(T.pend).some(p=>p.j===j&&p.bloque))return false;
    var scope=T.scope,sem=T.semaine;
    feteNk('flamme',()=>T.scope===scope&&T.semaine===sem&&T.j===j&&actif()&&!Object.values(T.pend).some(p=>p.j===j&&p.bloque)&&window.NK_TRACKING_ESTIMATION?.repereAtteint(estimation(T.data,j)));
    return true;
  }
  function revoirFlamme(j){
    if(!actif()||T.j!==j||!T.data)return;
    var p=T.flammeAttente?.get(j);
    if(!p){
      // A resumed offline edit may carry a snapshot; old queues without one cannot prove a crossing.
      p=Object.values(T.pend).filter(x=>x.j===j&&x.flammeAvant&&!x.flammeTraitee&&!x.bloque).sort((a,b)=>(b.flammeOrdre||0)-(a.flammeOrdre||0))[0];
    }
    if(!p||p.flammeTraitee||p.bloque||p.sem!==T.data.sem||String(brut(T.data,j,p.c)??'')!==String(p.brute??''))return;
    var apres=estimation(T.data,j);
    if(apres?.target==null)return;
    // Migration : une ancienne saisie déjà célébrée avant ce build ne doit pas se rejouer.
    if(p.flammeTraitee===undefined){try{if(localStorage.getItem(CLE+':flamme:'+T.scope+':'+T.semaine+':'+j)){p.flammeTraitee=true;T.flammeAttente?.delete(j);garderSaisies();return;}}catch(_){}}
    p.flammeTraitee=true;T.flammeAttente?.delete(j);
    if(!garderSaisies())return;
    flammeLocale(p.flammeAvant,apres,j,p.c);
  }
  function afficherStrategie(v,d,j){
    if(afficherLocal(v,d,j))return;
    var a=v.querySelector('[data-tk-strategie]'),b=v.querySelector('[data-tk-total]'),info=v.querySelector('[data-tk-activity-info]');
    if(!a||!b||!info)return;
    var rep=navigator.onLine!==false?T.repere:null, pending=Object.values(T.pend).some(p=>p.j===j);
    var total=pending?null:totalActiviteJour(d,j,rep),fmt=x=>new Intl.NumberFormat('fr-FR').format(Math.round(x))+' kcal';
    a.textContent=rep?.cible>0?fmt(rep.cible):'—';
    b.textContent=total==null?'—':fmt(total);
    var quality=v.querySelector('[data-tk-quality]');if(quality){quality.textContent=total==null?'Non disponible':'';quality.hidden=total!=null;}
    info.textContent=pending?'Enregistrement en cours…':!rep?'Référence de la semaine non disponible.':total==null?'Total à compléter : renseigne les pas et les activités sans doublon.':total>=rep.cible?'✓ Repère du programme atteint (estimation).':'Estimation du suivi journalier.';
  }
  function chargerStrategie(api){
    if(!T.repere&&T.scope)try{T.repere=window.NK_REPERE_ACTIVITE_JOUR?.(JSON.parse(localStorage.getItem('nk_roadmap_v3:'+T.scope)||'null'),T.semaine)||null;}catch(_){}
    if(navigator.onLine===false||T.repereCharge)return;
    var scope=T.scope,sem=T.semaine,request={};T.repereCharge=request;
    Promise.resolve().then(()=>window.NK_OBJECTIFS_ACTIVITE?window.NK_OBJECTIFS_ACTIVITE(sem):api({a:'roadmap'}).then(d=>({repere:window.NK_REPERE_ACTIVITE_JOUR?.(d,sem)}))).then(d=>{
      if(T.scope!==scope||T.semaine!==sem||T.repereCharge!==request)return;
      T.repere=d.repere||null;
      if(actif()&&T.data&&T.j!=null){afficherStrategie(document.querySelector('#vue'),T.data,T.j);revoirFlamme(T.j);}
    }).catch(()=>{}).finally(()=>{if(T.repereCharge===request)T.repereCharge=null;});
  }


  function idBrouillonTracking(j,ch){return JSON.stringify([j,ch.c,ch.t,ch.y]);}
  window.NK_TRACKING_JOUR=function(){return T.j;};
  // Le parcours Ressenti est indépendant des indicateurs quotidiens obligatoires.
  function guiderRessenti(v, depuis) {
    var groupe=depuis.closest('details.tk-g');
    if(!groupe)return;
    var champs=Array.from(groupe.querySelectorAll('select[data-ress]'));
    var i=champs.indexOf(depuis);
    if(i<0)return;
    groupe.querySelectorAll('.tk-prochain').forEach(function(c){c.classList.remove('tk-prochain');});
    var suivant=champs.slice(i+1).find(function(c){
      return !c.disabled&&!c.closest('[hidden]')&&!rempli(c.value);
    });
    if(!suivant)return;
    v.querySelectorAll('.tk-prochain').forEach(function(c){c.classList.remove('tk-prochain');});
    var ligne=suivant.closest('.tk-l')||suivant;
    ligne.classList.add('tk-prochain');
    // Ne pas focaliser le select suivant : iOS garde le libellé et l'échelle visibles.
    depuis.blur();
    window.NK_CIBLER_SAISIE?.(ligne);
  }
  /* Saisie guidée : l'écran reste le même ; la case suivante des 4 repères est surlignée et amenée au milieu. */
  var REPERES_JOUR=['I','P','AK','AL'];
  function champReel(c){var el=document.querySelector('#vue[data-tab="tracking"] [data-c="'+c+'"]');return el&&el.type!=='checkbox'&&!el.disabled&&!el.readOnly?el:null;}
  function ouvrirChamp(el){
    // Coucher et réveil : la roue de l'application. Pas : son pavé numérique. Poids : le clavier du téléphone.
    if(el.dataset.c==='P'&&window.NK_PAVE_OUVRIR){window.NK_PAVE_OUVRIR(el,'Pas du jour','Saisis ton nombre de pas');return;}
    if((el.tagName==='SELECT'||el.type==='time')&&window.NK_SELECTEUR_OUVRIR?.(el))return;
    try{el.focus({preventScroll:true});}catch(_){}
  }
  function amener(code,ouvrir){
    var el=champReel(code);if(!el)return;
    var details=el.closest('details');if(details)details.open=true;
    var ligne=el.closest('.tk-l')||el;
    document.querySelectorAll('#vue .tk-prochain').forEach(function(c){c.classList.remove('tk-prochain');});
    ligne.classList.add('tk-prochain');
    if(ouvrir)ouvrirChamp(el);
    window.NK_CIBLER_SAISIE?.(ligne,.5);
  }
  /* On attend que la saisie précédente soit refermée ; si tu as touché une autre case, on ne bouge rien. */
  function apresSaisie(depuis,code){
    var j=T.j;
    setTimeout(function(){
      var actifEl=document.activeElement;
      if(T.j!==j||!actif()||(actifEl&&actifEl!==document.body&&actifEl!==depuis&&actifEl.matches('input,select,textarea')))return;
      if(actifEl===depuis)depuis.blur();
      amener(code,true);
      setTimeout(function(){var el=champReel(code);if(el&&T.j===j&&el.closest('.tk-prochain'))window.NK_CIBLER_SAISIE?.(el.closest('.tk-l')||el,.5);},400); // clavier refermé
    },350); // le temps que la roue précédente se ferme
  }
  function liaison(v, esc, api) {
    v.querySelector('[data-tk-guide]')?.addEventListener('click',()=>window.nkGuideOuvrir?.());
    var prochain=v.querySelector('[data-tk-next]');
    function actualiserParcours(guider, depuis){
      var e=etatJourTracking(T.data,T.j), zone=v.querySelector('#tk-parcours');if(!e||!zone)return;
      zone.querySelector('[data-tk-compteur]').textContent=(e.champs.length-e.nombre)+'/'+e.champs.length+' renseignés';
      zone.querySelector('progress').value=e.champs.length-e.nombre;
      prochain.disabled=!e.nombre;
      prochain.querySelector('[data-tk-next-label]').textContent=e.nombre?'Reprendre la saisie':'Saisie complète';
      var champs=Array.from(v.querySelectorAll('[data-c]'));
      var manquants=new Set(e.manquants.map(function(c){return c.c;}));
      var ordre=depuis?champs.slice(champs.indexOf(depuis)+1).concat(champs.slice(0,champs.indexOf(depuis))):champs;
      var suivants=ordre.filter(function(c){return manquants.has(c.dataset.c)&&!c.disabled&&!c.readOnly&&!c.closest('[hidden]');});
      var rang=depuis?REPERES_JOUR.indexOf(depuis.dataset.c):-1;
      var repere=REPERES_JOUR.slice(rang+1).concat(REPERES_JOUR.slice(0,rang+1)).find(function(c){return manquants.has(c)&&champReel(c)&&champReel(c)!==depuis;});
      var suivant=repere?champReel(repere):suivants[0];
      if(guider&&depuis&&repere){apresSaisie(depuis,repere);return;}
      v.querySelectorAll('.tk-prochain').forEach(function(c){c.classList.remove('tk-prochain');});
      if(!suivant)return;
      suivant.closest('.tk-l')?.classList.add('tk-prochain');
      if(guider){var details=suivant.closest('details');if(details)details.open=true;window.NK_CIBLER_SAISIE?.(suivant.closest('.tk-l')||suivant,.5);}
    }
    if(prochain){
      prochain.onclick=function(){actualiserParcours(true);var el=v.querySelector('.tk-prochain [data-c]');if(el)ouvrirChamp(el);};
      var ouverture=!!T.guideOuverture;actualiserParcours(ouverture);T.guideOuverture=false;
    }

    var rt = v.querySelector('#tk-retry'); if (rt) rt.onclick = function () {
      var bloc=Object.entries(T.pend).filter(function(x){return x[1].bloque;});
      if(bloc.length){
        if(!confirm('Garder les valeurs de ton suivi et mettre tes saisies de côté ?'))return;
        if(!window.NK_SYNC.archive(localStorage,cleSaisies()+':conflits',bloc.map(function(x){return x[1];}))){toast('Archivage impossible : saisies conservées.');return;}
        bloc.forEach(function(x){delete T.pend[x[0]];});if(!garderSaisies()){bloc.forEach(function(x){T.pend[x[0]]=x[1];});return;}
        charger(esc,api,true);
      }
      reessayer(esc, api);
    };
    var validations=Array.from(v.querySelectorAll('[data-tk-validation]'));
    validations.forEach(function(val){val.onchange = async function () {
      var ok = val.checked;
      if (T.validation) { validations.forEach(function(x){x.checked=!ok;}); return; }
      var compteValidation=T.scope;
      var j = T.j, sem = T.data.sem, debut = performance.now(), avant = !!(T.data.validations && T.data.validations[j]);
      /* Validation instantanée : l'écran et l'animation passent tout de suite, le serveur suit en arrière-plan. */
      T.version++; T.apercuDate=Date.now(); T.validation = true; T.confirmation = '';
      if (!Array.isArray(T.data.validations)) T.data.validations = [false, false, false, false, false, false, false];
      T.data.validations[j] = ok; sauve();
      validations.forEach(function(x){x.checked=ok;});
      etatTracking();
      try { window.dispatchEvent(new CustomEvent('nk-valid', { detail: { id: 'tracking', j: j, valide: ok } })); } catch (e) {}
      window.NK_MESURE?.('tracking-validation-interface', debut);
      try {
        await T.chaine;
        if(T.scope!==compteValidation||T.data?.sem!==sem)return;
        if(ok&&Object.values(T.pend).some(p=>p.j===j&&p.sem===sem))throw {err:'EN_ATTENTE'};
        var envoi = performance.now();
        var rep = await api({ a: 'suivi_validation', type: 'tracking', sem: sem, j: j, valide: ok }, 18000);
        window.NK_MESURE?.('tracking-validation-serveur', envoi);
        if(T.scope!==compteValidation)return;
        if (T.data?.sem === sem) {
          T.data.validations[j] = rep.valide === true; sauve();
          T.confirmation = rep.valide === true ? 'Tracking validé.' : 'Tracking rouvert.';
          if ((rep.valide === true) !== ok) { try { window.dispatchEvent(new CustomEvent('nk-valid', { detail: { id: 'tracking', j: j, valide: rep.valide === true } })); } catch (e) {} }
        }
      } catch (e) {
        if(T.scope!==compteValidation)return;
        if (T.data?.sem === sem) { T.data.validations[j] = avant; sauve(); }
        T.confirmation = 'Validation non enregistrée. Coche la case pour réessayer.';
        toast('La validation n’a pas pu être enregistrée. Réessaie.');
        try { window.dispatchEvent(new CustomEvent('nk-valid', { detail: { id: 'tracking', j: j, valide: avant } })); } catch (e2) {}
        if (e?.err === 'SEMAINE' || e?.err === 'PAUSE') charger(esc, api, true);
      } finally {
        T.version++; T.validation = false;
        window.NK_SYNC_REFRESH?.();
        if (actif()) dessiner(null, esc, api);
      }
    };});
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { const retour=window.NK_CHANGEMENT_JOUR?.(b); T.j = +b.dataset.j; dessiner(v, esc, api); retour?.(); }; });
    v.querySelectorAll('[data-c]').forEach(function (el) {
      var ch=T.data.champs.find(function(c){return c.c===el.dataset.c;});
      if(ch&&el.tagName==='INPUT'&&el.type!=='checkbox')window.NK_DRAFT?.field(el,'tracking',idBrouillonTracking(T.j,ch),{tab:'tracking',j:T.j,c:ch.c});
      if(['AK','AL'].includes(el.dataset.c))el.addEventListener('input',()=>{
        const d=T.data,j=T.j;
        if(!v.contains(el)||!d?.v?.[j])return;
        const row=d.v[j].slice();
        for(const k of ['AK','AL']){
          const input=v.querySelector('[data-c="'+k+'"]'),i=indice(k);
          if(input&&i>=0)row[i]=input.value;
        }
        const vue={...d,v:d.v.slice()};vue.v[j]=row;
        for(const k of ['AI','AJ']){
          const out=v.querySelector('[data-ro="'+k+'"]'),i=indice(k);
          if(out&&i>=0)afficherCalculee(out,d.champs[i],i,vue,j);
        }
      });
      if(COLS_ESTIM.includes(el.dataset.c)){el.addEventListener('input',()=>afficherLocal(v,T.data,T.j,{[el.dataset.c]:el.value}));el.addEventListener('focus',()=>window.NK_SON?.preparer?.());}
      el.onchange = async function () {
        if(COLS_ESTIM.includes(el.dataset.c))window.NK_SON?.preparer?.();
        var val = el.type === 'checkbox' ? el.checked : el.value;
        if (el.dataset.ress) el.style.cssText = teinte(el.dataset.ress, el.value);
        if (el.dataset.c === 'Q') {
          var duree = v.querySelector('[data-ligne="R"]');
          var precedent = brut(T.data, T.j, 'Q');
          var minutesTapis = v.querySelector('#tk-R');
          if (minutesTapis?.value && (!tapisIncline(precedent) || !val)) {
            el.disabled = true;
            duree.hidden = true;
            var efface = await envoyer('R', '', esc, api);
            if (!v.contains(el)) return;
            el.disabled = false;
            if (!efface) {
              el.value = precedent ?? '';
              duree.hidden = !tapisIncline(precedent);
              return;
            }
            minutesTapis.value = '';
          }
          if (duree) duree.hidden = !tapisIncline(val);
        }
        var prioritaire=etatJourTracking(T.data,T.j)?.manquants.some(function(c){return c.c===el.dataset.c;});
        envoyer(el.dataset.c, val, esc, api);
        if(v.contains(el)){
          var ressenti=el.matches('select[data-ress]');
          actualiserParcours(!ressenti && !!prioritaire && rempli(val),el);
          if(ressenti && rempli(val))guiderRessenti(v,el);
        }
      };
    });
  }

  function nombreKc(x) { var n = Number(String(x).replace(',', '.').replace(/[^0-9.\-]/g, '')); return (String(x) !== '' && x != null && isFinite(n)) ? n : null; }
  function litresBus(j) { var d = T.data, t = 0; if (!d || !d.v || !d.v[j]) return 0; d.champs.forEach(function (ch, i) { if (ch.y === 'bool' && /hydrat/i.test(ch.g || '') && d.v[j][i] === true) t += 0.5; }); return t; }
  function eauOk(j) { var c = T.data && T.data.cibles && T.data.cibles.eau; return !!c && litresBus(j) >= c - 1e-9; }
  function feteNk(t,valide) { try { window.dispatchEvent(new CustomEvent('nk-fete', { detail: { type: t, valide: valide } })); } catch (e) {} }
  function indice(c) { var k = -1; T.data.champs.forEach(function (x, i) { if (x.c === c) k = i; }); return k; }

  function appliquerJour(j, r) {
    if (!T.data || !r) return;
    if (r.v) T.data.v[j] = r.v;
    restaurerJour(j);
    if (r.a) T.data.a[j] = r.a;
    if (r.kc) { if (!T.data.kc) T.data.kc = []; T.data.kc[j] = r.kc.map(nombreKc); }
    if (r.pasActivites) {
      if (!T.data.pasActivites) T.data.pasActivites = [];
      T.data.pasActivites[j] = r.pasActivites;
    }
    if (typeof r.poidsActivite === 'boolean') T.data.poidsActivite = r.poidsActivite;
    sauve();
    if (!actif()) return;
    var v = document.querySelector('#vue');
    if (v && T.j!=null) mettreAJourCalcules(v, T.data, T.j);
  }

  function totalPasTracking(d){
    if(!d?.v)return 0;
    return d.v.reduce((total,row,j)=>{var n=Number(brut(d,j,'P'));return total+(Number.isFinite(n)&&n>=0?n:0);},0);
  }
  async function verifierReperePas(p,api,scope){
    if(p.c!=='P'||!scope||!actif()||T.scope!==scope||!Number.isFinite(p.pasAvant))return;
    var sem=numeroSemaine(p.sem), cle=CLE+':pas-valide:'+scope+':'+sem;
    try{
      if(localStorage.getItem(cle))return;
      var d=await api({a:'roadmap'});
      if(T.scope!==scope||T.semaine!==sem||!actif()||localStorage.getItem(cle))return;
      var m=window.NK_REPERE_PAS?.(d,sem);
      if(m?.ciblePas>0&&p.pasAvant<m.ciblePas&&m.pas>=m.ciblePas){
        localStorage.setItem(cle,'1');
        feteNk('pas');
      }
    }catch(_){}
  }

  function envoyer(c, val, esc, api) {
    var d = T.data, j = T.j, i = indice(c);
    if (!d || i < 0 || numeroSemaine(d.sem) !== T.semaine) return;
    if (c === 'Q' && val !== '' && !tapisIncline(val)) return;
    if (c === 'R' && val !== '' && !tapisIncline(document.getElementById('tk-Q')?.value ?? brut(d,j,'Q'))) return;
    var cle = j + '|' + c;
    var precedent=T.pend[cle], valeurBrute = val;
    var ch = d.champs[i];
    if (ch.y === 'time' && typeof val === 'string' && val !== '') valeurBrute = minutes(val) / 1440;
    if(precedent&&precedent.sem===d.sem&&!precedent.echec&&!precedent.bloque&&precedent.val===val)return T.chaine;
    var eauAv = ch.y === 'bool' && /hydrat/i.test(ch.g || '') ? eauOk(j) : true;
    var avantLocal=estimation(d,j);
    var pasAvant=c==='P'?totalPasTracking(d):null, avant=d.v[j][i]??'';
    var bases=precedent?(precedent.bases||[]).slice():[avant];
    if(precedent?.started&&!precedent.bloque)bases.push(precedent.brute);
    d.v[j][i] = (ch.y === 'num' && val !== '' && !isNaN(parseFloat(val))) ? parseFloat(val) : (ch.y === 'list' && ch.n && val !== '' ? parseFloat(val) : valeurBrute);
    var p = { libelle:ch.t, j: j, c: c, sem: d.sem, val: val, brute: d.v[j][i], pasAvant:pasAvant, bases:bases, type:ch.y, bloque:!!precedent?.bloque, echec:!!precedent?.bloque };
    if(activiteModifiee(c)&&String(avant??'')!==String(p.brute??'')){
      p.flammeAvant=instantaneFlamme(avantLocal);p.flammeOrdre=Date.now();p.flammeTraitee=false;
    }
    T.apercuDate=Date.now(); T.version++; T.pend[cle] = p; T.confirmation = '';
    if(!garderSaisies()){p.echec=true;etatTracking();return;} var vue=document.querySelector('#vue');if(actif()&&vue){mettreAJourCalcules(vue,d,j);
      if(c==='I')T.flammeAttente?.delete(j);
      if(p.flammeAvant&&!p.bloque){(T.flammeAttente??=new Map()).set(j,p);revoirFlamme(j);}
    } window.NK_DRAFT?.remove('tracking',idBrouillonTracking(j,ch));sauve(); etatTracking();
    if (!eauAv && eauOk(j)) setTimeout(function () { feteNk('eau'); }, 1100);
    // La file est déjà durable. Coalescer uniquement les corrections d'une même case.
    if((ch.y==='bool'&&/hydrat/i.test(ch.g||''))||['AM','AN','AO','AP','AQ','AR','AS'].includes(c)){
      const maintenant=Date.now();
      if(!(T.finRafale>maintenant))T.finRafale=maintenant+160;
      p.depart=T.finRafale;
    }
    return envoyerSaisie(p, esc, api);
  }

  /* Jour renvoyé par le serveur après une écriture, reporté sur la lecture : évite une troisième demande. */
  function fusionEcriture(lu,j,rep){
    var r=rep&&rep.jour;if(!r||!Array.isArray(r.v)||r.v.length!==lu.champs.length)return null;
    var d=JSON.parse(JSON.stringify(lu));d.v[j]=r.v;
    if(r.a&&d.a)d.a[j]=r.a;
    if(r.kc){if(!d.kc)d.kc=[];d.kc[j]=r.kc.map(nombreKc);}
    if(r.pasActivites){if(!d.pasActivites)d.pasActivites=[];d.pasActivites[j]=r.pasActivites;}
    if(typeof r.poidsActivite==='boolean')d.poidsActivite=r.poidsActivite;
    return d;
  }

  function envoyerSaisie(p, esc, api) {
    var cle = p.j + '|' + p.c;
    if (p.envoi||p.bloque) return T.chaine;
    p.envoi = true;
    var scope=T.scope;
    T.chaine = T.chaine.then(async function () {
      const delai=Math.min(160,(p.depart||0)-Date.now());
      if(delai>0&&T.pend[cle]===p&&!T.validation)await new Promise(r=>setTimeout(r,delai));
      if (T.scope!==scope || T.pend[cle] !== p || T.data?.sem !== p.sem) return false;
      p.echec = false; etatTracking();
      try {
        if (navigator.onLine === false) throw { err: 'RESEAU' };
        p.started=true;if(!garderSaisies())throw {err:'STOCKAGE'};
        var d=await window.NK_SYNC.locked(scope,async function(){
          /* Serveur à saisie directe : un seul appel, qui vérifie et écrit. Au moindre doute, relecture comme avant. */
          if(T.scope!==scope||T.pend[cle]!==p||T.data?.sem!==p.sem)throw {err:'OBSOLETE'};
          var base=T.native;
          if(base&&base.direct===1&&base.sem===p.sem&&p.bases&&p.bases.length){
            try{
              var vu=fusionEcriture(base,p.j,await api({a:'tracking_ecrire',direct:true,sem:p.sem,j:p.j,c:p.c,v:p.val,brute:p.brute,bases:p.bases},18000));
              if(vu&&window.NK_SYNC.tracking(vu,p).state==='done'){T.lecture=null;return vu;}
            }catch(e){if(e?.err!=='CONFLIT')throw e;}
            T.lecture=null;
          }
          /* Une rafale de saisies partage la même lecture : la réponse de l'écriture précédente sert de vérification. */
          var frais=T.lecture&&T.lecture.scope===scope&&Date.now()-T.lecture.t<8000&&T.lecture.d.sem===p.sem?T.lecture.d:null;
          T.lecture=null;
          var remote=frais||await api({a:'tracking'},18000),check=window.NK_SYNC.tracking(remote,p);
          if(frais&&check.state!=='write'){remote=await api({a:'tracking'},18000);check=window.NK_SYNC.tracking(remote,p);}
          if(check.state==='closed')throw {err:'SEMAINE'};
          if(check.state==='conflict')throw {err:'CONFLIT',remote:check.remote,local:check.local};
          if(check.state==='write'){
            var rep=await api({a:'tracking_ecrire',sem:p.sem,j:p.j,c:p.c,v:p.val},18000);
            var apres=fusionEcriture(remote,p.j,rep);
            if(!apres||window.NK_SYNC.tracking(apres,p).state!=='done'){
              apres=await api({a:'tracking'},18000);
              if(window.NK_SYNC.tracking(apres,p).state!=='done')throw {err:'CONFLIT'};
            }
            remote=apres;
          }
          T.lecture={scope:scope,d:remote,t:Date.now()};
          return remote;
        });
        if (T.scope!==scope || T.data?.sem !== p.sem) return false;
        T.version++;
        if(T.pend[cle]===p){delete T.pend[cle];if(!garderSaisies()){T.pend[cle]=p;throw {err:'STOCKAGE'};}}
        T.native=JSON.parse(JSON.stringify(d));
        appliquerJour(p.j,{v:d.v[p.j],a:d.a?.[p.j],kc:d.kc?.[p.j],pasActivites:d.pasActivites?.[p.j],poidsActivite:d.poidsActivite});
        if(p.flammeAvant&&!p.flammeTraitee&&!Object.values(T.pend).some(x=>x.j===p.j&&activiteModifiee(x.c))){
          if(!T.flammeAttente?.has(p.j))(T.flammeAttente??=new Map()).set(p.j,p);
          revoirFlamme(p.j);
        }
        if(p.c==='I'){chargerStrategie(api);}
        if(p.c==='P' && T.pend[cle]===undefined) verifierReperePas(p,api,scope);
        // Les deux horaires sont confirmés par la réponse d’écriture. Pas de relecture différée.
        return true;
      } catch (er) {
        if (T.scope===scope && T.pend[cle] === p && T.data?.sem === p.sem) {
          var code = er?.err;
          p.echec=true;
          if(code==='CONFLIT'&&window.NK_SYNC.archive(localStorage,cleSaisies()+':conflits',[p])){
            // La valeur du suivi fait foi : la saisie est mise de côté sur le téléphone, puis on relit.
            toast('Saisie conservée sur ce téléphone. Touche le statut en haut pour la retrouver.');
            delete T.pend[cle];T.flammeAttente?.delete(p.j);
            setTimeout(function(){if(T.scope===scope&&actif())charger(esc,api,true);},300);
          } else if(ERREURS[code]||code==='ACCES'){
            p.bloque=true;T.flammeAttente?.delete(p.j);p.conflit={remote:er.remote,local:er.local,code:code};
            toast(ERREURS[code]||'Conflit : saisie locale conservée.');
          } else if(navigator.onLine!==false&&(p.essais=(p.essais||0)+1)<=3){
            setTimeout(function(){if(T.scope===scope&&T.pend[cle]===p)envoyerSaisie(p,esc,api);},3000*p.essais);
          }
          garderSaisies();
          if(actif()&&T.j===p.j)afficherStrategie(document.querySelector('#vue'),T.data,p.j);
        }
        return false;
      } finally {
        p.envoi = false;
        etatTracking();
      }
    });
    return T.chaine;
  }

  function reessayer(esc, api) {
    if (navigator.onLine === false) return;
    Object.values(T.pend).forEach(function (p) { envoyerSaisie(p, esc, api); });
  }

  function charger(esc, api, force, lireSuivi) {
    if (T.charge || T.validation) return;
    var version=T.version, scope=T.scope;
    T.charge = true;
    (lireSuivi && !force ? lireSuivi('tracking') : api({ a: 'tracking' })).then(function (j) {
      if(version!==T.version||scope!==T.scope)return;
      T.charge = false;
      if(T.validation)return;
      if(!j.pause&&T.semaine&&j.sem&&numeroSemaine(j.sem)!==T.semaine){
        T.native=null;T.data=null;
        if(actif())document.querySelector('#vue').textContent='La semaine a changé. Reviens à l’accueil pour ouvrir ton nouveau suivi.';
        return;
      }
      T.vu = Date.now();
      var ae = document.activeElement, saisie = ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue');
      var avant = JSON.stringify(T.data);
      if (!force && Object.keys(T.pend).length && T.data?.sem === j.sem) return;
      T.native=JSON.parse(JSON.stringify(j));
      T.data = j;
      if (T.semaine === numeroSemaine(j.sem)) {
        j.jours.forEach(function (_, index) { restaurerJour(index); });
        reessayer(esc, api);
      }
      sauve();
      if (JSON.stringify(j) !== avant && (!saisie || force && !T.guideOuverture && !document.activeElement?.matches('[data-c]'))) dessiner(null, esc, api);
    }).catch(function () { if(version!==T.version||scope!==T.scope)return; T.charge = false; if (!T.data) dessiner(null, esc, api); });
  }

  setInterval(function () {
    if (!actif() || document.hidden || T.charge || Object.keys(T.pend).length || Date.now() - T.vu < 80000) return;
    var ae = document.activeElement;
    if (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue')) return;
    if (T.esc && T.api) charger(T.esc, T.api, false);
  }, 30000);

  window.NK_GUIDER_TRACKING=function(){T.guideOuverture=true;};
  window.etatJourTracking = etatJourTracking;
  function initialiser(api, esc, scope, semaine, lireSuivi) {
    window.__nkApi = api; T.esc = esc; T.api = api;
    semaine = numeroSemaine(semaine);
    if (T.scope !== scope || T.semaine !== semaine) {
      if (T.scope !== scope) {
        try { T.data = JSON.parse(localStorage.getItem(CLE + ':' + scope) || 'null'); } catch (e) { T.data = null; }
      }
      T.version++; T.charge=false; T.j=null; T.scope = scope; T.semaine = semaine; T.confirmation = '';T.repere=null;T.repereCharge=null;T.apercuDate=0;T.finRafale=0;T.flammeAttente=new Map();T.native=null;
      if (T.data && numeroSemaine(T.data.sem) !== semaine) T.data = null;
      var cle = cleSaisies();
      try { T.pend = cle ? JSON.parse(localStorage.getItem(cle) || '{}') : {}; } catch (e) { T.pend = {}; }
      if (!T.pend || typeof T.pend !== 'object' || Array.isArray(T.pend)) T.pend = {};
      // Anciens conflits (jour coché qui bloquait) : un nouvel essai, qui n'écrase rien.
      Object.values(T.pend).forEach(function(p){if(p?.bloque&&p.conflit?.code==='CONFLIT'){p.bloque=false;p.echec=false;delete p.conflit;}});
      Object.values(T.pend).forEach(function (p) { p.envoi = false; p.echec = true; });
    }
  }
  window.NK_TRACKING_PENDING=function(){return Object.keys(T.pend).length+(T.validation?1:0);};
  // Aperçu temporaire uniquement. Les données serveur restent la référence.
  window.NK_TRACKING_ACTUALISE=function(scope,sem){
    if(scope===T.scope&&sem===T.semaine&&!window.NK_TRACKING_PENDING())T.apercuDate=0;
  };
  window.NK_TRACKING_APERCU=function(scope,sem){
    const d=T.data;
    if(!window.NK_TRACKING_PENDING()&&(!T.apercuDate||Date.now()-T.apercuDate>90000))return null;
    if(!scope||T.scope!==scope||T.semaine!==sem||numeroSemaine(d?.sem)!==sem||!d?.ok||!Array.isArray(d.validations)||!Array.isArray(d.v)||!window.NK_ACCESS_READY?.()||!window.NK_INDICATEURS_V3)return null;
    if(Object.values(T.pend).some(p=>p.bloque||p.echec))return null;
    const cols=d.champs.map(x=>x.c);
    const v=d.v.map(row=>{
      if(!Array.isArray(row))return row;
      const r=row.slice();
      if(cols.includes('AK')&&cols.includes('AL'))for(const k of ['AI','AJ'])if(cols.includes(k))r[cols.indexOf(k)]='';
      return r;
    });
    const calc=window.NK_INDICATEURS_V3.calculer({...d,v},sem);
    if(!calc.contratValide)return null;
    const resultat={};
    if(['AK','AL'].every(k=>cols.includes(k)))resultat.sommeil=calc.indicateurs.sommeil;
    if(['AM','AR','AS'].every(k=>cols.includes(k)))resultat.recuperation=calc.indicateurs.recuperation;
    const jours=d.validations.map((ok,j)=>ok===true?j:-1).filter(j=>j>=0);
    const totaux=jours.map(j=>estimation(d,j)?.total);
    if(totaux.length&&totaux.every(v=>Number.isFinite(v)&&v>=0)){
      const brut=totaux.reduce((a,b)=>a+b,0)/totaux.length;
      resultat.activite={valeur:Math.round(brut),brut,jours:jours.length,unite:'kcal/j',etat:jours.length===7?'complet':'partiel'};
    }
    return resultat;
  };
  window.NK_TRACKING_REPRENDRE=function(api,esc,scope,semaine){
    var cle=CLE+':envois:'+scope+':'+numeroSemaine(semaine);
    try{if(!localStorage.getItem(cle))return;}catch(_){return;}
    initialiser(api,esc,scope,semaine);
    if (T.data) reessayer(esc,api);
  };
  window.rendreTracking = function(v,api,esc,entree,scope,semaine,lireSuivi){
    initialiser(api,esc,scope,semaine,lireSuivi);
    if (entree?.donnees && numeroSemaine(entree.donnees.sem)===T.semaine && (!Object.keys(T.pend).length || numeroSemaine(T.data?.sem) !== semaine)) T.data = entree.donnees;
    if (numeroSemaine(T.data?.sem) === semaine) T.data.jours.forEach(function (_, index) { restaurerJour(index); });
    reessayer(esc, api);
    if (Number.isInteger(entree?.j)) T.j = entree.j;
    else if (T.data && T.data.jours) T.j = aujourdhui(T.data.jours); else T.j = null;
    charger(esc, api, false, lireSuivi);
    chargerStrategie(api);
    dessiner(v, esc, api);
    if(entree?.reprise?.where?.c){var c=entree.reprise.where.c;requestAnimationFrame(function(){if(actif())document.getElementById('tk-'+c)?.scrollIntoView({block:'center'});});}
    else if(entree?.y)requestAnimationFrame(function(){if(actif())scrollTo(0,entree.y);});
  };
})();


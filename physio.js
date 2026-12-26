/* Onglet « Physio » : reflète la feuille PHYSIO 7J du client (colonnes visibles uniquement, semaine en cours).
   Suivi purement déclaratif. Actions API : physio (lecture), physio_ecrire (saisie d'une case), physio_doc (fiches de référence, lecture seule). */
(function () {
  'use strict';
  try { var __gd = document.createElement('style'); __gd.textContent = '.ph-g.card::before,.pr-w.card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--ph-accent,#91add0),color-mix(in srgb,var(--ph-accent,#91add0) 15%,transparent))}.ph-sante::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,#91add0,color-mix(in srgb,#91add0 15%,transparent))}.pr-gb::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}'; document.head.appendChild(__gd); } catch (e) {}
  function boutonGuide(cle){
    if(!window.NK_GUIDE_CHIMIE)return '';
    return '<button type="button" class="gc-launch" data-nk-guide="'+cle+'"><span>▶ Tutoriel Chimie</span><small>'+window.NK_GUIDE_CHIMIE.duree+'</small></button>';
  }
  var CLE = 'nk_phy', CLE_ZOOM = 'nk_phy_zoom';
  var P = { data: null, j: null, pend: {}, chaine: Promise.resolve(), charge: false, vu: 0, docs: null, docCat: '', docMol: '', docTexte: '', docEtat: '' };
  var scope = '';
  function lireCompte(cle, def) { try { return scope ? JSON.parse(localStorage.getItem(cle + ':' + scope) || 'null') || def : def; } catch (_) { return def; } }
  function ecrireCompte(cle, v) { if (scope) try { localStorage.setItem(cle + ':' + scope, JSON.stringify(v)); } catch (_) {} }
  var zoom = 14;
  try { zoom = Math.min(26, Math.max(12, parseInt(localStorage.getItem(CLE_ZOOM), 10) || 14)); } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    '.ph-g.card,.pr-w.card{border-left:0;position:relative;padding:12px 18px 8px 20px}' +
    '.ph-note,.ph-sante{margin-left:4px;margin-right:4px}' +
    '.ph-g summary{font-size:15px;text-transform:none;color:var(--ph-accent,#91add0)}' +
    '.ph-l{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:center;min-height:52px;padding:6px 0;border-bottom:1px solid var(--line)}' +
    '.ph-l:last-child{border-bottom:0}' +
    '.ph-l label,.ph-l .ph-n{font-size:14px;line-height:1.3;color:var(--txt)}' +
    '.ph-l .ph-u{color:var(--mut);font-size:12px;margin-left:4px}' +
    '.ph-l.ro .ph-n{color:var(--mut)}.ph-l.ro .ph-val{text-align:right;font-weight:700;color:var(--acc2)}' +
    '.ph-l.ko .ph-n::after{content:" ⚠";color:#D1E2FC}' +
    '.ph-l input[type=text],.ph-l input[type=number],.ph-l input[type=time]{padding:8px 10px;min-height:46px;font-size:16px}' +
    '.ph-l select{width:100%;min-height:46px;padding:8px 10px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font);color-scheme:dark}' +
    '.ph-l input[type=checkbox]{width:30px;height:30px;min-height:0;padding:0;justify-self:end;accent-color:#1B5EAC}' +
    '.ph-aide,.ph-note{color:var(--mut);font-size:13px;line-height:1.45;margin:6px 0 0}' +
    '.ph-paire{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;grid-column:1/-1}' +
    '.ph-paire label{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;cursor:pointer}' +
    '.ph-l .ph-aide{grid-column:1/-1;margin:0 0 4px}' +
    '.ph-doc select{width:100%;min-height:46px;margin:6px 0;padding:8px 10px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font);color-scheme:dark}' +
    '.ph-picks{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0}.ph-picks button{min-height:44px;padding:5px 9px;font-size:12px}.ph-picks button[aria-pressed=true]{border-color:#91add0;background:#304969;color:#fff}.ph-molecules{max-height:144px;overflow:auto}.ph-zoom{display:flex;gap:8px;align-items:center;margin:8px 0}.ph-zoom button{min-width:52px;min-height:44px}' +
    '.ph-texte{white-space:pre-wrap;line-height:1.35;max-height:70vh;overflow:auto;background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:8px;-webkit-overflow-scrolling:touch}' +
    '.ph-sante{margin:12px 0;padding:8px 10px;border-left:0;position:relative;background:var(--card2);border-radius:0 8px 8px 0;color:var(--mut);font-size:13px;line-height:1.45}';
  document.head.appendChild(st);

  var COULEURS = ['#9bbce5', '#77d4ce', '#cfb1ef', '#a5b6fb', '#e9c687', '#9dceb3', '#e9a7b6', '#d1e2fc'];
  var PAL = ['#6BB38F', '#A3C07E', '#D9C885', '#DDB07F', '#D18782'];
  function teinte(val) { var n = parseInt(val, 10); if (!(n >= 1 && n <= 5)) return ''; var col = PAL[n - 1]; return 'background:' + col + '33;border-color:' + col + '99'; }
  function maj(s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function sauve() { ecrireCompte(CLE, P.data); }
  function toast(t) { var el = document.querySelector('#toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'physio'; }
  function aujourdhui(jours) {
    var n = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
  }
  function hhmm(frac) {
    if (typeof frac !== 'number') return '';
    var m = Math.round(frac * 1440) % 1440;
    return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
  }
  function minutes(s) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '').trim()); return m ? (+m[1]) * 60 + (+m[2]) : -1; }
  function titre(c) {
    var t = String(c.t || '');
    if (/^sys\b/i.test(t)) return 'Systolique';
    if (/^dia\b/i.test(t)) return 'Diastolique';
    if (/^fc\b/i.test(t)) return 'Fréquence cardiaque';
    return t.replace(/\s*\(?\bmmHg\b\)?\s*$/i, '').trim();
  }

  var ERREURS = {
    SEMAINE: 'La semaine a changé : recharge de l’écran.',
    PAUSE: 'Semaine clôturée : saisie impossible.',
    PROTEGE: 'Cette case est calculée automatiquement.',
    MASQUE: 'Ton coach a retiré ce suivi : l’écran est mis à jour.',
    VALEUR: 'Valeur refusée. Vérifie ce que tu as saisi.'
  };

  function aideChamp(c, i, d) {
    var o = d.obj && d.obj[i], m = d.tot && d.tot[i], bits = [];
    if (o && o !== '—') bits.push('Objectif : ' + o);
    if (m && m !== '—' && (c.y === 'num' || c.y === 'list' || c.y === 'time')) bits.push('Moyenne de la semaine : ' + m);
    return bits.join(' · ');
  }

  function champsPeptides(champs) {
    var secondaires = new Map(), paires = new Map();
    champs.forEach(function (c, i) {
      var m = c.y === 'bool' && /peptides?/i.test(c.g || '') && /^(.*?)\s*·\s*Prise 2$/i.exec(titre(c));
      if (m) secondaires.set(m[1], { x: c, k: i });
    });
    champs.forEach(function (c) {
      if (c.y !== 'bool' || c.s) return;
      var suite = secondaires.get(titre(c));
      if (suite) paires.set(c.c, suite);
    });
    return paires;
  }

  function groupeHormonal(c) {
    return /hormone de croissance|insuline/i.test(c.g || '');
  }

  function groupeMolecules(c) {
    return groupeHormonal(c) || /peptides?|injection|st[ée]ro[ïi]des?/i.test(c.g || '');
  }

  function groupeTraitements(c) {
    return /^traitements?\s+d[ée]clar[ée]s?$/i.test(String(c.g || '').trim());
  }

  function champVisible(c, j, d) {
    if (c.y === 'bool' && groupeTraitements(c)) {
      var traitement = titre(c);
      return !!traitement && !/^(?:m[ée]dicament\s*\d*|[—–-]+)$/i.test(traitement);
    }
    if (c.y === 'time' && groupeHormonal(c)) {
      var horaires = d.champs.filter(function (x) { return x.g === c.g && x.y === 'time'; });
      var prises = d.champs.filter(function (x) {
        return x.g === c.g && x.y === 'bool' && champVisible(x, j, d);
      });
      return horaires.indexOf(c) < prises.length;
    }
    if (c.y !== 'bool' || !groupeMolecules(c)) return !c.s;
    var nom = titre(c);
    if (!nom || /^(?:(?:st[ée]ro[ïi]de|peptide|prise)\s*\d*|[—–-]+)$/i.test(nom)) return false;
    if (c.s) {
      var parent = d.champs.find(function (x) { return x.c === c.s; });
      var titreParent = parent ? titre(parent).toLowerCase() : '';
      var titreEnfant = nom.toLowerCase();
      if (!titreParent || titreEnfant === titreParent || (!groupeHormonal(c) && titreEnfant.indexOf(titreParent + ' · prise ') === 0)) return false;
    }
    var jour = String(d.jours[j].nom || '').trim().toLowerCase();
    if (/peptides?/i.test(c.g || '')) {
      var choix = / · Jour : (dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi)$/i.exec(nom);
      if (choix) return jour === choix[1].toLowerCase();
      if (/ · Jour à choisir$/i.test(nom) ||
          /(^|[^0-9])(?:1\s*(?:[x×]|fois(?:\s+(?:par|dans\s+la))?)|une\s+fois(?:\s+(?:par|dans\s+la))?)\s*(?:\/\s*)?sem(?:aine)?\b/i.test(nom)) return false;
    }
    if (!(groupeHormonal(c) || /peptides?/i.test(c.g || '')) || !/(^|[^0-9])2\s*(?:[x×]|fois(?:\s+par)?)\s*(?:\/\s*)?sem(?:aine)?\b/i.test(nom)) return true;
    return /^(dim|mer)/.test(jour);
  }

  function champ(c, i, j, d, esc, paire) {
    var raw = d.v[j][i], id = 'ph-' + c.c, nom = titre(c).replace(/ · Jour : (dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi)$/i, '');
    var u = c.u ? '<span class="ph-u">' + esc(c.u) + '</span>' : '';
    if (c.l) return '<div class="ph-l ro"><div class="ph-n">' + esc(nom) + '</div><div class="ph-val">' + esc(d.a[j][i] || '—') + '</div></div>';
    if (/ · site$/i.test(c.t) && raw != null && String(raw).trim() !== '') return '<div class="ph-l ro"><div class="ph-n">' + esc(nom.replace(/ · site$/i, '')) + ' · site du jour</div><div class="ph-val">' + esc(raw) + '</div></div>';
    var ko = P.pend[JSON.stringify([d.sem,j,c.c])] != null ? ' ko' : '';
    var attr = ' id="' + id + '" data-c="' + c.c + '"';
    var h = '<div class="ph-l' + ko + '" data-ligne="' + c.c + '"><label class="ph-n" for="' + id + '">' + esc(nom) + u + '</label>';
    if (c.y === 'bool' && paire) {
      h = '<div class="ph-l' + ko + '" data-ligne="' + c.c + '"><span class="ph-n">' + esc(nom) + u + '</span>';
      h += '<div class="ph-paire">' + [{ x: c, k: i }, paire].map(function (o, n) {
        var nomPrise = 'Prise ' + (n + 1);
        return '<label data-ligne="' + o.x.c + '"><input type="checkbox" data-c="' + o.x.c + '" aria-label="' +
          esc(nom + ' · ' + nomPrise) + '"' + (d.v[j][o.k] === true ? ' checked' : '') + '>' + nomPrise + '</label>';
      }).join('') + '</div>';
    } else if (c.y === 'bool') {
      var suite = groupeMolecules(c) || groupeTraitements(c) ? [] : d.champs.map(function (x, k) {
        return { x: x, k: k };
      }).filter(function (o) { return o.x.s === c.c; });
      h += '<input type="checkbox"' + attr + (raw === true ? ' checked' : '') + '>';
      if (suite.length) h += '<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px">' + suite.map(function (o) {
        return '<input type="checkbox" style="width:30px;height:30px" aria-label="' + esc(nom) + '" data-c="' + o.x.c + '"' + (d.v[j][o.k] === true ? ' checked' : '') + '>';
      }).join('') + '</div>';
    } else if (c.y === 'list' || (c.y === 'time' && c.o && c.o.length)) {
      var cur = c.y === 'time' ? minutes(hhmm(raw)) : String(raw == null ? '' : raw);
      var ress = (c.n && /ressenti/i.test(c.g || '')) ? ' data-ress="1" style="' + teinte(cur) + '"' : '';
      h += '<select' + attr + ress + '><option value="">—</option>' + (c.o || []).map(function (o) {
        var sel = c.y === 'time' ? minutes(o) === cur : o === cur;
        return '<option value="' + esc(o) + '"' + (sel ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + (c.y === 'list' && cur && (c.o || []).indexOf(cur) < 0 ? '<option value="' + esc(cur) + '" selected disabled>' + esc(cur) + '</option>' : '') + '</select>';
    } else if (c.y === 'time') {
      h += '<input type="time"' + attr + ' value="' + hhmm(raw) + '">';
    } else if (c.y === 'num') {
      h += '<input type="number" inputmode="decimal" step="any" min="0"' + attr + ' value="' + (typeof raw === 'number' ? raw : '') + '">';
    } else {
      h += '<input type="text"' + attr + ' maxlength="500" value="' + esc(raw == null ? '' : raw) + '">';
    }
    var a = aideChamp(c, i, d);
    if (a) h += '<p class="ph-aide" data-aide="' + c.c + '">' + esc(a) + '</p>';
    return h + '</div>';
  }

  function progress(){
    if(!actif())return;
    const out=document.querySelector('#ph-count');
    if(!out)return;
    let n=0,total=0;
    document.querySelectorAll('.ph-g').forEach(g=>{
      let shown=false;
      g.querySelectorAll('.ph-l').forEach(row=>{
        const el=row.querySelector('[data-c]:not([type=checkbox])');
        const done=el&&el.value.trim()!=='';
        if(el){total++;if(done)n++;}
        row.hidden=P.filter&&(!el||done);
        if(!row.hidden)shown=true;
      });
      g.hidden=!shown;
    });
    out.textContent=n+' / '+total+' mesures renseignées';
  }
  function dayNumber(date){
    if(/^\d{4}-\d{2}-\d{2}$/.test(date))return Date.parse(date)/86400000;
    const m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(String(date));
    if(!m)return NaN;
    const y=m[3]?+m[3]+(m[3].length===2?2000:0):new Date().getFullYear();
    const day=Date.UTC(y,m[2]-1,+m[1])/86400000;
    return !m[3]&&day>Date.now()/86400000+180?Date.UTC(y-1,m[2]-1,+m[1])/86400000:day;
  }
  function metric(c){return JSON.stringify([c.c,c.t,c.u]);}
  function historyUI(v,d){
    const box=v.querySelector('#ph-chart'),sel=v.querySelector('#ph-metric');
    const end=dayNumber(d.jours[P.j].date);
    if(!Number.isFinite(end)||!d.champs.some(c=>c.y==='num'&&!c.l)){box.hidden=true;return;}
    const table=lireCompte('nk_phy_days',{});
    d.jours.forEach((day,j)=>{
      const key=dayNumber(day.date);
      if(!Number.isFinite(key))return;
      table[key]={};
      d.champs.forEach((c,i)=>{
        if(c.y!=='num'||c.l||!champVisible(c,j,d))return;
        if(!Array.from(sel.options).some(o=>o.value===metric(c)))sel.add(new Option([titre(c),c.u].filter(Boolean).join(' · '),metric(c)));
        const val=d.v[j][i];
        table[key][metric(c)]=Number.isFinite(val)?val:null;
      });
    });
    Object.keys(table).sort((a,b)=>b-a).slice(60).forEach(k=>delete table[k]);
    ecrireCompte('nk_phy_days',table);
    if(!sel.options.length){box.hidden=true;return;}
    if(P.metric&&Array.from(sel.options).some(o=>o.value===P.metric))sel.value=P.metric;
    const span=v.querySelector('#ph-span');
    span.value=P.span||7;
    const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
    const date=k=>new Date(k*86400000).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',timeZone:'UTC'});
    function draw(){
      P.metric=sel.value; P.span=+span.value;
      const days=Array.from({length:P.span},(_,i)=>end-P.span+1+i);
      const get=k=>table[k]?.[P.metric];
      const values=days.map(get).filter(Number.isFinite);
      const lo=Math.min(...values),hi=Math.max(...values);
      let svg='',prev='',missing=0,unknown=0;
      const rows=days.map((k,i)=>{
        const n=get(k),x=6+288*i/(days.length-1);
        if(Number.isFinite(n)){
          const y=hi===lo?45:81-72*(n-lo)/(hi-lo);
          if(prev)svg+='<polyline points="'+prev+' '+x+','+y+'" stroke="#8ddfd4" stroke-width="2"/>';
          prev=x+','+y;svg+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#8ddfd4"/>';
        }else{
          prev='';if(n===null)missing++;else unknown++;
          svg+='<text x="'+x+'" y="87" fill="#c6ced9" text-anchor="middle" font-size="10">'+(n===null?'–':'?')+'</text>';
        }
        return date(k)+' · '+(n===null?'Manquante':n===undefined?'Indisponible':fmt(n));
      });
      function avg(offset){
        const a=Array.from({length:7},(_,i)=>get(end-offset-i)).filter(Number.isFinite);
        return a.length?fmt(a.reduce((s,n)=>s+n,0)/a.length)+' ('+a.length+'/7)':'—';
      }
      v.querySelector('#ph-plot').innerHTML='<svg viewBox="0 0 300 94" width="100%" aria-hidden="true">'+svg+'</svg>'+
        date(days[0])+' → '+date(end)+(values.length?' · min '+fmt(lo)+' · max '+fmt(hi):'')+
        '<p>– Manquantes '+missing+' · ? Indisponibles '+unknown+'</p>Moyenne des 7 derniers jours · '+avg(0)+'<br>7 jours précédents · '+avg(7)+
        '<details><summary>Détail par jour</summary>'+rows.reverse().join('<br>')+'</details>';
    }
    span.onchange=sel.onchange=draw;draw();
  }
  function controls(v,d){
    v.querySelectorAll('.ph-g').forEach(g=>{
      g.ontoggle=()=>{
        if(!g.isConnected)return;
        const closed=lireCompte('nk_phy_closed',{});
        closed[g.dataset.group]=!g.open;ecrireCompte('nk_phy_closed',closed);
      };
    });
    const button=v.querySelector('#ph-filter');
    function update(){
      button.textContent=P.filter?'Tout afficher':'À compléter';
      button.setAttribute('aria-pressed',String(P.filter));progress();
    }
    button.onclick=()=>{P.filter=!P.filter;update();};update();historyUI(v,d);
  }
  function dessiner(v, esc, api) {
    var d = P.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actif()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (P.charge ? 'Chargement…' : 'Physio indisponible pour le moment.') + '</div>'; return; }
    if (d.absent) { v.innerHTML = '<div class="vide">Ce suivi n’est pas activé pour toi.</div>'; return; }
    if (d.pause || !d.sem) { v.innerHTML = '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>'; return; }
    if (P.j == null || P.j >= d.jours.length) P.j = aujourdhui(d.jours);
    var j = P.j;
    var h = boutonGuide('physio') + '<div class="tk-tete"><div><h1>Physio</h1><h2>📅 Semaine ' + esc(d.sem.replace(/^S/, '')) + '</h2></div></div>';
    h+='<div id="ph-archive" role="status" style="white-space:pre-line;overflow-wrap:anywhere;color:#f1c990"></div>';
    h+='<div id="ph-pend" hidden>Synchronisation · <button class="s" id="ph-retry">Réessayer</button></div>';
    h += window.nkJoursSuivi(d, j, esc);
    const date=esc([maj(d.jours[j].nom),d.jours[j].date].filter(Boolean).join(' '));
    h+='<strong data-tk-date="'+date+'">'+date+'</strong>';
    var groupes = [], index = {}, paires = champsPeptides(d.champs);
    var secondaires = new Set(Array.from(paires.values(), function (paire) { return paire.x.c; }));
    d.champs.forEach(function (c, i) {
      if (secondaires.has(c.c) || !champVisible(c, j, d)) return;
      var g = c.hygiene === 'matin' ? 'Hygiène · Matin' : c.hygiene === 'soir' ? 'Hygiène · Soir' : c.g || 'Autres';
      if (index[g] == null) { index[g] = groupes.length; groupes.push({ g: g, items: [] }); }
      groupes[index[g]].items.push({ c: c, i: i });
    });
    groupes.sort(function (a, b) {
      function ordre(g) { return g === 'Hygiène · Matin' ? -1 : g === 'Hygiène · Soir' ? 1 : 0; }
      return ordre(a.g) - ordre(b.g);
    });
    h+='<style>.ph-g[hidden],.ph-g .ph-l[hidden]{display:none!important}#ph-chart select,#ph-search{width:100%;margin:5px 0;padding:8px;min-height:44px;background:var(--card2);color:var(--txt);border:1px solid var(--line);border-radius:12px;font-size:16px}</style><div style="display:flex;align-items:center;justify-content:space-between;margin:10px 0;gap:6px"><span class="lib" id="ph-count"></span><button class="s" id="ph-filter"></button></div>';
    h+='<details class="card" id="ph-chart"><summary>Historique des mesures</summary><p class="lib">Sur cet appareil · jusqu’au jour sélectionné</p><select aria-label="Mesure" id="ph-metric"></select><select id="ph-span" aria-label="Période"><option value="7">7 jours</option><option value="14">14 jours</option><option value="30">30 jours</option></select><div id="ph-plot"></div></details>';
    const closed=lireCompte('nk_phy_closed',{});
    groupes.forEach(function (G, n) {
      h += '<details class="card ph-g" style="--ph-accent:' + COULEURS[n % COULEURS.length] + '" data-group="'+esc(G.g)+'"'+(closed[G.g]?'':' open')+'><summary>' + esc(maj(G.g)) + '</summary>' +
        G.items.map(function (x) { return champ(x.c, x.i, j, d, esc, paires.get(x.c.c)); }).join('') + '</details>';
    });
    if (!groupes.length) h += '<div class="vide">Aucun suivi actif pour le moment. Ton coach les ajoutera ici.</div>';
    if (Array.isArray(d.validations)) h += '<div class="card"><label style="display:flex;gap:12px;align-items:center;min-height:44px;font-weight:600;cursor:pointer"><input id="ph-validation" type="checkbox" style="width:24px;height:24px;flex:none"' + (d.validations[j] ? ' checked' : '') + (P.validation ? ' disabled' : '') + '> J’ai fini ma physio</label></div>';
    h += '<p class="ph-note">Ce suivi est déclaratif : il sert à garder une trace de ce que tu notes. </p>' +
      '<p class="ph-sante">Une valeur qui t’inquiète, un symptôme inhabituel ou une question sur un traitement : parles-en à un professionnel de santé. L’application et ton coach ne remplacent pas un avis médical.</p>';
    v.innerHTML = h;
    liaison(v, esc, api);controls(v,d);showQueue(false);
  }

  /* ---------- Fiches de référence (lecture seule, zoomable) ---------- */
  function blocDocs(esc) {
    var h = '<details class="card ph-doc" id="ph-doc"' + (P.docOuvert ? ' open' : '') + '><summary>📚 Fiches de référence</summary>';
    if (P.docEtat === 'charge') h += '<p class="ph-aide">Chargement…</p>';
    else if (P.docEtat === 'erreur') h += '<p class="ph-aide">Fiches indisponibles pour le moment.</p>';
    else if (P.docs && !P.docs.length) h += '<p class="ph-aide">Aucune fiche disponible.</p>';
    else if (P.docs) {
      h+='<input id="ph-search" type="search" aria-label="Rechercher une fiche" placeholder="Rechercher une fiche…" style="width:100%;padding:10px;font-size:16px;min-height:44px;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--txt)"><div id="ph-results"></div>';
      var cats = [];
      P.docs.forEach(function (x) { if (cats.indexOf(x.c) < 0) cats.push(x.c); });
      h += '<select aria-label="Catégorie de fiches" class="ph-cat"><option value="">Choisir une catégorie</option>' + cats.map(function(c){return '<option value="'+esc(c)+'"'+(c===P.docCat?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select>';
      if (P.docCat) h += '<div class="ph-picks ph-molecules" role="group" aria-label="Fiche">' + P.docs.filter(function(x){return x.c===P.docCat;}).map(function(x){return '<button type="button" class="s" data-ph-mol="'+esc(x.m)+'" aria-pressed="'+(x.m===P.docMol)+'">'+esc(x.m)+'</button>';}).join('')+'</div>';
      if (P.docMol) {
        h+='<button type="button" class="s" id="ph-star">'+(lireCompte('nk_phy_fav',[]).includes(JSON.stringify([P.docCat,P.docMol]))?'★ Retirer des favoris':'☆ Ajouter aux favoris')+'</button>';
        h += '<div class="ph-zoom"><button class="s" id="ph-zm">A−</button><button class="s" id="ph-zp">A+</button><span class="ph-aide">Taille du texte</span></div>' +
          '<div class="ph-texte" aria-live="polite" style="font-size:' + zoom + 'px">' + esc(P.docTexte || (P.docEtat === 'texte' ? 'Ouverture de la fiche « '+P.docMol+' »…' : '')) + '</div>';
      }
    } else h += '<p class="ph-aide">Touche pour afficher la liste des fiches.</p>';
    return h + '</details>';
  }

  var textes = new Map(), sessionDocs = 0, indexEnCours=false, indexFin=0;
  function viderDocs() {
    textes.clear(); sessionDocs++;indexEnCours=false;indexFin=0;
    Object.assign(P,{docs:null,docOuvert:false,docCat:'',docMol:'',docTexte:'',docEtat:'',docGeneration:(P.docGeneration||0)+1});
    document.querySelector('#ph-doc')?.replaceChildren();
  }
  window.addEventListener('nk-acces-revoque',viderDocs);
  function refusDoc(e){return ['ACCES','MASQUE','PROTEGE'].includes(e?.err);}
  function retirerDocs(){
    for(const nom of ['nk_phy_index','nk_phy_text','nk_phy_recent','nk_phy_fav']){
      try{if(scope)localStorage.removeItem(nom+':'+scope);}catch(_){}
    }
    const ouvert=P.docOuvert;
    viderDocs();P.docOuvert=ouvert;P.docEtat='erreur';majDocs(P.esc,P.api);
  }
  function copies(){
    const a=lireCompte('nk_phy_text',[]);
    return Array.isArray(a)?a.filter(x=>typeof x?.k==='string'&&typeof x.t==='string'&&Number.isFinite(x.at)):[];
  }
  function retenir(k,t){
    const a=copies().filter(x=>x.k!==k);
    if(t)a.unshift({k,t,at:Date.now()});
    let taille=0;
    ecrireCompte('nk_phy_text',a.slice(0,100).filter(x=>(taille+=x.t.length+x.k.length)<300000));
  }
  function anticiper() {return scope && navigator.onLine && !navigator.connection?.saveData && actifO();}
  function lireFiche(api,cat,m) {
    const k=JSON.stringify([cat,m]), entree=textes.get(k), session=sessionDocs;
    if(entree && entree.fin>Date.now())return entree.reponse;
    const ajout={fin:Date.now()+300000};
    ajout.reponse=api({a:'physio_doc',m:m,cat:cat}).then(function(r){
      if(refusDoc(r))throw r;
      if(session!==sessionDocs||!P.docs?.some(x=>x.c===cat&&x.m===m))throw Error('Fiche retirée');
      if(typeof r.t!=='string')throw Error('Lecture incomplète');
      retenir(k,r.t);
      return r;
    }).catch(function(err){
      if(textes.get(k)===ajout)textes.delete(k);
      if(session===sessionDocs&&refusDoc(err))retirerDocs();
      throw err;
    });
    textes.set(k,ajout);
    if(textes.size>24)textes.delete(textes.keys().next().value);
    return ajout.reponse;
  }
  function chargerDocs(esc, api) {
    const session=sessionDocs;
    if(!P.docs){
      const local=lireCompte('nk_phy_index',null);
      if(Array.isArray(local)&&local.every(x=>typeof x?.c==='string'&&typeof x.m==='string')){
        P.docs=local; P.docEtat='';majDocs(esc,api);
      }
    }
    if(!navigator.onLine){if(!P.docs){P.docEtat='erreur';majDocs(esc,api);}return;}
    if(indexEnCours||indexFin>Date.now())return;
    indexEnCours=true;
    if(!P.docs){P.docEtat='charge';majDocs(esc,api);}
    api({a:'physio_doc'}).then(r=>{
      if(session!==sessionDocs)return;
      if(refusDoc(r))throw r;
      if(!Array.isArray(r.l))throw Error('Index incomplet');
      indexFin=Date.now()+300000;
      const change=JSON.stringify(P.docs)!==JSON.stringify(r.l);
      P.docs=r.l;ecrireCompte('nk_phy_index',P.docs);
      if(!change)return;
      const admis=new Set(P.docs.map(x=>JSON.stringify([x.c,x.m])));
      ecrireCompte('nk_phy_text',copies().filter(x=>admis.has(x.k)));
      for(const k of textes.keys())if(!admis.has(k))textes.delete(k);
      if(P.docMol&&!admis.has(JSON.stringify([P.docCat,P.docMol]))){
        P.docGeneration++;P.docMol=P.docTexte=P.docEtat='';
      }
      if(!P.docs.some(x=>x.c===P.docCat))P.docCat='';
      if(P.docEtat!=='texte')P.docEtat='';
      const search=document.querySelector('#ph-search'),q=search?.value,focus=search&&search===document.activeElement;
      majDocs(esc,api);
      const input=document.querySelector('#ph-search');
      if(input&&q){input.value=q;input.oninput();}
      if(input&&focus)input.focus({preventScroll:true});
    }).catch(e=>{
      if(session!==sessionDocs)return;
      if(refusDoc(e))return retirerDocs();
      if(!P.docs){P.docEtat='erreur';majDocs(esc,api);}
    }).finally(()=>{if(session===sessionDocs)indexEnCours=false;});
  }
  function majDocs(esc, api) {
    var el = document.querySelector('#ph-doc'); if (!el || (!actif() && !actifP() && !actifO())) return;
    var tmp = document.createElement('div'); tmp.innerHTML = blocDocs(esc);
    el.innerHTML = tmp.firstChild.innerHTML; liaisonDocs(esc, api);
  }
  function liaisonDocs(esc, api) {
    var el = document.querySelector('#ph-doc'); if (!el) return;
    var zm = el.querySelector('#ph-zm'), zp = el.querySelector('#ph-zp');
    const search=el.querySelector('#ph-search'),star=el.querySelector('#ph-star');
    if(star)star.onclick=()=>{
      const k=JSON.stringify([P.docCat,P.docMol]),fav=lireCompte('nk_phy_fav',[]);
      ecrireCompte('nk_phy_fav',fav.includes(k)?fav.filter(a=>a!==k):[k,...fav]);majDocs(esc,api);
    };
    if(search){
      const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      const keys=P.docs.map(x=>JSON.stringify([x.c,x.m]));
      search.oninput=()=>{
        const term=norm(search.value.trim()),res=el.querySelector('#ph-results');
        res.replaceChildren();
        function list(title,ids){
          ids=ids.filter(i=>i>=0);
          if(!ids.length)return;
          const row=document.createElement('div');row.className='ph-picks';
          res.append(title,row);
          ids.forEach(i=>{
            const x=P.docs[i],b=document.createElement('button');b.type='button';b.className='s';b.textContent=x.m;
            b.onclick=()=>{P.docCat=x.c;majDocs(esc,api);Array.from(el.querySelectorAll('[data-ph-mol]')).find(e=>e.dataset.phMol===x.m)?.click();};row.append(b);
          });
        }
        if(term){
          list('Résultats',P.docs.map((x,i)=>norm(x.m+' '+x.c).includes(term)?i:-1));
          if(!res.childNodes.length)res.textContent='Aucune fiche trouvée';
        }else{
          list('Favoris',lireCompte('nk_phy_fav',[]).map(k=>keys.indexOf(k)));
          list('Récentes',lireCompte('nk_phy_recent',[]).map(k=>keys.indexOf(k)));
        }
      };search.oninput();
    }
    var select=el.querySelector('.ph-cat');
    if(select)select.onchange=function(){
      P.docCat=select.value;P.docMol='';P.docTexte='';P.docEtat='';P.docGeneration=(P.docGeneration||0)+1;
      majDocs(esc,api);
      var premier=P.docs.find(x=>x.c===P.docCat);
      if(premier&&anticiper())lireFiche(api,P.docCat,premier.m).catch(function(){});
    };
    el.querySelectorAll('[data-ph-mol]').forEach(function(b){b.onclick=function(){
      P.docMol=b.dataset.phMol;
      const cible=P.docGeneration=(P.docGeneration||0)+1;
      const k=JSON.stringify([P.docCat,P.docMol]),copy=copies().find(x=>x.k===k);
      function recent(){ecrireCompte('nk_phy_recent',[k,...lireCompte('nk_phy_recent',[]).filter(a=>a!==k)].slice(0,4));}
      function local(){return 'Copie locale du '+new Date(copy.at).toLocaleDateString('fr-FR')+'\n\n'+copy.t;}
      P.docTexte=copy?local():'';
      P.docEtat=copy?'':'texte';
      if(copy)recent();
      function montrer(t){
        if(cible!==P.docGeneration)return;
        P.docTexte=t;P.docEtat='';
        const zone=document.querySelector('#ph-doc .ph-texte');
        if(zone)zone.textContent=t;
      }
      majDocs(esc,api);
      if(!navigator.onLine){if(!copy)montrer('Cette fiche n’est pas encore enregistrée sur cet appareil.');return;}
      lireFiche(api,P.docCat,P.docMol).then(r=>{
        if(cible!==P.docGeneration)return;
        if(!copy&&r.t){recent();document.querySelector('#ph-search')?.oninput?.();}
        montrer(r.t||'Fiche vide.');
      }).catch(()=>{if(!copy)montrer('Fiche indisponible pour le moment.');});
    };});
    function z(dz) { zoom = Math.min(26, Math.max(12, zoom + dz)); try { localStorage.setItem(CLE_ZOOM, String(zoom)); } catch (e) {} var t = el.querySelector('.ph-texte'); if (t) t.style.fontSize = zoom + 'px'; }
    if (zm) zm.onclick = function () { z(-2); };
    if (zp) zp.onclick = function () { z(2); };
  }

  function liaison(v, esc, api) {
    var rt = v.querySelector('#ph-retry'); if (rt) rt.onclick = function () { reessayer(esc, api); };
    var val = v.querySelector('#ph-validation');
    if(val)val.onchange=()=>envoyer(null,val.checked);
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { const retour=window.NK_CHANGEMENT_JOUR?.(b); P.j = +b.dataset.j; dessiner(v, esc, api); retour?.(); }; });
    v.querySelectorAll('[data-c]').forEach(function (el) {
      el.onchange = function () {
        var val = el.type === 'checkbox' ? el.checked : el.value;
        if (el.dataset.ress) el.style.cssText = teinte(el.value);
        envoyer(el.dataset.c, val, esc, api);
      };
    });
    var dd = v.querySelector('#ph-doc');
    if (dd) {
      dd.ontoggle = function () { P.docOuvert = dd.open; if (dd.open) chargerDocs(esc, api); };
      liaisonDocs(esc, api);
      if (P.docOuvert) chargerDocs(esc, api);
    }
  }

  function indice(c) { var k = -1; P.data.champs.forEach(function (x, i) { if (x.c === c) k = i; }); return k; }

  function appliquerJour(j, r) {
    if (!P.data || !r) return;
    if (r.jour && r.jour.a) P.data.a[j] = r.jour.a;
    if (r.tot) P.data.tot = r.tot;
    sauve();
    if (!actif() || P.j !== j) return;
    P.data.champs.forEach(function (c, i) {
      var el = document.querySelector('[data-aide="' + c.c + '"]');
      if (el) el.textContent = aideChamp(c, i, P.data);
    });
  }

  // Un accusé ne peut supprimer qu'une version précise du champ.
  var epoch=0, revision=0, busy=false, retryTimer, delay=2000;
  window.NK_PHYSIO_PENDING=()=>Object.keys(P.pend).length>0;
  function showQueue(notify=true){
    const box=document.querySelector('#ph-pend');
    if(box)box.hidden=!window.NK_PHYSIO_PENDING();
    const archived=document.querySelector('#ph-archive');
    if(archived) archived.textContent=lireCompte('nk_phy_refus',[]).map(x=>x.sem+' · '+x.date+' · '+x.label+' — '+x.v+' ('+x.reason+')').join('\n');
    if(notify)window.NK_SYNC_REFRESH?.();
  }
  function persist(){
    try{
      if(!scope)throw Error();
      localStorage.setItem('nk_phy_queue:'+scope,JSON.stringify(P.pend));
    }catch(_){toast('Stockage indisponible. Garde cette page ouverte jusqu’à la synchronisation.');}
    sauve();showQueue();
  }
  function applyLocal(d,x){
    if(!d||d.sem!==x.sem||d.jours?.[x.j]?.date!==x.date)return false;
    if(x.c===null){d.validations??=Array(7).fill(false);d.validations[x.j]=x.v;return true;}
    const i=d.champs.findIndex(c=>c.c===x.c&&(c.t||c.c)===x.label&&c.y===x.type&&!c.l);
    if(i<0)return false;
    d.v[x.j][i]=x.local;return true;
  }
  function envoyer(c,v){
    const d=P.data,j=P.j,ch=c===null?{}:d.champs[indice(c)];
    if(!ch||!scope)return;
    const local=ch.y==='time'&&v!==''?minutes(v)/1440:
      (ch.y==='num'||ch.y==='list'&&ch.n)&&v!==''&&Number.isFinite(+v)?+v:v;
    const x={sem:d.sem,j,date:d.jours[j].date,c,v,local,label:ch.t||c||'Validation',type:ch.y};
    if(!applyLocal(d,x))return;
    revision++;
    P.pend[JSON.stringify([d.sem,j,c])]=x;
    persist();progress();if(actif()&&document.querySelector("#ph-chart")){document.querySelector("#ph-metric").replaceChildren();historyUI(document.querySelector("#vue"),d);}drain();
  }
  function archive(x,reason){
    const list=lireCompte('nk_phy_refus',[]);
    list.push({...x,reason});
    localStorage.setItem('nk_phy_refus:'+scope,JSON.stringify(list.slice(-50)));
  }
  async function drain(){
    if(!scope||busy||!navigator.onLine||!window.NK_PHYSIO_PENDING()||!P.ready)return;
    clearTimeout(retryTimer);busy=true;
    const session=epoch;
    let refresh=false;
    try{
      while(session===epoch&&window.NK_PHYSIO_PENDING()){
        const key=Object.keys(P.pend).find(k=>P.pend[k].c!==null)||Object.keys(P.pend)[0],x=P.pend[key];
        try{
          const r=await P.api(x.c===null?{a:'suivi_validation',type:'physio',sem:x.sem,j:x.j,valide:x.v}:
            {a:'physio_ecrire',sem:x.sem,j:x.j,c:x.c,v:x.v});
          if(session!==epoch)return;
          if(!r||r.ok===false)throw r;
          if(P.pend[key]!==x)continue;
          if(x.c===null){
            if(r.valide!==x.v)throw {err:'VALEUR'};
            window.dispatchEvent(new CustomEvent('nk-valid',{detail:{id:'physio',j:x.j,valide:r.valide}}));
          }else appliquerJour(x.j,r);
          delay=2000;
        }catch(e){
          if(session!==epoch)return;
          if(P.pend[key]!==x)continue;
          if(!ERREURS[e?.err])throw e;
          archive(x,ERREURS[e.err]);toast(ERREURS[e.err]);refresh=true;
        }
        if(P.pend[key]===x)delete P.pend[key];
        revision++;persist();
        if(actif()&&P.j===x.j)document.querySelectorAll('[data-ligne]').forEach(l=>{if(l.dataset.ligne===x.c)l.classList.remove('ko')});
      }
    }catch(_){
      if(session===epoch){retryTimer=setTimeout(drain,delay);delay=Math.min(60000,delay*2);}
    }finally{
      if(session===epoch){busy=false;if(refresh)charger(P.esc,P.api,true);}
    }
  }
  function reessayer(){if(!scope||!window.NK_PHYSIO_PENDING())return;if(P.ready)drain();else charger(P.esc,P.api,true);}
  window.addEventListener('online',reessayer);
  window.addEventListener('nk-acces-revoque',()=>{
    ['nk_phy','nk_prot','nk_phy_days','nk_phy_stamp','nk_phy_index','nk_phy_text','nk_phy_fav','nk_phy_recent','nk_phy_closed'].forEach(k=>{try{localStorage.removeItem(k+':'+scope)}catch(_){}});
    epoch++;clearTimeout(retryTimer);scope='';P.pend={};P.data=Q.data=null;busy=P.ready=false;
  });
  function montrerOnglet() {
    var b = document.querySelector('#tabs [data-t="physio"]');
    if (!b) return;
    var avant = b.hidden;
    b.hidden = !(P.data && P.data.ok && !P.data.absent);
    if (avant && !b.hidden && actifAccueil()) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); }
  }
  function actifAccueil() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'aujourdhui'; }

  function charger(esc, api, force) {
    if (P.charge && !force) return;
    const session=epoch,version=revision,id=P.read=(P.read||0)+1;
    P.charge=true;
    api({a:'physio'}).then(d=>{
      if(session!==epoch||id!==P.read)return;
      P.charge=false;
      if(!d?.ok)throw Error();
      if(version!==revision&&P.ready)return;
      if(busy)return;
      const before=JSON.stringify(P.data);
      for(const [key,x] of Object.entries(P.pend)){
        if(d.absent||d.pause||!applyLocal(d,x)){
          archive(x,'Suivi ou semaine modifiés');delete P.pend[key];
        }
      }
      P.data=d;P.ready=true;P.vu=Date.now();if(window.NK_PHYSIO_PENDING()||lireCompte('nk_phy_queue',null)&&Object.keys(lireCompte('nk_phy_queue',{})).length)persist();else sauve();montrerOnglet();
      if(JSON.stringify(d)!==before||!document.querySelector('.tk-jours')){
        if(force||!document.activeElement?.closest('#vue input,#vue select'))dessiner(null,esc,api);
      }
      drain();
    }).catch(()=>{
      if(session!==epoch||id!==P.read)return;
      P.charge=false;
      if(!P.data)dessiner(null,esc,api);
      if(!P.ready&&window.NK_PHYSIO_PENDING()){clearTimeout(retryTimer);retryTimer=setTimeout(reessayer,10000);}
    });
  }

  setInterval(function () {
    if (!actif() || document.hidden || P.charge || Object.keys(P.pend).length || Date.now() - P.vu < 80000) return;
    var ae = document.activeElement;
    if (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue')) return;
    if (P.esc && P.api) charger(P.esc, P.api, false);
  }, 30000);

  /* Appelé une fois par l'application : affiche l'onglet seulement si la feuille PHYSIO 7J est visible dans le classeur du client. */
  window.nkPhysioInit = function (api, esc, compte) {
    if(scope!==(compte||''))viderDocs();
    epoch++;busy=P.ready=P.charge=false;clearTimeout(retryTimer);P.j=null;P.filter=false;P.metric=null;P.span=7;
    scope = compte || ''; P.data = lireCompte(CLE, null); Q.data = lireCompte(CLE_P, null); A.data = lireCompte(CLE_A, null); O = lireCompte(CLE_O, { t: {}, g: {} });
    P.esc = esc; P.api = api; montrerOnglet();
    Q.failed=Q.charge=false;P.pend=lireCompte('nk_phy_queue',{});
    Object.values(P.pend).forEach(x=>applyLocal(P.data,x));
    charger(esc,api,true);
  };
  window.rendrePhysio = function (v, api, esc, jour) {
    P.esc = esc; P.api = api; P.charge = false;
    if (Number.isInteger(jour)) P.j=jour; else if (P.data && P.data.jours) P.j = aujourdhui(P.data.jours); else P.j = null;
    dessiner(v, esc, api);
    charger(esc, api, true);
  };

  /* ---------- Protocole : journal semaine par semaine du classeur (lecture seule, feuille visible uniquement) ---------- */
  var CLE_P = 'nk_prot', Q = { data: null, vides: false, charge: false };
  
  var st2 = document.createElement('style');
  st2.textContent =
    '.pr-w summary{font-size:16px;font-weight:700;color:var(--txt);cursor:pointer}' +
    '.pr-w summary small{display:block;color:var(--mut);font-weight:600;font-size:13px;margin-top:2px}' +
    '.pr-w.cur summary{color:var(--ph-accent,#91add0)}' +
    '.pr-g{margin:12px 0 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}' +
    '.pr-r{display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.35}' +
    '.pr-r span:first-child{color:var(--mut)}.pr-r span:last-child{text-align:right;font-weight:700;color:var(--txt);overflow-wrap:anywhere}' +
    '.pr-vide{color:var(--mut);font-size:14px;margin:8px 0}' +
    '.pr-w.card{padding:8px 14px 6px 16px;margin:8px 0}' +
    '.pr-w summary{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;list-style:none}.pr-w summary::-webkit-details-marker{display:none}' +
    '.pr-w summary::after{content:"▾";color:var(--mut);margin-left:2px;font-size:13px}.pr-w[open] summary::after{content:"▴"}' +
    '.pr-s{font-size:16px;font-weight:800}.pr-d{margin-left:auto;color:var(--mut);font-weight:600;font-size:12px;white-space:nowrap}' +
    '.pr-b{background:color-mix(in srgb,var(--ph-accent,#91add0) 22%,transparent);color:var(--ph-accent,#91add0);border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;white-space:nowrap}' +
    '.pr-k{flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 12px;color:var(--mut);font-size:12px;font-weight:600}.pr-k b{color:var(--txt)}' +
    '.pr-gb{border-left:0;position:relative;background:color-mix(in srgb,var(--c) 8%,transparent);border-radius:0 10px 10px 0;padding:4px 10px 2px;margin:8px 0}' +
    '.pr-gb .pr-g{margin:2px 0;color:var(--c);font-weight:800;font-size:11px}.pr-gb .pr-r{padding:5px 0;font-size:14px}.pr-gb .pr-r:last-child{border-bottom:0}.pr-gb .pr-g{font-weight:900;font-size:12px}.pr-gb .pr-r span:first-child{font-weight:700;color:var(--c)}.pr-gb .pr-r span:last-child{font-weight:800}';
  document.head.appendChild(st2);
  function actifP() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'protocole'; }
  function utile(x) { x = String(x == null ? '' : x).trim(); return x !== '' && !/^(--|—|-)$/.test(x); }
  function lignesSemaine(d, l) {
    var groupes = [], index = {};
    d.cols.forEach(function (c, i) {
      if (i < 2 || !utile(l.v[i])) return;
      var g = c.g || 'Autres', t = c.t || c.g;
      if (/^suivi et notes$/i.test(String(g).trim())) g = 'Notes';
      if (/^poids$/i.test(String(t).trim())) g = 'Poids corporel';
      if (/^m[ée]dicaments$/i.test(String(t).trim()) && /^m[ée]dicaments$/i.test(String(c.g || '').trim())) t = 'Fréquence';
      if (index[g] == null) { index[g] = groupes.length; groupes.push({ g: g, items: [] }); }
      groupes[index[g]].items.push({ t: t, v: String(l.v[i]).trim() });
    });
    return groupes;
  }
  function majP(esc) { return maj(esc); }
  function dessinerP(v, esc, api) {
    var d = Q.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actifP()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (Q.charge ? 'Chargement…' : 'Protocole indisponible pour le moment.') + '</div>'; return; }
    if (d.absent) { v.innerHTML = '<div class="vide">Ce suivi n’est pas activé pour toi.</div>'; return; }
    var h = boutonGuide('protocole') + '<div class="tk-tete"><div><h1>Protocole</h1><h2>' + esc(d.sous || 'Journal déclaratif') + '</h2></div></div>';
    const stamp=lireCompte('nk_phy_stamp',0);
    h+='<div class="lib" role="status" id="ph-age">'+(stamp?'Dernière actualisation · '+new Date(stamp).toLocaleString('fr-FR'):'Actualisation non confirmée')+
      (Q.failed||!navigator.onLine||!stamp||Date.now()-stamp>86400000?' · Copie potentiellement ancienne':'')+'</div>';
    var n = 0;
    var CLS = [[/poids corporel/i, '#4ade80'], [/st[ée]ro/i, '#f87171'], [/peptide/i, '#b794f6'], [/hormone/i, '#34d399'], [/insuline/i, '#38bdf8'], [/m[ée]dicament/i, '#fbbf24'], [/compl[ée]ment|suppl/i, '#9bc7bf'], [/notes?/i, '#fb923c']];
    var coulG = function (g) { for (var q = 0; q < CLS.length; q++) if (CLS[q][0].test(g)) return CLS[q][1]; return '#91add0'; };
    d.lignes.forEach(function (l, k) {
      var g = lignesSemaine(d, l), cur = l.s === d.sem;
      if (!g.length && !cur) return;
      n++;
      var ph = '', sp = '', pm = '', dp = '', vr = '', tn = '';
      d.cols.forEach(function (c, i) {
        if (!utile(l.v[i])) return;
        var x = String(l.v[i]).trim(), t = String(c.t || '');
        if (/^phase/i.test(t)) ph = x; else if (/^sem[.] ?phase/i.test(t)) sp = x;
        else if (/^poids moy/i.test(t)) pm = x; else if (/^Δ ?phase/i.test(t)) dp = x;
        else if (/^variation/i.test(t)) vr = x; else if (/^tonnage/i.test(t)) tn = x;
      });
      var periode = d.cols.length > 1 && utile(l.v[1]) ? String(l.v[1]).trim() : '';
      var bulle = ph ? ph + (sp ? ' · sem. ' + sp : '') : '';
      var kk = (pm ? '<span>⚖ <b>' + esc(pm) + '</b></span>' : '') + (dp ? '<span>Δ phase <b>' + esc(dp) + '</b></span>' : '') + (vr ? '<span>S-1 <b>' + esc(vr) + '</b></span>' : '') + (tn ? '<span>Tonnage <b>' + esc(tn) + '</b></span>' : '');
      var corps = g.filter(function (G) { return !/^(calendrier|poids)$/i.test(String(G.g).trim()); }).map(function (G) {
        var items = G.items.filter(function (x) { return !/^tonnage$/i.test(x.t); });
        if (!items.length) return '';
        return '<div class="pr-gb" style="--c:' + coulG(G.g) + '"><div class="pr-g">' + esc(G.g) + '</div>' + items.map(function (x) { return '<div class="pr-r"><span>' + esc(x.t) + '</span><span>' + esc(x.v) + '</span></div>'; }).join('') + '</div>';
      }).join('');
      const week=Number(String(l.s).replace(/\D/g,''));
      const prev=d.lignes.find(row=>Number(String(row.s).replace(/\D/g,''))===week-1);
      if(prev&&week>1){
        const diff=d.cols.flatMap((col,i)=>{
          const a=utile(prev.v[i])?String(prev.v[i]).trim():'—',b=utile(l.v[i])?String(l.v[i]).trim():'—';
          return i<2||a===b?[]:['<div>'+esc([col.g,col.t].filter(Boolean).join(' · '))+' · '+esc(a)+' → '+esc(b)+'</div>'];
        });
        if(diff.length)corps='<details style="color:#c7bbff;overflow-wrap:anywhere"><summary>Changements depuis '+esc(prev.s)+' ('+diff.length+')</summary>'+diff.join('')+'</details>'+corps;
      }
      h += '<details class="card pr-w' + (cur ? ' cur' : '') + '" data-s="' + esc(l.s) + '" style="--ph-accent:' + COULEURS[k % COULEURS.length] + '"' + (cur ? ' open' : '') + '><summary><span class="pr-s">' + esc(l.s) + '</span>' +
        (bulle ? '<span class="pr-b">' + esc(bulle) + '</span>' : '') + (cur ? '<span class="pr-b">en cours</span>' : '') + (periode ? '<span class="pr-d">' + esc(periode) + '</span>' : '') +
        (kk ? '<span class="pr-k">' + kk + '</span>' : '') + '</summary>' + (corps || '<p class="pr-vide">Rien de renseigné pour cette semaine.</p>') + '</details>';
    });
    if (!n) h += '<div class="vide">Aucune semaine renseignée pour le moment.</div>';
    h += '<p class="ph-sante">Une valeur qui t’inquiète, un symptôme inhabituel ou une question sur un traitement : parles-en à un professionnel de santé. L’application et ton coach ne remplacent pas un avis médical.</p>';
    v.innerHTML = h;
    var dd = v.querySelector('#ph-doc');
    if (dd) {
      dd.ontoggle = function () { P.docOuvert = dd.open; if (dd.open) chargerDocs(esc, api); };
      liaisonDocs(esc, api);
      if (P.docOuvert) chargerDocs(esc, api);
    }
            var cu = v.querySelector('.pr-w.cur'); if (cu && !Q.defile) { Q.defile = 1; setTimeout(function () { try { if (cu.getBoundingClientRect().top > innerHeight * .7) cu.scrollIntoView({ block: 'start' }); } catch (e) {} }, 50); }
  }
  function copierP(d) {
    var t = (d.titre || 'Protocole') + '\n';
    d.lignes.forEach(function (l) {
      var g = lignesSemaine(d, l);
      if (!g.length) return;
      t += '\n' + l.s + ' (' + (d.cols.length > 1 ? l.v[1] : '') + ')\n';
      g.forEach(function (G) { t += G.g + ' : ' + G.items.map(function (x) { return x.t + ' ' + x.v; }).join(' · ') + '\n'; });
    });
    var ok = function () { toast('Résumé copié.'); }, ko = function () { toast('Copie impossible : sélectionne le texte à la main.'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, ko); return; }
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); ok();
    } catch (e) { ko(); }
  }
  function montrerProtocole() {
    var b = document.querySelector('#tabs [data-t="protocole"]');
    if (!b) return;
    var avant = b.hidden;
    b.hidden = !(Q.data && Q.data.ok && !Q.data.absent);
    if (avant && !b.hidden && actifAccueil()) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); }
  }
  function chargerP(esc, api, force) {
    if (Q.charge && !force) return;
    const session=epoch,id=Q.read=(Q.read||0)+1;
    Q.charge=true;
    api({a:'protocole'}).then(d=>{
      if(session!==epoch||id!==Q.read)return;
      if(!d?.ok)throw Error();
      const same=JSON.stringify(Q.data)===JSON.stringify(d);
      Q.data=d;Q.failed=Q.charge=false;
      ecrireCompte(CLE_P,d);ecrireCompte('nk_phy_stamp',Date.now());montrerProtocole();
      const age=document.querySelector('#ph-age');
      if(same&&age)age.textContent='Dernière actualisation · '+new Date().toLocaleString('fr-FR');
      else dessinerP(null,esc,api);
    }).catch(()=>{
      if(session!==epoch||id!==Q.read)return;
      Q.charge=false;Q.failed=true;dessinerP(null,esc,api);
    });
  }
  window.nkProtocoleInit=function(api,esc){montrerProtocole();chargerP(esc,api,true);};
  window.rendreProtocole = function (v, api, esc) {
    Q.defile = 0;
    dessinerP(v, esc, api);
    chargerP(esc, api, true);
  };
  /* ---------- Santé : bilans sanguins du classeur (lecture seule, feuille visible uniquement) ---------- */
  var CLE_A = 'nk_sante', CLE_AZ = 'nk_sante_zoom', A = { data: null, sel: null, charge: false };
  
  var st3 = document.createElement('style');
  st3.textContent =
    '.sa-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.sa-bar button,.sa-bar a{min-height:44px}' +
    '.sa-bar .on{border-color:#0770F9;color:#fff;background:rgba(7,112,249,.25)}' +
    '.sa-bar a{display:inline-flex;align-items:center;text-decoration:none}' +
    '.sa-meta{color:var(--mut);font-size:14px;margin:4px 0 8px}' +
    '.sa-r{display:flex;justify-content:space-between;gap:14px;padding:9px 10px;border-bottom:1px solid var(--line);line-height:1.35;border-radius:8px}' +
    '.sa-n{color:var(--txt);font-weight:600}.sa-n small,.sa-v small{display:block;color:var(--mut);font-weight:500;font-size:.78em;margin-top:2px}' +
    '.sa-v{text-align:right;font-weight:800;color:var(--txt);white-space:nowrap}' +
    '.sa-r.hors{background:rgba(255,70,70,.14)}.sa-r.hors .sa-v{color:#ff5a5a}.sa-r.hors .sa-v small{color:#ff8a8a;font-weight:700}';
  document.head.appendChild(st3);
  function actifA() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'sante'; }
  function zoomA() { var z = 16; try { z = parseInt(localStorage.getItem(CLE_AZ), 10) || 16; } catch (e) {} return Math.min(26, Math.max(12, z)); }
  function dessinerA(v, esc, api) {
    var d = A.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actifA()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (A.charge ? 'Chargement…' : 'Santé indisponible pour le moment.') + '</div>'; return; }
    if (d.absent) { v.innerHTML = '<div class="vide">Ce suivi n’est pas activé pour toi.</div>'; return; }
    if (A.imp) { v.innerHTML = vueImport(d, esc); liaisonImport(v, d, esc, api); return; }
    var h = '<div class="tk-tete"><div><h1>Santé</h1><h2>Bilans sanguins</h2></div></div>' +
      '<div class="sa-bar"><button class="s" id="sa-imp">📄 Importer un bilan (PDF ou captures)</button><input type="file" id="sa-file" accept="application/pdf,image/*" multiple hidden></div>';
    var bil = d.bil || [];
    if (!bil.length) h += '<div class="vide">Aucun bilan renseigné pour le moment.</div>';
    else {
      var ib = bil.length - 1;
      bil.forEach(function (x, i) { if (x.k === A.sel) ib = i; });
      var b = bil[ib], z = zoomA();
      h += '<div class="sa-bar">' + bil.map(function (x) { return '<button class="s' + (x.k === b.k ? ' on' : '') + '" data-k="' + x.k + '">' + esc(x.l) + '</button>'; }).join('') + '</div>';
      h += '<div class="sa-bar"><button class="s" id="sa-zm" aria-label="Réduire le texte">A−</button><button class="s" id="sa-zp" aria-label="Agrandir le texte">A+</button>' +
        '<button class="s" id="sa-sup" data-j="' + esc(String(b.j)) + '" data-l="' + esc(b.l) + '">🗑 Supprimer ce bilan</button>' +
        (b.pdf ? '<a class="s" href="' + esc(b.pdf) + '" target="_blank" rel="noopener">📄 Compte rendu</a>' : '') + '</div>';
      var meta = [b.d ? 'Prélèvement : ' + esc(b.d) : '', b.ph ? 'Phase : ' + esc(b.ph) : ''].filter(Boolean).join(' · ');
      if (meta) h += '<div class="sa-meta">' + meta + '</div>';
      h += '<div class="card" style="font-size:' + z + 'px;padding:6px 8px">';
      var n = 0;
      (d.mar || []).forEach(function (m) {
        var x = m.x[b.k]; if (!x || !x.v) return;
        n++;
        var prev = null;
        for (var p = ib - 1; p >= 0 && !prev; p--) { var y = m.x[bil[p].k]; if (y && y.v) prev = { l: bil[p].l, v: y.v }; }
        var ind = x.f === 'h' ? '↑ au-dessus de la référence' : (x.f === 'b' ? '↓ en dessous de la référence' : '');
        h += '<div class="sa-r' + (x.f ? ' hors' : '') + '"><div class="sa-n">' + esc(m.m) + (m.r ? '<small>Référence : ' + esc(m.r) + '</small>' : '') + '</div>' +
          '<div class="sa-v">' + esc(x.v) + (ind ? '<small>' + ind + '</small>' : '') + (prev ? '<small>' + esc(prev.l) + ' : ' + esc(prev.v) + '</small>' : '') + '</div></div>';
      });
      if (!n) h += '<p class="pr-vide">Aucune valeur renseignée pour ce bilan.</p>';
      h += '</div>';
    }
    h += '<p class="ph-note">Lecture seule, alimentée par ton suivi. Les références sont celles de ton laboratoire ; une valeur en rouge est simplement hors de cette plage.</p>' +
      '<p class="ph-sante">Une valeur qui t’inquiète, un symptôme inhabituel ou une question sur un traitement : parles-en à un professionnel de santé. L’application et ton coach ne remplacent pas un avis médical.</p>';
    v.innerHTML = h;
    v.querySelectorAll('[data-k]').forEach(function (el) { el.onclick = function () { A.sel = +el.dataset.k; dessinerA(null, esc, api); }; });
    function zz(dz) { try { localStorage.setItem(CLE_AZ, String(Math.min(26, Math.max(12, zoomA() + dz)))); } catch (e) {} dessinerA(null, esc, api); }
    var sp = v.querySelector('#sa-sup'); if (sp) sp.onclick = function () { supprimerBilan(parseInt(sp.dataset.j, 10), sp.dataset.l, esc, api); };
    var zm = v.querySelector('#sa-zm'), zp = v.querySelector('#sa-zp');
    if (zm) zm.onclick = function () { zz(-2); };
    if (zp) zp.onclick = function () { zz(2); };
    var bi = v.querySelector('#sa-imp'), fi = v.querySelector('#sa-file');
    if (bi && fi) { bi.onclick = function () { fi.click(); }; fi.onchange = function () { if (fi.files && fi.files[0]) { var fl = Array.prototype.slice.call(fi.files); fi.value = ''; lancerImport(fl, esc, api); } }; }
  }
  function supprimerBilan(j, l, esc, api) {
    api({ a: 'sante_suppr', jalon: j }).then(function (r) {
      if (!r || !r.ok) throw new Error('x');
      if (!r.n) { toast('Aucune valeur à supprimer pour ce bilan.'); return; }
      if (!window.confirm('Supprimer le bilan ' + l + ' de ton suivi ? ' + r.n + ' valeur(s) seront effacées du registre des analyses. Cette action est définitive.')) return;
      return api({ a: 'sante_suppr', jalon: j, ecrire: true }).then(function (r2) {
        if (!r2 || !r2.ok) throw new Error('x');
        toast(r2.supprime + ' valeur(s) supprimée(s).'); chargerA(esc, api);
      });
    }).catch(function () { toast('Suppression impossible pour le moment.'); });
  }
  function montrerSante() {
    var b = document.querySelector('#tabs [data-t="sante"]');
    if (!b) return;
    var avant = b.hidden;
    b.hidden = true;
    if (avant && !b.hidden && actifAccueil()) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); }
  }
  function chargerA(esc, api) {
    if (A.charge) return;
    A.charge = true;
    api({ a: 'sante' }).then(function (j) {
      A.charge = false;
      var avant = JSON.stringify(A.data);
      A.data = j; ecrireCompte(CLE_A, j);
      montrerSante();
      if (JSON.stringify(j) !== avant) dessinerA(null, esc, api);
    }).catch(function () { A.charge = false; if (!A.data) dessinerA(null, esc, api); });
  }
  window.nkSanteInit = function (api, esc) {
    montrerSante();
    api({ a: 'sante' }).then(function (j) { A.data = j; ecrireCompte(CLE_A, j); montrerSante(); }).catch(function () {});
  };
  window.rendreSante = function (v, api, esc) { dessinerA(v, esc, api); chargerA(esc, api); };

  /* ----- Import PDF : lecture des résultats (le PDF reste sur le téléphone) ----- */
  var AL = [
    [/^H[ée]maties/, 'Érythrocytes'], [/^H[ée]moglobine(?! glyqu)/, 'Hémoglobine'], [/^H[ée]matocrite/, 'Hématocrite'],
    [/^V\.?G\.?M\.?(?=\s|$)/, 'VGM'], [/^T\.?C\.?M\.?H\.?(?=\s|$)/, 'TCMH'], [/^C\.?C\.?M\.?H\.?(?=\s|$)/, 'CCMH'], [/^Leucocytes/, 'Leucocytes'],
    [/^Polynucl[ée]aires neutrophiles/, 'Neutrophiles', 1], [/^Polynucl[ée]aires [ée]osinophiles/, 'Éosinophiles', 1], [/^Polynucl[ée]aires basophiles/, 'Basophiles', 1],
    [/^Lymphocytes/, 'Lymphocytes', 1], [/^Monocytes/, 'Monocytes', 1], [/^Plaquettes/, 'Plaquettes'],
    [/^Sodium/, 'Sodium'], [/^Potassium/, 'Potassium'], [/^Ur[ée]e/, 'Urée'], [/^Cr[ée]atinine/, 'Créatinine'], [/^Estimation du DFG/, 'DFG estimé'],
    [/^Ferritine/, 'Ferritine'], [/^Albumine/, 'Albumine'], [/^Bilirubine totale/, 'Bilirubine totale'], [/^Phosphatases? alcalines?/, 'Phosphatases alcalines'],
    [/^ASAT/, 'ASAT'], [/^ALAT/, 'ALAT'], [/^GGT/, 'GGT'], [/^Glyc[ée]mie [àa] jeun/, 'Glycémie à jeun'], [/^HBA1c/i, 'HbA1c'], [/^\(IFCC\)/, 'HbA1c (IFCC)'],
    [/^Triglyc[ée]rides/, 'Triglycérides'], [/^Cholest[ée]rol total/, 'Cholestérol total'], [/^Cholest[ée]rol HDL/, 'HDL'], [/^Cholest[ée]rol non-HDL/, 'Cholestérol non-HDL'],
    [/^Cholest[ée]rol LDL/, 'LDL'], [/^Apolipoprot[ée]ine B/, 'ApoB'], [/^Lipoprot[ée]ine \(a\)/, 'Lipoprotéine (a)'], [/^PSA total/, 'PSA'],
    [/^(?:Oe|E)stradiol/, 'Estradiol'], [/^Prolactine/, 'Prolactine'], [/^Testost[ée]rone libre/, 'Testostérone libre'], [/^Testost[ée]rone/, 'Testostérone totale'],
    [/^Sex Hormone Binding|^SHBG/, 'SHBG']
  ];
  var NUM = '\\d[\\d ]*(?:,\\d+)?';
  var RE_V = new RegExp('^(?:[nl•]\\s+)?([<>]?\\s*' + NUM + ')\\s+([^\\s(\\d][^\\s(]*)\\s*(?:\\(([^)]*)\\))?');
  var RE_D = new RegExp('^(' + NUM + ')\\s*%\\s+(' + NUM + ')\\s+([^\\s(]+)\\s*\\(([^)]*)\\)');
  function pdfRef(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t) return { ref: '' };
    var s = t.replace(/,/g, '.'), m;
    if ((m = s.match(/^<\s*=?\s*(\d+(?:\.\d+)?)$/))) return { ref: '< ' + t.replace(/^<\s*=?\s*/, ''), hi: parseFloat(m[1]) };
    if ((m = s.match(/^>\s*=?\s*(\d+(?:\.\d+)?)$/))) return { ref: '> ' + t.replace(/^>\s*=?\s*/, ''), lo: parseFloat(m[1]) };
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/))) return { ref: t.replace(/\s*-\s*/, ' - '), lo: parseFloat(m[1]), hi: parseFloat(m[2]) };
    return { ref: t.slice(0, 40) };
  }
  function lirePdfTexte(lignes) {
    var L = lignes.map(function (x) { return String(x).replace(/[−–‒]/g, '-').replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); });
    var res = [], vu = {}, date = '', labo = '', cur = null, age = 0;
    function ajoute(m, v, u, r) { if (vu[m]) return; vu[m] = 1; var o = pdfRef(r); res.push({ m: m, v: v.replace(/ /g, '').replace(/^([<>])\s*/, '$1'), u: u, ref: o.ref, lo: o.lo, hi: o.hi }); }
    for (var i = 0; i < L.length; i++) {
      var l = L[i], d;
      if (!date && (d = l.match(/Pr[ée]lev[ée] le (\d{2})-(\d{2})-(\d{4})/))) date = d[3] + '-' + d[2] + '-' + d[1];
      if (!labo && (d = l.match(/^LABORATOIRE ([A-ZÉ][A-ZÉ ]{2,30})/))) labo = d[1].trim();
      var t = l.replace(/^[nl]\s+(?=\p{L})/u, ''), a = null;
      for (var k = 0; k < AL.length; k++) if (AL[k][0].test(t)) { a = AL[k]; break; }
      var rest;
      if (a) { cur = a; age = 0; rest = t.replace(a[0], ''); var iac = rest.search(/\bAC\b/); rest = iac >= 0 ? rest.slice(iac + 2) : rest; rest = rest.replace(/[*#]/g, '').trim(); }
      else { rest = t; age++; if (age > 6) cur = null; }
      if (!cur) continue;
      var m;
      if (cur[2] && (m = RE_D.exec(rest))) { ajoute(cur[1] + ' (%)', m[1], '%', ''); ajoute(cur[1], m[2], m[3], m[4]); cur = null; continue; }
      if (!cur[2] && (m = RE_V.exec(rest))) {
        var ref = m[3] || '';
        if (!ref) for (var j = i + 1; j < Math.min(L.length, i + 7); j++) { var q = L[j].match(/^(\d[\d,]*\s*-\s*\d[\d,]*)$/); if (q) { ref = q[1]; break; } }
        ajoute(cur[1], m[1], m[2], ref); cur = null;
      }
    }
    return { date: date, labo: labo, lignes: res };
  }
  function chargerPdfjs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise(function (ok, ko) {
      var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      sc.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; ok(window.pdfjsLib); };
      sc.onerror = function () { ko(new Error('pdfjs')); }; document.head.appendChild(sc);
    });
  }
  function lirePdfFichier(file) {
    return chargerPdfjs().then(function (lib) {
      return file.arrayBuffer().then(function (buf) { return lib.getDocument({ data: buf }).promise; });
    }).then(function (pdf) {
      var lignes = [], p = Promise.resolve();
      for (var n = 1; n <= Math.min(pdf.numPages, 12); n++) (function (n) {
        p = p.then(function () { return pdf.getPage(n); }).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
          var rows = {};
          tc.items.forEach(function (it) { if (!it.str || !it.transform) return; var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); });
          Object.keys(rows).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
            lignes.push(rows[y].sort(function (a, b) { return a.transform[4] - b.transform[4]; }).map(function (i) { return i.str; }).join(' '));
          });
        });
      })(n);
      return p.then(function () { return lignes; });
    });
  }
  function propJalon(d, date) {
    var js = (d.jal || []).map(function (x) { return parseInt(x.j, 10); }).filter(function (x) { return x >= 0; });
    if (!js.length) return '0';
    if (!d.debut || !date || date < d.debut) return String(js[0]);
    var sem = (new Date(date) - new Date(d.debut)) / 604800000, best = js[0];
    js.forEach(function (j) { if (Math.abs(j - sem) < Math.abs(best - sem)) best = j; });
    return String(best);
  }
  function verifier(esc, api) {
    var I = A.imp; if (!I || !I.date) return;
    api({ a: 'sante_import', jalon: parseInt(I.jalon, 10), date: I.date, labo: I.labo, lignes: I.lignes.map(function (x) { return { m: x.m, v: '0' }; }) }).then(function (r) {
      I.etats = {}; (r.etat || []).forEach(function (e) { I.etats[e.m] = e.s; if (e.s === 'doublon') I.lignes.forEach(function (x) { if (x.m === e.m) x.on = false; }); });
      I.msg = ''; dessinerA(null, esc, api);
    }).catch(function () { I.msg = 'Vérification impossible pour le moment.'; dessinerA(null, esc, api); });
  }
  function vueImport(d, esc) {
    var I = A.imp, h = '<div class="tk-tete"><div><h1>Santé</h1><h2>Importer un bilan</h2></div></div>';
    if (I.lecture) return h + '<div class="vide">' + esc(I.txt || 'Lecture…') + '</div>';
    if (I.erreur) return h + '<div class="pause">' + esc(I.erreur) + '</div><div class="sa-bar"><button class="s" id="im-ann">Retour</button></div>';
    var tous = d.tous || [];
    h += '<p class="ph-note">Le document est lu sur ton téléphone. Seules les valeurs cochées sont envoyées à ton suivi, et rien ne s’écrit avant ta validation. Vérifie chaque ligne.</p>';
    h += '<div class="card"><label class="ph-aide">Date du prélèvement</label><input type="date" id="im-date" value="' + esc(I.date) + '" style="width:100%;margin-bottom:10px">' +
      '<label class="ph-aide">Bilan (jalon)</label><select id="im-j" style="width:100%">' + (d.jal || []).map(function (x) { return '<option value="' + esc(x.j) + '"' + (String(x.j) === String(I.jalon) ? ' selected' : '') + '>' + esc(x.l) + '</option>'; }).join('') + '</select></div>';
    h += '<div class="card" style="padding:6px 8px">' + I.lignes.map(function (x, i) {
      var inconnu = tous.indexOf(x.m) < 0, dbl = I.etats && I.etats[x.m] === 'doublon';
      return '<div class="sa-r"><label style="display:flex;gap:10px;align-items:center;flex:1"><input type="checkbox" data-i="' + i + '"' + (x.on ? ' checked' : '') + (inconnu || dbl ? ' disabled' : '') + '><span class="sa-n">' + esc(x.m) +
        '<small>' + (x.ref ? 'Réf. ' + esc(x.ref) : '') + (inconnu ? ' · absent de ta feuille' : '') + (dbl ? ' · déjà renseigné pour ce bilan' : '') + '</small></span></label>' +
        '<div class="sa-v"><input type="text" inputmode="decimal" data-v="' + i + '" value="' + esc(x.v) + '" style="width:92px;text-align:right"> <small>' + esc(x.u) + '</small></div></div>';
    }).join('') + '</div>';
    var n = I.lignes.filter(function (x) { return x.on; }).length;
    h += '<div class="sa-bar"><button class="s on" id="im-go"' + (n && I.date ? '' : ' disabled') + '>Écrire ' + n + ' valeur' + (n > 1 ? 's' : '') + ' dans mon suivi</button><button class="s" id="im-ann">Annuler</button></div>';
    if (I.msg) h += '<div class="pause">' + esc(I.msg) + '</div>';
    return h;
  }
  function liaisonImport(v, d, esc, api) {
    var I = A.imp;
    var an = v.querySelector('#im-ann'); if (an) an.onclick = function () { A.imp = null; dessinerA(null, esc, api); };
    var dt = v.querySelector('#im-date'); if (dt) dt.onchange = function () { I.date = dt.value; I.jalon = propJalon(d, I.date); dessinerA(null, esc, api); verifier(esc, api); };
    var js = v.querySelector('#im-j'); if (js) js.onchange = function () { I.jalon = js.value; verifier(esc, api); };
    v.querySelectorAll('[data-i]').forEach(function (el) { el.onchange = function () { I.lignes[+el.dataset.i].on = el.checked; dessinerA(null, esc, api); }; });
    v.querySelectorAll('[data-v]').forEach(function (el) { el.onchange = function () { I.lignes[+el.dataset.v].v = el.value.trim(); }; });
    var go = v.querySelector('#im-go');
    if (go) go.onclick = function () {
      var sel = I.lignes.filter(function (x) { return x.on && String(x.v).trim(); });
      var lib = (d.jal || []).filter(function (x) { return String(x.j) === String(I.jalon); })[0];
      if (!sel.length || !window.confirm('Écrire ' + sel.length + ' valeur(s) dans ton suivi, bilan ' + (lib ? lib.l : I.jalon) + ', prélèvement du ' + I.date.split('-').reverse().join('/') + ' ?')) return;
      go.disabled = true;
      api({ a: 'sante_import', ecrire: true, jalon: parseInt(I.jalon, 10), date: I.date, labo: I.labo, lignes: sel.map(function (x) { return { m: x.m, v: x.v, u: x.u, ref: x.ref, lo: x.lo, hi: x.hi }; }) }).then(function (r) {
        if (!r || !r.ok) throw r;
        A.imp = null; toast(r.ecrit + ' valeur' + (r.ecrit > 1 ? 's ajoutées' : ' ajoutée') + ' dans ton suivi.'); A.charge = false; chargerA(esc, api);
      }).catch(function () { I.msg = 'Écriture impossible pour le moment : rien n’a été validé, tu peux réessayer.'; dessinerA(null, esc, api); });
    };
  }
  function lancerImport(files, esc, api) {
    files = [].concat(files); var pdf = /pdf/i.test(files[0].type || '') || /\.pdf$/i.test(files[0].name || '');
    A.imp = { lecture: true, txt: pdf ? 'Lecture du PDF…' : 'Préparation de la lecture des captures…', lignes: [], date: '', labo: '', jalon: '0' }; dessinerA(null, esc, api);
    (pdf ? lirePdfFichier(files[0]) : lireImages(files.slice(0, 10), function (n, t) { if (A.imp && A.imp.lecture) { A.imp.txt = 'Lecture de la capture ' + n + ' sur ' + t + '…'; dessinerA(null, esc, api); } })).then(function (lignes) {
      var r = lirePdfTexte(lignes), tous = (A.data && A.data.tous) || [];
      if (!r.lignes.length) { A.imp = { erreur: 'Aucun résultat reconnu dans ce document (image peu lisible ou format différent). Essaie des captures plus nettes.  Aucune donnée n’a été envoyée.' }; return dessinerA(null, esc, api); }
      r.lignes.forEach(function (x) { x.on = tous.indexOf(x.m) >= 0; });
      A.imp = { lecture: false, lignes: r.lignes, date: r.date, labo: r.labo ? r.labo.slice(0, 40) : '', jalon: propJalon(A.data || {}, r.date), etats: {}, msg: '' };
      dessinerA(null, esc, api); verifier(esc, api);
    }).catch(function () { A.imp = { erreur: 'Lecture impossible sur cet appareil (une connexion est nécessaire la première fois pour la lecture des captures). Aucune donnée n’a été envoyée.' }; dessinerA(null, esc, api); });
  }
  /* ----- Import par captures d'écran : lecture OCR sur le téléphone (rien n'est envoyé) ----- */
  function chargerOcr() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise(function (ok, ko) {
      var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      sc.onload = function () { ok(window.Tesseract); }; sc.onerror = function () { ko(new Error('ocr')); }; document.head.appendChild(sc);
    });
  }
  function lireImages(files, prog) {
    return chargerOcr().then(function (T) {
      return T.createWorker('fra', 1, { langPath: 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/fra/4.0.0_best_int' }).then(function (w) {
        var lignes = [], p = Promise.resolve();
        files.forEach(function (f, i) {
          p = p.then(function () { prog(i + 1, files.length); return w.recognize(f); }).then(function (r) {
            String((r.data && r.data.text) || '').split('\n').forEach(function (l) { if (l.trim()) lignes.push(l); });
          });
        });
        return p.then(function () { return w.terminate(); }).then(function () { return lignes; }, function (e) { try { w.terminate(); } catch (x) {} throw e; });
      });
    });
  }

  /* ---------- Outils : fiches de référence + calculateurs (conversion mathématique de quantités prescrites) ---------- */
  var CLE_O = 'nk_outils', O = { t: {}, g: {} }, OU = {};
  
  var st4 = document.createElement('style');
  st4.textContent = '.ou-l{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0}.ou-t{font-weight:700;margin-bottom:8px}' +
    '.ou-v{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:center}.ou-v b{display:block;font-size:17px}.ou-v small{opacity:.7;font-size:11px}' +
    '.ou-k{margin-top:8px;font-size:13px}.ou-k.ok{color:#3ddc84}.ou-k.ko{color:#ffb020}.ou-f{display:block;margin:12px 0 4px;font-size:13px;opacity:.8}' +
    '.ou-i{width:100%;min-height:44px;box-sizing:border-box;background:transparent;border:1px solid var(--line);border-radius:10px;color:var(--txt);padding:0 12px;font:inherit}' +
    '.ou-av{font-size:12px;opacity:.75;margin-top:10px}' +
    '.ou-v>div.ou-u,.ou-v>div.ou-ml,.ou-v>div.ou-ui,.ou-v>div.ou-mg{border:1px solid var(--line);border-radius:10px;padding:6px 2px}.ou-v>div.ou-u{--c:#34d399;border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c)}' +
    '.ou-v>div.ou-mg b{font-size:19px}.ou-ct{border-color:#83a9e3!important;background:color-mix(in srgb,#83a9e3 9%,var(--card))!important}.ou-cg{border-color:#bca2e8!important;background:color-mix(in srgb,#bca2e8 9%,var(--card))!important}.ou-ct h3{color:#83a9e3}.ou-cg h3{color:#bca2e8}.ph-doc{padding:10px!important;border:1px solid #f2c14e!important;box-shadow:0 0 16px rgba(242,193,78,.28);background:linear-gradient(135deg,rgba(242,193,78,.10),var(--card) 60%)}.ph-doc>summary{color:#f2c14e;font-weight:700;font-size:15px;min-height:44px;align-content:center}.ou-v>div[class] small{opacity:.9}.ou-l{display:block}summary.ou-t{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}summary.ou-t::-webkit-details-marker{display:none}summary.ou-t::after{content:"▾";color:var(--mut);font-size:13px}details.ou-l[open]>summary.ou-t::after{content:"▴"}details.ou-l:not([open])>summary.ou-t{margin-bottom:0}';
  document.head.appendChild(st4);
  function actifO() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'outils'; }
  function montrerOutils() {
    var b = document.querySelector('#tabs [data-t="outils"]'); if (!b) return;
    var oui = !!((P.data && P.data.ok && !P.data.absent) || (Q.data && Q.data.ok && !Q.data.absent));
    if (b.hidden === oui) b.hidden = !oui;
  }
  setInterval(montrerOutils, 1500);
  function nbO(s) { s = String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; }
  function fO(x, d) { return x.toFixed(d).replace('.', ','); }
  function ligneO(titre, vals, ctl) {
    return '<details class="ou-l" data-o="' + titre + '"' + (OU[titre] === false ? '' : ' open') + '><summary class="ou-t">' + titre + '</summary><div class="ou-v">' + vals.map(function (x) { var k = /^mg/i.test(x[0]) ? ' class="ou-mg"' : /U-?100|insuline/i.test(x[0]) ? ' class="ou-u"' : /^mL/i.test(x[0]) ? ' class="ou-ml"' : /^UI/i.test(x[0]) ? ' class="ou-ui"' : ''; return '<div' + k + '><b>' + x[1] + '</b><small>' + x[0] + '</small></div>'; }).join('') + '</div>' +
      (ctl ? '<div class="ou-k ' + (ctl === 'ok' ? 'ok' : 'ko') + '">' + (ctl === 'ok' ? '✓ Graduation entière sur seringue insuline' : '⚠ ' + ctl) + '</div>' : '') + '</details>';
  }
  function calcT() {
    var c = nbO(O.t.c), w = nbO(O.t.w);
    if (!(c > 0) || !(w > 0)) return '<p class="ph-aide">Renseigne la concentration et la quantité hebdomadaire prescrite pour voir la conversion.</p>';
    return [['Tous les jours', 7], ['Tous les 2 jours', 3.5], ['Deux fois par semaine', 2]].map(function (x) {
      var mg = w / x[1], ml = mg / c, u = ml * 100, ctl = u > 100 ? 'Capacité insuline dépassée' : (Math.abs(u - Math.round(u)) > 0.000001 ? 'Graduation non entière' : 'ok');
      return ligneO(x[0] + ' · ' + fO(x[1], x[1] % 1 ? 1 : 0) + ' prises/sem', [['mg / prise', fO(mg, 3)], ['mL (seringue 2 mL)', fO(ml, 3)], ['Insuline U-100', fO(u, 1) + ' U']], ctl);
    }).join('') + '<p class="ph-aide">Tous les 2 jours : moyenne de 7 prises sur 14 jours.</p>';
  }
  function calcG() {
    var fi = nbO(O.g.f), d = nbO(O.g.d), vol = nbO(O.g.v);
    if (!(fi === 36 || fi === 50) || !(d >= 2 && d <= 10 && d % 1 === 0) || !(vol >= 1 && vol <= 4)) return '<p class="ph-aide">Choisis la fiole (36 ou 50 UI), une quantité journalière entière de 2 à 10 UI et un volume de reconstitution de 1 à 4 mL.</p>';
    var w = d * 7;
    return '<p class="ph-aide">Quantité hebdomadaire : ' + w + ' UI</p>' + [['Une fois par jour', 7], ['Deux fois par jour', 14]].map(function (x) {
      var ml = w * vol / (fi * x[1]);
      return ligneO(x[0] + ' · ' + x[1] + ' prises/sem', [['UI / prise', fO(w / x[1], 2)], ['mL / prise', fO(ml, 4)], ['Repère U-100', fO(ml * 100, 2)]], '');
    }).join('');
  }
  function champO(esc, lib, id, val) {
    return '<label class="ou-f" for="' + id + '">' + lib + '</label><input class="ou-i" id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(String(val || '')) + '">';
  }
  function dessinerO(v, esc, api) {
    var h = boutonGuide('outils') + '<div class="tk-tete"><div><h1>Outils</h1><h2>Fiches et calculateurs</h2></div></div>' + blocDocs(esc);
    h += '<div class="card ou-ct"><h3>⚗️ Calculateur testo</h3><p class="ph-aide">Conversion mathématique de quantités prescrites.</p>' +
      champO(esc, 'Concentration (mg/mL)', 'ot-c', O.t.c) + champO(esc, 'Quantité hebdomadaire prescrite (mg)', 'ot-w', O.t.w) +
      '<div id="ot-r">' + calcT() + '</div></div>';
    h += '<div class="card ou-cg"><h3>⚗️ Calculateur GH</h3><p class="ph-aide">Conversion mathématique de quantités prescrites.</p>' +
      '<label class="ou-f" for="og-f">Quantité par fiole</label><select class="ou-i" id="og-f"><option value="">Choisir…</option><option value="36"' + (String(O.g.f) === '36' ? ' selected' : '') + '>36 UI</option><option value="50"' + (String(O.g.f) === '50' ? ' selected' : '') + '>50 UI</option></select>' +
      champO(esc, 'Quantité journalière prescrite (UI)', 'og-d', O.g.d) + champO(esc, 'Volume après reconstitution (mL)', 'og-v', O.g.v) +
      '<div id="og-r">' + calcG() + '</div></div>';
    h += '<p class="ou-av">Ces calculs convertissent uniquement des quantités déjà prescrites. Ils ne valident ni la posologie, ni la voie injectable, ni la sécurité du produit. En cas de doute, demande à ton médecin ou à ton pharmacien.</p>';
    v.innerHTML = h;
    var dd = v.querySelector('#ph-doc');
    if (dd) {
      dd.ontoggle = function () { P.docOuvert = dd.open; if (dd.open) chargerDocs(esc, api); };
      liaisonDocs(esc, api);
      if (P.docOuvert) chargerDocs(esc, api);
    }
    if (!v.__ouT) { v.__ouT = 1; v.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.o != null) OU[d.dataset.o] = d.open; }, true); }
    function maj() { var a = v.querySelector('#ot-r'), b = v.querySelector('#og-r'); if (a) a.innerHTML = calcT(); if (b) b.innerHTML = calcG(); ecrireCompte(CLE_O, O); }
    [['ot-c', 't', 'c'], ['ot-w', 't', 'w'], ['og-d', 'g', 'd'], ['og-v', 'g', 'v']].forEach(function (x) {
      var el = v.querySelector('#' + x[0]); if (el) el.oninput = function () { O[x[1]][x[2]] = el.value; maj(); };
    });
    var sf = v.querySelector('#og-f'); if (sf) sf.onchange = function () { O.g.f = sf.value; maj(); };
  }
  window.rendreOutils = function (v, api, esc) { dessinerO(v, esc, api); if(anticiper())chargerDocs(esc,api); };
  var initP = window.nkProtocoleInit;
  window.nkProtocoleInit = function (api, esc) { if (initP) initP(api, esc); window.nkSanteInit(api, esc); };
})();


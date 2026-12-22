/* Coach V5 — charte et modèles Instagram : une seule police (Montserrat), un seul univers (l’espace), une couleur par thème.
   Tout est dessiné sur l’appareil. Les textes viennent de modeles-instagram.js et des fiches Savoir. */
(function () {
  'use strict';
  const V = () => window.NK_V4, C = () => window.NK_CONTENU, D = () => window.NK_MODELES_DATA, W = 1080;
  const THEMES = {
    cosmos:['Bleu nuit','#A9C8F2','#1c4fa8','#0a2360'], bleu:['Bleu NEYKRA','#63A9FF','#0770F9','#0b3a8f'], ambre:['Ambre','#FFC776','#c9761a','#5b3410'],
    emeraude:['Émeraude','#6FE3C2','#128a74','#0b4a47'], violet:['Violet','#C3A8FF','#6a3fd6','#2d1c74'], rose:['Rose','#FFA6CF','#c43b83','#5c1a4c']
  };
  const FORMATS = { story:1920, post:1350 }, S = { vue:'stories', cat:'', logo:null, lib:null };
  { const i = new Image(); i.onload = () => { S.logo = i; }; i.src = 'neykra-blanc.png'; }

  /* ---------- Fond spatial : continu d’une page à l’autre ---------- */
  const fonds = new Map();
  function fond(g, th, H, i, n, photo) {
    const cle = [th,H,i,n].join('|'); let c = fonds.get(cle);
    if (!c) {
      const T = THEMES[th] || THEMES.cosmos, X = i * W, L = W * n; c = document.createElement('canvas'); c.width = W; c.height = H; const f = c.getContext('2d');
      let d = f.createLinearGradient(0,0,W * .35,H); d.addColorStop(0,'#030714'); d.addColorStop(.5,'#071232'); d.addColorStop(1,'#040a1f'); f.fillStyle = d; f.fillRect(0,0,W,H);
      let s = 11; const a = () => (s = (s * 16807) % 2147483647) / 2147483647, halo = (x,y,r,col,o) => { if (x + r < X || x - r > X + W) return; const q = f.createRadialGradient(x - X,y,0,x - X,y,r); q.addColorStop(0,col); q.addColorStop(1,col + '00'); f.globalAlpha = o; f.fillStyle = q; f.fillRect(0,0,W,H); };
      f.globalCompositeOperation = 'lighter';
      for (let k = 0; k < n * 2; k++) halo(a() * L,H * (.1 + a() * .75),420 + a() * 480,k % 2 ? T[3] : T[2],k % 2 ? .6 : (th === 'bleu' ? .17 : .24));
      halo(W * .85,H * .06,620,T[2],.36); halo(L - W * .2,H * .9,700,T[3],.7); for (let k = 0; k < n; k++) halo(k * W + W * .5,H * 1.02,560,T[2],.3);
      f.globalCompositeOperation = 'source-over';
      for (let k = 0; k < n * 260; k++) { const x = a() * L, y = a() * H, r = .5 + a() * a() * 2.2, o = (y > H * .16 && y < H * .82 ? .08 : .14) + a() * (y > H * .16 && y < H * .82 ? .34 : .62); if (x < X - 4 || x > X + W + 4) continue; f.globalAlpha = o; f.fillStyle = a() > .82 ? T[1] : '#fff'; f.beginPath(); f.arc(x - X,y,r,0,7); f.fill(); }
      for (let k = 0; k < n * 7; k++) { const x = a() * L, z = a(), y = z < .5 ? H * (.015 + z * .2) : H * (.83 + (z - .5) * .16), r = 9 + a() * 17; if (H > 1500 ? Math.abs(y - 1650) < 75 || Math.abs(y - 255) < 60 : y > 50 && y < 150) continue; if (x < X - 30 || x > X + W + 30) continue; const q = f.createRadialGradient(x - X,y,0,x - X,y,r); q.addColorStop(0,'#fff'); q.addColorStop(.18,T[1] + 'aa'); q.addColorStop(1,T[1] + '00'); f.globalAlpha = .75; f.fillStyle = q; f.beginPath(); f.arc(x - X,y,r,0,7); f.fill(); f.strokeStyle = '#ffffff'; f.lineWidth = 1.3; f.globalAlpha = .5; f.beginPath(); f.moveTo(x - X - r,y); f.lineTo(x - X + r,y); f.moveTo(x - X,y - r); f.lineTo(x - X,y + r); f.stroke(); }
      // Horizon de planète : un seul arc, qui traverse tout le carrousel.
      const fl = H > 1500 ? 95 : 55, R = Math.max(1700,L * L / (8 * fl)), cx = L / 2 - X, som = H - (H > 1500 ? 175 : 172), cy = som + R;
      f.globalAlpha = 1; f.save(); f.beginPath(); f.arc(cx,cy,R,0,7); f.clip(); d = f.createLinearGradient(0,som,0,som + 330); d.addColorStop(0,T[3]); d.addColorStop(.35,'#050b20'); d.addColorStop(1,'#030612'); f.fillStyle = d; f.fillRect(0,som - 5,W,H); f.restore();
      [[60,.05],[30,.1],[13,.22],[4,.95]].forEach(([l,o]) => { f.globalAlpha = o; f.strokeStyle = l < 6 ? T[1] : T[2]; f.lineWidth = l; f.beginPath(); f.arc(cx,cy,R,0,7); f.stroke(); });
      f.globalAlpha = 1; fonds.set(cle,c); if (fonds.size > 40) fonds.delete(fonds.keys().next().value);
    }
    if (photo) {
      const r = Math.max(W / photo.naturalWidth,H / photo.naturalHeight), w = photo.naturalWidth * r, h = photo.naturalHeight * r; g.drawImage(photo,(W - w) / 2,(H - h) / 2,w,h);
      let d = g.createLinearGradient(0,0,0,H); d.addColorStop(0,'rgba(3,7,20,.72)'); d.addColorStop(.35,'rgba(3,7,20,.35)'); d.addColorStop(1,'rgba(3,7,20,.93)'); g.fillStyle = d; g.fillRect(0,0,W,H);
    } else g.drawImage(c,0,0);
  }

  /* Constellations : un dessin par thème, tracé avec des étoiles. */
  const FIGURES = {
    muscle:[[-1,-.42],[-1,.42],[-.68,-.68],[-.68,.68],[-.68,0],[.68,0],[.68,-.68],[.68,.68],[1,-.42],[1,.42]], muscleL:[[0,1],[0,2],[1,3],[2,4],[4,3],[4,5],[6,5],[5,7],[6,8],[7,9],[8,9]],
    transfo:[[0,-1],[.34,-.45],[.62,.08],[.5,.62],[0,.95],[-.5,.62],[-.62,.1],[-.32,-.12],[-.18,-.6],[.02,.12],[.24,.5],[0,.74],[-.24,.5]], transfoL:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],[9,10],[10,11],[11,12],[12,9]],
    gras:[[0,-.92],[0,.8],[-.42,.8],[.42,.8],[-.82,-.62],[.82,-.42],[-1.08,.12],[-.56,.12],[.56,.32],[1.08,.32],[0,-.52]], grasL:[[0,10],[10,1],[2,1],[1,3],[4,10],[10,5],[4,6],[4,7],[6,7],[5,8],[5,9],[8,9]],
    exos:[[0,-.85],[-1.1,-.5],[-.55,-.5],[0,-.5],[.55,-.5],[1.1,-.5],[0,.18],[-.5,.32],[-.38,.95],[.5,.32],[.38,.95],[-1.1,-.82],[-1.1,-.18],[1.1,-.82],[1.1,-.18],[-.3,-.12],[.3,-.12]], exosL:[[0,3],[1,2],[2,3],[3,4],[4,5],[3,6],[6,7],[7,8],[6,9],[9,10],[11,1],[1,12],[13,5],[5,14],[2,15],[15,3],[4,16],[16,3]],
    mental:[[-1.1,.8],[-.42,-.15],[-.16,.2],[.3,-.62],[1.1,.8],[.3,-1.05],[.66,-.92],[.3,-.8],[-.6,.35],[.62,.18]], mentalL:[[0,8],[8,1],[1,2],[2,3],[3,9],[9,4],[4,0],[3,7],[7,5],[5,6],[6,7]]
  };
  function constellation(g, cat, x, y, t, A) {
    const P = FIGURES[cat]; if (!P) return; const pt = p => [x + p[0] * t,y + p[1] * t]; g.save(); g.lineCap = 'round';
    FIGURES[cat + 'L'].forEach(([a,b]) => { const [u,v] = [pt(P[a]),pt(P[b])]; g.globalAlpha = .14; g.strokeStyle = A; g.lineWidth = t * .06; g.beginPath(); g.moveTo(...u); g.lineTo(...v); g.stroke(); g.globalAlpha = .75; g.lineWidth = 2.2; g.stroke(); });
    P.forEach((p,i) => { const [u,v] = pt(p), r = t * (i % 3 ? .1 : .15), q = g.createRadialGradient(u,v,0,u,v,r); q.addColorStop(0,'#fff'); q.addColorStop(.25,A); q.addColorStop(1,A + '00'); g.globalAlpha = .95; g.fillStyle = q; g.beginPath(); g.arc(u,v,r,0,7); g.fill(); }); g.restore();
  }

  /* ---------- Typographie ---------- */
  const police = (g,s,w) => { g.font = (w || 800) + ' ' + s + 'px Montserrat, Manrope, system-ui, sans-serif'; };
  const propre = t => String(t ?? '').replace(/ \/ /g,'\u00a0/\u00a0').replace(/ ([?!:;»%€])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (\d{3})/g,'$1\u00a0$2');
  // Texte riche : *mot* en couleur. Renvoie la hauteur occupée.
  function texte(g, t, o, muet) {
    const w = o.graisse || 800, inter = o.inter || 1.16; let s = o.taille, L;
    const mise = () => { police(g,s,w); let fort = false; L = []; propre(t).split('\n').forEach(par => { let l = { m:[], w:0 }; par.split(/[ \t]+/).forEach(mot => { const bouts = []; mot.split(/(\*)/).forEach(b => { if (b === '*') fort = !fort; else if (b) bouts.push([b,fort]); }); if (!bouts.length) return; const n = bouts.reduce((x,b) => x + g.measureText(b[0]).width,0), e = g.measureText(' ').width; if (l.m.length && l.w + e + n > o.max) { L.push(l); l = { m:[], w:0 }; } l.m.push({ b:bouts, x:l.m.length ? l.w + e : 0 }); l.w = l.m.at(-1).x + n; }); L.push(l); }); return L.length * s * inter; };
    while (mise() > (o.haut || 1e9) || L.some(l => l.w > o.max + 1)) { s -= 2; if (s < 22) break; }
    const h = L.length * s * inter; if (muet) return h;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    L.forEach((l,i) => { const x0 = o.align === 'center' ? o.x - l.w / 2 : o.x; l.m.forEach(m => { let x = x0 + m.x; m.b.forEach(([b,f]) => { g.fillStyle = f ? o.accent : o.couleur || '#fff'; g.fillText(b,x,o.y + i * s * inter + s * (.74 + (inter - 1) / 2) + s * .1); x += g.measureText(b).width; }); }); });
    return h;
  }
  function etiquette(g, t, x, y, col, align) { police(g,27,700); const e = 6, L = [...t.toLocaleUpperCase('fr')], w = L.reduce((n,c) => n + g.measureText(c).width + e,-e); let X = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; g.textAlign = 'left'; g.fillStyle = col; L.forEach(c => { g.fillText(c,X,y); X += g.measureText(c).width + e; }); return w; }
  const boite = (g,x,y,w,h,f,b,r) => { g.beginPath(); g.roundRect(x,y,w,h,r || 34); g.fillStyle = f; g.fill(); if (b) { g.strokeStyle = b; g.lineWidth = 2.5; g.stroke(); } };
  const coche = (g,x,y,r,oui) => { g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle = oui ? '#2ea77d' : '#d9485f'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * .2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (oui) { g.moveTo(x - r * .42,y + r * .04); g.lineTo(x - r * .1,y + r * .36); g.lineTo(x + r * .46,y - r * .32); } else { const k = r * .34; g.moveTo(x - k,y - k); g.lineTo(x + k,y + k); g.moveTo(x + k,y - k); g.lineTo(x - k,y + k); } g.stroke(); };

  /* ---------- Pages ----------
     Chaque page est mesurée puis centrée dans la zone sûre. Story : rien d’important au-dessus de 250 px ni sous 1 590 px. */
  function blocs(g, p, A, Lg, Hd, doc, story) {
    const b = [], ajout = (h,f,apres) => b.push({ h, f, apres:apres ?? 44 }), T = (t,taille,haut,o) => { const z = { max:Lg, taille, haut, accent:A, ...o }, h = texte(g,t,z,true); return { h, f:(x,y) => texte(g,t,{ ...z, x, y }) }; };
    const titre = (t,s,h) => { if (!t) return; const z = T(t,s,h || Hd * .4); ajout(z.h,z.f,46); }, corps = (t,s) => { if (!t) return; const z = T(t,s || 47,Hd * .5,{ graisse:500, inter:1.42, couleur:'#dfe8f7' }); ajout(z.h,z.f,40); };
    const k = p.k;
    if (k === 'couverture') { const z = T(p.t,story ? 118 : 112,Hd * .62,{ inter:1.08 }); ajout(z.h,z.f,50); ajout(9,(x,y) => { g.fillStyle = A; g.beginPath(); g.roundRect(x,y,130,9,5); g.fill(); },46); if (p.x) { const c = T(p.x,48,Hd * .26,{ graisse:600, inter:1.36, couleur:'#dfe8f7' }); ajout(c.h,c.f); } }
    else if (k === 't') { if (!p.t) ajout(9,(x,y) => { g.fillStyle = A; g.beginPath(); g.roundRect(x,y,130,9,5); g.fill(); },48); titre(p.t,story ? 98 : 84); corps(p.x,p.t ? story ? 52 : 48 : 58); }
    else if (k === 'n') { const z = T('*' + String(p.t).replace(/\*/g,'') + '*',210,Hd * .34,{ inter:1.05 }); ajout(z.h,z.f,34); corps(p.x,story ? 56 : 52); }
    else if (k === 'l' || k === 'e') {
      titre(p.t,story ? 82 : 74,Hd * .28); const it = (p.i || []).filter(x => String(x).trim()), reste = Hd - b.reduce((n,x) => n + x.h + x.apres,0), max = Math.min(178,(reste - (it.length - 1) * 20) / Math.max(1,it.length));
      it.forEach((t,i) => { const o = { max:Lg - 168, taille:46, haut:max - 40, graisse:600, inter:1.24, accent:A }, h = Math.max(Math.min(112,max),texte(g,t,o,true) + 44); ajout(h,(x,y) => { boite(g,x,y,Lg,h,'rgba(255,255,255,.075)','rgba(255,255,255,.14)',30); if (k === 'e') { g.beginPath(); g.arc(x + 66,y + h / 2,33,0,7); g.fillStyle = A; g.fill(); police(g,36,800); g.textAlign = 'center'; g.fillStyle = '#061029'; g.fillText(String(i + 1),x + 66,y + h / 2 + 13); } else { g.save(); g.translate(x + 64,y + h / 2); g.rotate(Math.PI / 4); g.fillStyle = A; g.fillRect(-11,-11,22,22); g.restore(); } const e = texte(g,t,o,true); texte(g,t,{ ...o, x:x + 128, y:y + (h - e) / 2 }); },20); });
    } else if (k === 'x') {
      titre(p.t,story ? 82 : 72,Hd * .26); [[p.f,false],[p.v,true]].forEach(([t,oui]) => { const o = { max:Lg - 190, taille:52, haut:Hd * .27, graisse:oui ? 700 : 600, inter:1.28, accent:A, couleur:oui ? '#fff' : '#ecd3da' }, e = texte(g,t,o,true), h = Math.max(170,e + 84); ajout(h,(x,y) => { boite(g,x,y,Lg,h,oui ? 'rgba(46,167,125,.2)' : 'rgba(217,72,95,.16)',oui ? '#4cc79b' : '#d9485f88'); coche(g,x + 82,y + h / 2,38,oui); texte(g,t,{ ...o, x:x + 156, y:y + (h - e) / 2 }); },30); });
    } else if (k === 'c') {
      titre(p.t,story ? 82 : 72,Hd * .26); const l = (Lg - 30) / 2, col = [p.a,p.b].map(c => { const it = (c?.[1] || []).filter(Boolean), th = texte(g,c?.[0] || '',{ max:l - 70, taille:46, haut:120, inter:1.12 },true), hs = it.map(t => texte(g,t,{ max:l - 70, taille:41, haut:200, graisse:500, inter:1.28 },true)); return { n:c?.[0] || '', it, th, hs, h:th + 128 + hs.reduce((n,x) => n + x + 30,0) }; }), h = Math.max(...col.map(c => c.h));
      ajout(h,(x,y) => col.forEach((c,i) => { const X = x + i * (l + 30); boite(g,X,y,l,h,i ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.055)',i ? A : 'rgba(255,255,255,.16)'); texte(g,i ? '*' + c.n + '*' : c.n,{ x:X + 36, y:y + 42, max:l - 70, taille:46, haut:120, inter:1.12, accent:A }); let Y = y + 42 + c.th + 26; g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X + 36,Y,l - 72,2); Y += 32; c.it.forEach((t,j) => { texte(g,t,{ x:X + 36, y:Y, max:l - 70, taille:41, haut:200, graisse:500, inter:1.28, couleur:'#e6edf9', accent:A }); Y += c.hs[j] + 30; }); }));
    } else if (k === 'o' || k === 's') { titre(p.t,story ? 96 : 84,Hd * .46); corps(p.x,48); if (!doc.sansPlace) ajout(290,(x,y) => { if (doc.apercu) { g.save(); g.setLineDash([16,14]); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x + 40,y,Lg - 80,270,36); g.stroke(); g.restore(); police(g,38,700); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(k === 'o' ? 'Pose ici le sticker Questions' : 'Pose ici le sticker Sondage',x + Lg / 2,y + 122); police(g,34,500); g.fillStyle = '#c9d8ef'; g.fillText(k === 'o' ? 'Cette zone reste vide sur l’image' : (p.i || []).join('  /  '),x + Lg / 2,y + 176,Lg - 140); } }); }
    else if (k === 'quiz') { titre(p.t,68,Hd * .34); const it = (p.i || []).filter(t => t.trim()), reste = Hd - b.reduce((n,x) => n + x.h + x.apres,0), h = Math.min(150,reste / Math.max(1,it.length) - 22); if (p.sticker) ajout(300,(x,y) => { if (doc.apercu) { g.save(); g.setLineDash([16,14]); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x + 40,y,Lg - 80,280,36); g.stroke(); g.restore(); police(g,38,700); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('Pose ici le sticker Quiz',x + Lg / 2,y + 152); } }); else it.forEach((t,i) => ajout(h,(x,y) => { boite(g,x,y,Lg,h,'rgba(255,255,255,.09)','rgba(255,255,255,.2)',30); g.beginPath(); g.arc(x + 74,y + h / 2,35,0,7); g.fillStyle = A; g.fill(); police(g,36,800); g.textAlign = 'center'; g.fillStyle = '#061029'; g.fillText('ABCDEF'[i],x + 74,y + h / 2 + 13); const o = { max:Lg - 180, taille:43, haut:h - 26, graisse:600, inter:1.2, accent:A }, e = texte(g,t,o,true); texte(g,t,{ ...o, x:x + 138, y:y + (h - e) / 2 }); },22)); }
    else if (k === 'reponse') { titre(p.t,52,Hd * .2); const o = { max:Lg - 190, taille:54, haut:190, graisse:800, inter:1.2, accent:A }, e = texte(g,p.r || '',o,true), h = Math.max(150,e + 72); ajout(h,(x,y) => { boite(g,x,y,Lg,h,'rgba(46,167,125,.3)','#4cc79b'); coche(g,x + 80,y + h / 2,36,true); texte(g,p.r || '',{ ...o, x:x + 150, y:y + (h - e) / 2 }); },44); corps(p.x,43); }
    else if (k === 'citation') { ajout(100,(x,y) => { police(g,230,800); g.textAlign = 'left'; g.fillStyle = A; g.fillText('“',x - 12,y + 165); },20); const z = T(p.t,story ? 86 : 76,Hd * .72,{ inter:1.2 }); ajout(z.h,z.f); }
    else if (k === 'avis') { const o = { max:Lg - 120, taille:52, haut:Hd * .66, graisse:500, inter:1.42, accent:A }, e = texte(g,p.x || 'Le message de ton client ici.',o,true), h = e + 200; ajout(h,(x,y) => { boite(g,x,y,Lg,h,'rgba(255,255,255,.09)','rgba(255,255,255,.2)',44); police(g,150,800); g.textAlign = 'left'; g.fillStyle = A; g.fillText('“',x + 52,y + 142); texte(g,p.x || 'Le message de ton client ici.',{ ...o, x:x + 60, y:y + 122 }); },40); if (p.t) { const z = T('*' + p.t + '*',50,80); ajout(z.h,z.f); } }
    else if (k === 'cta') {
      titre(p.t,story ? 104 : 92,Hd * .46); corps(p.x,50); const mot = /«\s*([^»]+?)\s*»/.exec(p.x || '')?.[1];
      if (mot) ajout(140,(x,y) => { police(g,56,800); const l = Math.min(Lg,g.measureText(mot).width + 150); boite(g,x,y,l,130,A,null,65); g.textAlign = 'center'; g.fillStyle = '#061029'; g.fillText(mot,x + l / 2,y + 85,l - 60); });
    }
    return b;
  }
  function dessiner(cv, doc, i, ech) {
    const p = doc.pages[i], story = doc.format === 'story', H = FORMATS[doc.format], T = THEMES[doc.theme] || THEMES.cosmos, A = T[1], n = doc.pages.length, k = ech || 1;
    cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d'); g.scale(k,k); g.imageSmoothingQuality = 'high';
    fond(g,doc.theme,H,i,n,p.photo || (i ? null : doc.photo));
    const X = 84, Lg = W - 168, haut = story ? 330 : 190, bas = story ? 1570 : H - 215;
    if (S.logo) { const l = story ? 300 : 230, h = l * S.logo.naturalHeight / S.logo.naturalWidth; if (story) g.drawImage(S.logo,(W - l) / 2,250 - h / 2,l,h); else g.drawImage(S.logo,X,96 - h / 2,l,h); }
    const cat = doc.etiquette || D().categories[doc.cat]?.nom || ''; if (cat && !story) etiquette(g,cat,W - X,107,A,'right');
    let zone = bas - haut; const y0 = haut + (story && cat ? 66 : 0); if (story && cat) { etiquette(g,cat,X,haut + 24,A); zone -= 66; }
    let b = blocs(g,p,A,Lg,zone,doc,story), h = b.reduce((s,x,j) => s + x.h + (j < b.length - 1 ? x.apres : 0),0);
    if (h > zone + 4) { const z = Math.max(.72,zone / h); b = blocs(g,p,A,Lg,zone * z,doc,story); h = b.reduce((s,x,j) => s + x.h + (j < b.length - 1 ? x.apres : 0),0); }
    let y = y0 + Math.max(0,(zone - h) * (p.k === 'couverture' ? .72 : story ? .5 : .47)); const vide = y - y0; if (/^(couverture|t|n|cta|citation|o)$/.test(p.k) && !p.photo && vide > 175 && (p.k === 'couverture' || story)) { const t = Math.min(story ? 165 : 150,(vide - 40) / 2.1); constellation(g,doc.cat,W - X - t * 1.12,y - 30 - t,t,A); }
    b.forEach(x => { x.f(X,y); y += x.h + x.apres; });
    // Pied : compte, progression, invitation à glisser.
    const yb = story ? 1655 : H - 68; police(g,30,700); g.textAlign = 'left'; g.fillStyle = '#fff'; if (story) { g.textAlign = 'center'; g.fillText('@neykra_coaching',W / 2,yb); }
    else { g.fillText('@neykra_coaching',X,yb + 10); if (n > 1) { const e = 24, l = (n - 1) * e + 26; let x = W - X - l; for (let j = 0; j < n; j++) { const a = j === i, w = a ? 40 : 12; g.beginPath(); g.roundRect(x,yb - 6,w,12,6); g.fillStyle = a ? A : 'rgba(255,255,255,.38)'; g.fill(); x += w + 12; } if (!i) { police(g,32,800); g.textAlign = 'right'; g.fillStyle = A; g.fillText('Glisse  →',W - X,yb - 135); } } }
    return h <= zone + 60;
  }

  /* ---------- Documents ---------- */
  const page = a => { const [k,t] = a; return k === 'l' || k === 'e' ? { k, t, i:a[2].slice() } : k === 'x' ? { k, t, f:a[2], v:a[3] } : k === 'c' ? { k, t, a:[a[2][0],a[2][1].slice()], b:[a[3][0],a[3][1].slice()] } : k === 's' ? { k, t, i:a[2].slice() } : { k, t, x:a[2] || '' }; };
  const catDe = r => ({ Nutrition:'gras', 'Entraînement':'muscle', 'Matériel':'exos', Mindset:'mental', Corps:'transfo', Sommeil:'mental' })[r] || 'transfo';
  function finCarrousel(cat, mot) { return { k:'cta', t:'Commente *« ' + mot + ' »*', x:'Je t’envoie en message privé ' + D().categories[cat].cadeau + '.\nEt enregistre ce post pour y revenir.' }; }
  function duCarrousel(c) { const K = D().categories[c.cat]; return { id:c.id, cat:c.cat, theme:K.theme, format:'post', nom:c.t.replace(/\*/g,''), pages:[{ k:'couverture', t:c.t, x:c.s },...c.p.map(page),finCarrousel(c.cat,c.mot || K.mot)] }; }
  const deLaStory = (s,i) => ({ id:'s-' + s[0] + '-' + i, cat:s[0], theme:D().categories[s[0]].theme, format:'story', nom:String(s[2]).replace(/\*/g,''), pages:[page(s.slice(1))] });
  const deLaSequence = q => ({ id:q.id, cat:q.cat, theme:D().categories[q.cat].theme, format:'story', nom:q.t, pages:q.p.map(page) });
  // Fiche Savoir : un paragraphe par page, coupé aux phrases. Aucun texte inventé, aucune phrase tronquée.
  function deLaFiche(f) {
    const cat = catDe(f.r), P = (f.p || []).filter(Boolean), pages = []; P.forEach(t => { const m = /^([^:.]{4,42})\s?:\s(.+)$/s.exec(t), corps = m ? m[2] : t, ti = m ? m[1] : ''; const ph = corps.match(/[^.!?…]+[.!?…]+(\s|$)|[^.!?…]+$/g) || [corps]; let c = ''; const L = []; ph.forEach(x => { if (c && (c + x).length > 250) { L.push(c.trim()); c = x; } else c += x; }); if (c.trim()) L.push(c.trim()); L.forEach((x,i) => pages.push({ k:'t', t:i ? '' : ti, x:x[0].toLocaleUpperCase('fr') + x.slice(1) })); });
    return { id:'f-' + f.id, cat, etiquette:f.r, theme:D().categories[cat].theme, format:'post', nom:f.t, pages:[{ k:'couverture', t:f.t, x:'' },...pages.slice(0,8),finCarrousel(cat,D().categories[cat].mot)] };
  }
  const nu = t => String(t || '').replace(/\*/g,'').trim();
  function phrases(p) { return p.k === 'l' || p.k === 'e' ? nu(p.t) + ' :\n' + p.i.map((x,i) => (p.k === 'e' ? i + 1 + '. ' : '• ') + nu(x)).join('\n') : p.k === 'x' ? nu(p.t) + '\n✕ ' + nu(p.f) + '\n✓ ' + nu(p.v) : p.k === 'c' ? nu(p.t) + '\n' + [p.a,p.b].map(c => nu(c[0]) + ' : ' + c[1].join(', ')).join('\n') : p.k === 'n' ? nu(p.t) + ' ' + nu(p.x) : [nu(p.t),nu(p.x)].filter(Boolean).join('\n'); }
  function legende(d) { const K = D().categories[d.cat], c = d.pages.slice(1,-1).filter(p => p.t).slice(0,6).map(p => '→ ' + (p.k === 'n' ? nu(p.t) + ' ' + nu(p.x).split(/[.:]/)[0] : nu(p.t))); return nu(d.pages[0].t) + '\n\n' + (nu(d.pages[0].x) ? nu(d.pages[0].x) + '\n\n' : '') + c.join('\n') + '\n\nCommente « ' + K.mot + ' » : je t’envoie ' + K.cadeau + ' 📩\nEnregistre ce post pour y revenir 📌\n\n' + K.tags; }
  function script(d) { const n = d.pages.length; return 'ACCROCHE (3 secondes, face caméra)\n' + nu(d.pages[0].t) + '\n\n' + d.pages.slice(1,n - 1).map((p,i) => 'POINT ' + (i + 1) + '\n' + phrases(p).replace(/^\d+\. /,'')).join('\n\n') + '\n\nFIN\nCommente « ' + D().categories[d.cat].mot + ' » et je t’envoie ' + D().categories[d.cat].cadeau + '.'; }
  const fichier = (d,i) => new Promise(ok => { const c = document.createElement('canvas'), a = d.apercu; d.apercu = false; dessiner(c,d,i); d.apercu = a; c.toBlob(b => ok(new File([b],'neykra-' + d.id + (d.pages.length > 1 ? '-' + String(i + 1).padStart(2,'0') : '') + '.jpg',{ type:'image/jpeg' })),'image/jpeg',.93); });
  const polices = () => Promise.race([Promise.all([500,600,700,800].map(w => document.fonts.load(w + ' 40px Montserrat','Aéà'))).catch(() => {}),new Promise(ok => setTimeout(ok,2500))]);
  async function copier(t, m) { try { await navigator.clipboard.writeText(t); V().toast(m); } catch (_) { V().feuille({ titre:'À copier', famille:'contenu', corps:'<textarea rows="12" readonly>' + V().esc(t) + '</textarea>' }); } }

  /* ---------- Éditeur ---------- */
  const NOMS = { t:'Titre et texte', n:'Grand chiffre', l:'Liste', e:'Étapes', x:'Idée reçue / réalité', c:'Comparaison', o:'Question ouverte', s:'Sondage', cta:'Appel à l’action', citation:'Phrase' };
  function editer(origine) {
    const d = structuredClone({ ...origine, photo:null }); d.apercu = true; let i = 0, prets = [], tour = 0, tempo;
    const esc = V().esc, dlg = document.createElement('dialog'); dlg.className = 'v4-feuille v5-editeur'; dlg.dataset.famille = 'contenu'; dlg.setAttribute('aria-label','Modifier : ' + d.nom);
    dlg.innerHTML = '<form><header><div><h2>' + esc(D().categories[d.cat]?.nom || 'Modèle') + '</h2><p data-n></p></div><button type="button" class="v4-x" aria-label="Fermer">✕</button></header><div class="v5-scene"><button type="button" data-v="-1" aria-label="Page précédente">‹</button><canvas></canvas><button type="button" data-v="1" aria-label="Page suivante">›</button></div><p class="v4-note" data-serre hidden>Texte long : raccourcis-le pour qu’il reste lisible.</p>' +
      '<div class="v5-env"><button type="button" class="v4-b plein" data-env>Partager</button><button type="button" class="v4-b" data-leg>Légende</button></div><p class="v4-erreur" role="alert"></p><div data-ch></div><div class="v5-theme" role="group" aria-label="Couleur"></div><div class="v4-actions"><button type="button" class="v4-b" data-photo>Photo en fond</button><button type="button" class="v4-b" data-fo></button></div><input type="file" accept="image/*" hidden><div class="v4-actions" data-pg></div><button type="button" class="v4-lien" data-rep>Copier la réponse à envoyer en privé</button><button type="button" class="v4-lien" data-script>Lire en version Reel</button><button type="button" class="v4-lien" data-fait></button></form>';
    const $ = s => dlg.querySelector(s), cv = $('canvas'), err = t => { $('.v4-erreur').textContent = t || ''; };
    const rendre = () => { if (!dlg.isConnected) return; $('[data-serre]').hidden = dessiner(cv,d,i,.62); clearTimeout(tempo); prets = []; const t = ++tour; $('[data-env]').textContent = d.pages.length > 1 ? 'Partager les ' + d.pages.length + ' images' : 'Partager';
      // Images prêtes avant le toucher : iOS refuse le partage si elles se calculent après.
      tempo = setTimeout(async () => { const l = []; for (let k = 0; k < d.pages.length; k++) { l.push(await fichier(d,k)); if (t !== tour) return; } prets = l; err(); },350); };
    const champ = (k,l,n,v) => '<label>' + l + '<textarea data-k="' + k + '" rows="' + n + '" maxlength="700">' + esc(v || '') + '</textarea></label>', lignes = v => String(v).split('\n').map(x => x.trim()).filter(Boolean);
    function champs() {
      const p = d.pages[i], n = d.pages.length, k = p.k; $('[data-n]').textContent = n > 1 ? 'Page ' + (i + 1) + ' sur ' + n : d.nom; dlg.querySelectorAll('[data-v]').forEach(b => { b.hidden = n < 2; b.disabled = b.dataset.v < 0 ? !i : i === n - 1; });
      let h = '<p class="v4-note">Un mot entre *étoiles* passe en couleur.</p>' + champ('t',k === 'n' ? 'Chiffre' : k === 'citation' ? 'Phrase' : 'Titre',2,p.t);
      if (/^(l|e|s)$/.test(k)) h += champ('i',k === 's' ? 'Réponses à taper dans le sticker, une par ligne' : 'Points, un par ligne',Math.max(3,p.i.length),p.i.join('\n')); else if (k === 'x') h += champ('f','Idée reçue',2,p.f) + champ('v','Réalité',2,p.v); else if (k === 'c') h += '<div class="v4-duo">' + champ('a','Colonne 1 (titre puis points)',4,[p.a[0],...p.a[1]].join('\n')) + champ('b','Colonne 2',4,[p.b[0],...p.b[1]].join('\n')) + '</div>'; else if (k !== 'citation') h += champ('x','Texte',3,p.x);
      $('[data-ch]').innerHTML = h; dlg.querySelectorAll('[data-k]').forEach(z => { z.oninput = () => { const c = z.dataset.k, l = lignes(z.value); if (c === 'i') p.i = l; else if (c === 'a' || c === 'b') p[c] = [l[0] || '',l.slice(1)]; else p[c] = z.value; rendre(); }; });
      $('.v5-theme').innerHTML = Object.entries(THEMES).map(([c,t]) => '<button type="button" data-th="' + c + '" aria-label="' + t[0] + '" aria-pressed="' + (c === d.theme) + '" style="--c1:' + t[1] + ';--c2:' + t[3] + '"></button>').join(''); dlg.querySelectorAll('[data-th]').forEach(b => { b.onclick = () => { d.theme = b.dataset.th; champs(); rendre(); }; });
      $('[data-photo]').textContent = p.photo ? 'Retirer la photo' : 'Photo en fond'; $('[data-fo]').textContent = d.format === 'post' ? 'Passer en story' : 'Passer en post';
      $('[data-pg]').innerHTML = '<button type="button" class="v4-b" data-plus>＋ Page</button>' + (n > 1 ? '<button type="button" class="v4-b" data-moins>Retirer cette page</button>' : '');
      $('[data-plus]').onclick = () => V8(() => { champs(); rendre(); }); if ($('[data-moins]')) $('[data-moins]').onclick = () => { d.pages.splice(i,1); i = Math.min(i,d.pages.length - 1); champs(); rendre(); };
      const vu = C()?.etat().vus[d.id]; $('[data-fait]').textContent = vu ? 'Déjà publié. Remettre à faire' : 'Marquer comme publié'; $('[data-script]').hidden = d.pages.length < 3;
    }
    // Choix du type de page, dans l’éditeur lui-même : une seconde fenêtre fermerait celle-ci.
    function V8(fini) { const z = $('[data-pg]'); z.innerHTML = '<div class="v5-types">' + Object.entries(NOMS).map(([k,n]) => '<button type="button" data-t="' + k + '">' + n + '</button>').join('') + '</div>'; z.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { const k = b.dataset.t, p = { k, t:k === 'n' ? '100 %' : 'Ton *titre*' }; if (/^(l|e)$/.test(k)) p.i = ['Premier point','Deuxième point','Troisième point']; else if (k === 's') p.i = ['Oui','Non']; else if (k === 'x') { p.f = 'Ce qu’on croit.'; p.v = 'Ce qui est vrai.'; } else if (k === 'c') { p.a = ['Avant',['Point 1','Point 2']]; p.b = ['Après',['Point 1','Point 2']]; } else p.x = 'Ton texte.'; d.pages.splice(i + 1,0,p); i++; fini(); }; }); }
    const aller = n => { i = Math.max(0,Math.min(d.pages.length - 1,i + n)); champs(); $('[data-serre]').hidden = dessiner(cv,d,i,.62); };
    dlg.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => aller(Number(b.dataset.v)); });
    let x0 = null; cv.onpointerdown = e => { x0 = e.clientX; }; cv.onpointerup = e => { if (x0 != null && Math.abs(e.clientX - x0) > 40) aller(e.clientX < x0 ? 1 : -1); x0 = null; }; cv.onpointercancel = () => { x0 = null; };
    const fi = $('input[type=file]'); $('[data-photo]').onclick = () => { if (d.pages[i].photo) { d.pages[i].photo = null; champs(); rendre(); } else fi.click(); }; fi.onchange = () => { const x = fi.files[0]; fi.value = ''; if (!x) return; const im = new Image(), u = URL.createObjectURL(x); im.onload = () => { d.pages[i].photo = im; URL.revokeObjectURL(u); champs(); rendre(); }; im.onerror = () => err('Photo illisible.'); im.src = u; };
    $('[data-fo]').onclick = () => { d.format = d.format === 'post' ? 'story' : 'post'; champs(); rendre(); };
    $('[data-env]').onclick = async () => { if (prets.length !== d.pages.length) return err('Images en préparation, touche encore dans une seconde.'); err(); await V().partager(prets); };
    $('[data-leg]').onclick = () => copier(legende(d),'Légende copiée. Colle-la dans Instagram.'); $('[data-rep]').hidden = d.pages[d.pages.length - 1].k !== 'cta' || d.format !== 'post'; $('[data-rep]').onclick = () => copier(D().categories[d.cat].rep,'Réponse copiée. Colle-la en message privé.'); $('[data-script]').onclick = () => { dlg.close(); lireScript(d); };
    $('[data-fait]').onclick = () => { const vu = C().etat().vus[d.id]; C().noter(c => { if (vu) delete c.vus[d.id]; else c.vus[d.id] = window.neykraGestionCoach.aujourdRappels(); }); if (!vu) window.NK_AMBIANCE?.jouer('story'); dlg.close(); };
    $('.v4-x').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; $('form').onsubmit = e => e.preventDefault(); dlg.addEventListener('close',() => { clearTimeout(tempo); tour++; dlg.remove(); },{ once:true });
    document.body.append(dlg); dlg.showModal(); champs(); rendre(); polices().then(rendre);
  }
  function lireScript(d) {
    const t = script(d); V().feuille({ titre:'Version Reel', sous:nu(d.pages[0].t), famille:'contenu', corps:'<div class="v5-script">' + V().esc(t).replace(/\n/g,'<br>') + '</div><p class="v4-note">Environ ' + Math.max(20,Math.round(t.split(/\s+/).length / 2.6 / 5) * 5) + ' secondes. Garde deux ou trois points pour un Reel court.</p>', liste:[{ nom:'Copier le texte', faire:() => copier(t,'Texte copié.') },{ nom:'Copier la réponse à envoyer', faire:() => copier(D().categories[d.cat].rep,'Réponse copiée.') },{ nom:'Ouvrir le carrousel', faire:() => editer(d) }] });
  }

  /* ---------- Galerie ---------- */
  const VUES = [['stories','Stories'],['sequences','Séquences'],['carrousels','Carrousels'],['fiches','Mes fiches']];
  function documents() {
    const L = S.vue === 'stories' ? D().stories.map(deLaStory) : S.vue === 'sequences' ? D().sequences.map(deLaSequence) : S.vue === 'carrousels' ? D().carrousels.map(duCarrousel) : (C().fiches() || []).map(deLaFiche);
    return S.cat ? L.filter(d => d.cat === S.cat) : L;
  }
  let docs = [];
  function afficher(esc) {
    const vus = C().etat().vus; docs = documents(); const n = d => vus[d.id] ? 1 : 0; docs.sort((a,b) => n(a) - n(b));
    const aide = { stories:'Une story, un message. Elle est prête à partager.', sequences:'Quatre stories à publier à la suite : accroche, explication, sondage, message privé.', carrousels:'Un sujet complet, avec sa légende et sa version Reel.', fiches:'Tes fiches Savoir, mises en page automatiquement.' }[S.vue];
    return '<div class="v5-vues">' + VUES.map(v => '<button type="button" data-mv="' + v[0] + '" aria-pressed="' + (v[0] === S.vue) + '">' + v[1] + '</button>').join('') + '</div><div class="v5-cats"><button type="button" data-mc="" aria-pressed="' + !S.cat + '">Tout</button>' + Object.entries(D().categories).map(([k,c]) => '<button type="button" data-mc="' + k + '" aria-pressed="' + (k === S.cat) + '" style="--c:' + THEMES[c.theme][1] + '">' + c.ic + ' ' + esc(c.nom) + '</button>').join('') + '</div><p class="v4-note">' + aide + '</p>' +
      (docs.length ? '<div class="v5-galerie" data-format="' + docs[0].format + '">' + docs.map((d,i) => '<button type="button" data-md="' + i + '" class="' + (vus[d.id] ? 'vu' : '') + '" aria-label="' + esc(d.nom) + '"><canvas></canvas>' + (d.pages.length > 1 ? '<em>' + d.pages.length + '</em>' : '') + (vus[d.id] ? '<b>Publié</b>' : '') + '</button>').join('') + '</div>' : '<p class="v4-vide">Aucun modèle ici.</p>');
  }
  let obs = null;
  function lier(vue, o) {
    vue.querySelectorAll('[data-mv]').forEach(b => { b.onclick = () => { S.vue = b.dataset.mv; o.redessiner(); }; }); vue.querySelectorAll('[data-mc]').forEach(b => { b.onclick = () => { S.cat = b.dataset.mc; o.redessiner(); }; });
    const rangee = vue.querySelector('.v5-cats'); if (rangee) { rangee.scrollLeft = S.def || 0; rangee.onscroll = () => { S.def = rangee.scrollLeft; }; }
    obs?.disconnect(); const T = [...vue.querySelectorAll('[data-md]')]; if (!T.length) return;
    const l = docs.slice(), un = b => { const c = b.querySelector('canvas'); if (!c.dataset.ok && c.isConnected) { c.dataset.ok = '1'; const d = l[Number(b.dataset.md)]; d.apercu = true; dessiner(c,d,0,.34); d.apercu = false; } };
    T.forEach(b => { b.onclick = () => editer(l[Number(b.dataset.md)]); });
    polices().then(() => { obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { obs.unobserve(e.target); requestAnimationFrame(() => un(e.target)); } }),{ rootMargin:'400px' }); T.forEach(b => obs.observe(b)); });
  }
  window.NK_MODELES = { THEMES, FORMATS, dessiner, afficher, lier, editer, lireScript, copier, polices, duCarrousel, deLaStory, deLaSequence, deLaFiche, legende, script, fichier };
})();

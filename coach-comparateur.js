/* Coach V4 — comparateur avant/après : alignement par repères, balayage, transparence, export image et vidéo.
   Tout est calculé sur l’appareil. Les repères restent dans le stockage local du coach. */
(function () {
  'use strict';
  const POSES = [['face','Face'],['dos','Dos'],['profil','Profil'],['bras','Profil bras tendu']];
  const FORMATS = { story:[1080,1920,'Story'], post:[1080,1350,'Post'] };
  const ETATS = new Map();
  const date = d => /^\d{4}-\d{2}-\d{2}/.test(d || '') ? new Intl.DateTimeFormat('fr-FR',{ timeZone:'UTC', day:'numeric', month:'short', year:'numeric' }).format(new Date(d)) : '';
  const nb = n => new Intl.NumberFormat('fr-FR',{ maximumFractionDigits:1 }).format(n);
  const image = src => new Promise((ok,ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(Error('Photo illisible.')); i.src = src; });
  const loin = p => p && p.length === 2 && Math.hypot(p[1][0] - p[0][0],p[1][1] - p[0][1]) > 40;

  /* Similarité : même échelle en X et Y, rotation et déplacement. Jamais de déformation du corps. */
  function similitude(de, vers) {
    const ax = de[1][0] - de[0][0], ay = de[1][1] - de[0][1], bx = vers[1][0] - vers[0][0], by = vers[1][1] - vers[0][1], d = ax * ax + ay * ay;
    const c = (ax * bx + ay * by) / d, s = (ax * by - ay * bx) / d;
    return [c,s,-s,c,vers[0][0] - c * de[0][0] + s * de[0][1],vers[0][1] - s * de[0][0] - c * de[0][1]];
  }
  const point = (m,p) => [m[0] * p[0] + m[2] * p[1] + m[4],m[1] * p[0] + m[3] * p[1] + m[5]];
  function couvrir(i, W, H) { const r = Math.max(W / i.naturalWidth,H / i.naturalHeight); return [r,0,0,r,(W - i.naturalWidth * r) / 2,(H - i.naturalHeight * r) / 2]; }
  function matrices(S, W, H) {
    const [a,b] = S.img, ra = S.rep[0], rb = S.rep[1];
    if (!loin(ra) || !loin(rb)) return [couvrir(a,W,H),couvrir(b,W,H)];
    const h = Math.hypot(ra[1][0] - ra[0][0],ra[1][1] - ra[0][1]), haut = H * (S.format === 'story' ? .235 : .19), bas = H * (S.format === 'story' ? .815 : .88), r = (bas - haut) / h;
    const mx = (ra[0][0] + ra[1][0]) / 2, my = (ra[0][1] + ra[1][1]) / 2;
    const ma = [r,0,0,r,W / 2 - r * mx,(haut + bas) / 2 - r * my], cible = [point(ma,ra[0]),point(ma,ra[1])];
    let mb = similitude(rb,cible);
    const z = S.zoom || 1, cx = W / 2 + (S.dx || 0) * W, cy = H / 2 + (S.dy || 0) * H;
    mb = [mb[0] * z,mb[1] * z,mb[2] * z,mb[3] * z,(mb[4] - W / 2) * z + cx,(mb[5] - H / 2) * z + cy];
    return [ma,mb];
  }
  // Fond flou de la même photo : le cadre est toujours rempli, sans rogner ni étirer la personne.
  function calque(S, n, W, H) {
    const cle = [n,W,H,S.format,S.flou,JSON.stringify(S.rep),n ? [S.zoom,S.dx,S.dy] : ''].join('|');
    if (S.cache?.[n]?.cle === cle) return S.cache[n].c;
    const c = document.createElement('canvas'), g = c.getContext('2d'), i = S.img[n], m = matrices(S,W,H)[n]; c.width = W; c.height = H;
    const p = document.createElement('canvas'), pg = p.getContext('2d'); p.width = 27; p.height = Math.round(27 * H / W);
    pg.setTransform(...couvrir(i,p.width,p.height)); pg.drawImage(i,0,0);
    g.imageSmoothingQuality = 'high'; g.drawImage(p,0,0,W,H); g.fillStyle = 'rgba(7,10,19,.45)'; g.fillRect(0,0,W,H);
    g.save(); g.setTransform(...m); g.drawImage(i,0,0); g.restore();
    if (S.flou && loin(S.rep[n])) {
      const t = point(m,S.rep[n][0]), b = point(m,S.rep[n][1]), h = Math.hypot(b[0] - t[0],b[1] - t[1]) * .15, ux = (b[0] - t[0]) / Math.hypot(b[0] - t[0],b[1] - t[1]), uy = (b[1] - t[1]) / Math.hypot(b[0] - t[0],b[1] - t[1]);
      const x = t[0] + ux * h * .48, y = t[1] + uy * h * .48, l = h * 1.3, q = document.createElement('canvas'), qg = q.getContext('2d'); q.width = q.height = 7;
      qg.imageSmoothingQuality = 'high'; qg.drawImage(c,x - l / 2,y - l / 2,l,l,0,0,7,7);
      g.save(); g.beginPath(); g.ellipse(x,y,l * .42,l * .5,0,0,7); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(q,x - l / 2,y - l / 2,l,l); g.restore();
    }
    (S.cache ||= [])[n] = { cle, c };
    return c;
  }
  function texte(g, t, x, y, taille, max, align, graisse) {
    g.textAlign = align; g.font = (graisse || 800) + ' ' + taille + 'px Montserrat, Manrope, system-ui, sans-serif';
    while (taille > 20 && g.measureText(t).width > max) { taille -= 2; g.font = (graisse || 800) + ' ' + taille + 'px Montserrat, Manrope, system-ui, sans-serif'; }
    g.fillText(t,x,y);
  }
  function peindre(cv, S, export_) {
    const [W,H] = FORMATS[S.format], g = cv.getContext('2d'), v = S.valeur / 100;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1;
    if (S.mode === 'cote') {
      g.fillStyle = '#070a13'; g.fillRect(0,0,W,H);
      [0,1].forEach(n => { const c = calque(S,n,W,H), l = W / 2 - 4, h = l * H / W; g.drawImage(c,W * .14,0,W * .72,H,n ? W / 2 + 4 : 0,(H - h * 1.39) / 2,l,h * 1.39); });
    } else if (S.mode === 'balayage') {
      const x = Math.round(W * v);
      g.drawImage(calque(S,1,W,H),0,0);
      if (x > 0) g.drawImage(calque(S,0,W,H),0,0,x,H,0,0,x,H);
      g.fillStyle = '#fff'; g.fillRect(x - 3,0,6,H);
      if (!export_ || S.film) { g.beginPath(); g.arc(x,H * .62,40,0,7); g.fill(); g.fillStyle = '#0b111c'; g.font = '800 40px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('↔',x,H * .62 + 2); g.textBaseline = 'alphabetic'; }
    } else {
      g.drawImage(calque(S,1,W,H),0,0); g.globalAlpha = v; g.drawImage(calque(S,0,W,H),0,0); g.globalAlpha = 1;
    }
    if (!S.textes) return;
    const story = S.format === 'story', hb = story ? 270 : 90, bb = H - (story ? 330 : 80);
    let d = g.createLinearGradient(0,0,0,hb + 130); d.addColorStop(0,'rgba(7,10,19,.85)'); d.addColorStop(1,'rgba(7,10,19,0)'); g.fillStyle = d; g.fillRect(0,0,W,hb + 130);
    d = g.createLinearGradient(0,bb - 190,0,H); d.addColorStop(0,'rgba(7,10,19,0)'); d.addColorStop(.6,'rgba(7,10,19,.85)'); g.fillStyle = d; g.fillRect(0,bb - 190,W,H - bb + 190);
    if (S.logo) { const l = 330, h = l * S.logo.naturalHeight / S.logo.naturalWidth; g.drawImage(S.logo,(W - l) / 2,hb - h / 2 - 20,l,h); }
    g.fillStyle = '#fff'; const lib = n => (n ? 'Après' : 'Avant'), info = n => [date(S.infos[n]?.date),S.poids && S.infos[n]?.poids ? nb(S.infos[n].poids) + ' kg' : ''].filter(Boolean).join(' · ');
    [0,1].forEach(n => { const x = n ? W - 60 : 60, al = n ? 'right' : 'left'; g.fillStyle = '#fff'; texte(g,lib(n),x,bb - 44,46,W / 2 - 90,al); g.fillStyle = '#b1c8e7'; texte(g,info(n),x,bb + 6,32,W / 2 - 90,al,600); });
    if (S.titre) { g.fillStyle = '#fff'; texte(g,S.titre,W / 2,hb + 78,50,W - 140,'center'); }
  }
  function resultat(S) {
    const [a,b] = S.infos; if (!a?.date || !b?.date) return '';
    const s = Math.round((Date.parse(b.date) - Date.parse(a.date)) / 6048e5), k = a.poids && b.poids && S.poids ? Math.round((b.poids - a.poids) * 10) / 10 : null;
    if (s < 1) return '';
    return (k ? (k > 0 ? '+ ' : '− ') + nb(Math.abs(k)) + ' kg en ' : '') + s + (s > 1 ? ' semaines' : ' semaine');
  }

  function monter(zone, o) {
    if (!zone) return;
    const S = ETATS.get(o.ref) || { mode:'balayage', format:'story', valeur:50, textes:true, poids:true, flou:false, rep:[null,null], pose:'face', img:null, infos:[] };
    ETATS.set(o.ref,S);
    const esc = window.NK_V4.esc, cle = id => 'nk_cmp4_' + id;
    const semaines = new Map();
    (o.photos || []).forEach(p => { if (!p.date) return; if (!semaines.has(p.date)) semaines.set(p.date,{ date:p.date, jalon:p.jalon, poids:p.poids, poses:{} }); const s = semaines.get(p.date); s.poses[p.pose] = p; if (p.poids != null) s.poids = p.poids; });
    const L = [...semaines.values()].sort((a,b) => a.date.localeCompare(b.date));
    // Même données : ne pas reconstruire (le doigt est peut-être sur l’image).
    const empreinte = JSON.stringify([L.map(s => [s.date,Object.keys(s.poses)]),o.charge,o.erreur]);
    if (zone.dataset.v4 === empreinte) return;
    zone.dataset.v4 = empreinte;
    if (L.length && !L.some(s => s.date === S.a)) S.a = L[0].date;
    if (L.length && !L.some(s => s.date === S.b)) S.b = L.at(-1).date;
    const lib = s => (s.jalon != null && s.jalon !== '' ? 'S' + s.jalon + ' · ' : '') + date(s.date);
    const poses = () => { const a = semaines.get(S.a), b = semaines.get(S.b); return POSES.filter(p => a?.poses[p[0]] && b?.poses[p[0]]); };
    zone.innerHTML = '<h2>Avant / après</h2>' +
      (L.length > 1 ? '<div class="v4-duo"><label>Avant<select data-a>' + L.map(s => '<option value="' + s.date + '">' + esc(lib(s)) + '</option>').join('') + '</select></label><label>Après<select data-b>' + L.map(s => '<option value="' + s.date + '">' + esc(lib(s)) + '</option>').join('') + '</select></label></div><div class="v4-puces" data-poses></div>'
        : '<p class="v4-vide">' + (o.charge ? 'Chargement des photos…' : esc(o.erreur || 'Il faut deux dates de photos dans le dossier. Tu peux aussi importer deux photos ci-dessous.')) + '</p>') +
      '<div class="v4-seg" role="group" aria-label="Mode">' + [['balayage','Balayage'],['transparence','Transparence'],['cote','Côte à côte']].map(m => '<button type="button" data-mode="' + m[0] + '">' + m[1] + '</button>').join('') + '</div>' +
      '<div class="v4-scene" hidden><canvas aria-label="Comparaison avant après"></canvas><canvas class="v4-loupe" width="260" height="260" hidden></canvas></div><p class="v4-consigne" role="status"></p>' +
      '<input type="range" min="0" max="100" class="v4-curseur" aria-label="Part de la photo avant" hidden>' +
      '<div data-outils hidden><div class="v4-actions"><button type="button" class="v4-b plein" data-aligner>Aligner les photos</button><button type="button" class="v4-b" data-raz>Effacer</button></div>' +
      '<details class="v4-fin"><summary>Ajuster à la main</summary><label>Taille de l’après<input type="range" data-zoom min="80" max="120" value="100"></label><label>Gauche / droite<input type="range" data-dx min="-15" max="15" step="0.5" value="0"></label><label>Haut / bas<input type="range" data-dy min="-15" max="15" step="0.5" value="0"></label></details>' +
      '<h3>Visuel à publier</h3><div class="v4-seg" role="group" aria-label="Format">' + Object.entries(FORMATS).map(([k,f]) => '<button type="button" data-format="' + k + '">' + f[2] + '</button>').join('') + '</div>' +
      '<label>Titre<input data-titre maxlength="60" autocomplete="off"></label><div class="v4-cases">' + [['textes','Logo, dates et titre'],['poids','Afficher le poids'],['flou','Flouter le visage']].map(c => '<label class="v4-case"><input type="checkbox" data-opt="' + c[0] + '"><span>' + c[1] + '</span></label>').join('') + '</div>' +
      '<label class="v4-case accord"><input type="checkbox" data-accord><span>Le client a donné son accord pour cette publication</span></label>' +
      '<div class="v4-actions"><button type="button" class="v4-b plein" data-export="image" disabled>Partager l’image</button><button type="button" class="v4-b" data-export="video" disabled>Vidéo animée</button></div></div>' +
      '<div class="v4-import"><button type="button" class="v4-ajout" data-import>Importer deux photos de mon téléphone</button><input type="file" accept="image/*" multiple hidden></div>';
    const $ = s => zone.querySelector(s), cv = $('.v4-scene canvas'), loupe = $('.v4-loupe'), consigne = $('.v4-consigne'), cur = $('.v4-curseur');
    let session = null, jeton = 0, prevu = 0;
    const dire = t => { consigne.textContent = t || ''; };
    const dessiner = () => { if (!prevu) prevu = requestAnimationFrame(() => { prevu = 0; if (S.img && zone.isConnected && !session && !S.film) peindre(cv,S); }); };
    const aligne = () => loin(S.rep[0]) && loin(S.rep[1]);
    function maj() {
      zone.querySelectorAll('[data-mode]').forEach(b => { b.setAttribute('aria-pressed',b.dataset.mode === S.mode); b.disabled = !!session; });
      zone.querySelectorAll('[data-format]').forEach(b => b.setAttribute('aria-pressed',b.dataset.format === S.format));
      zone.querySelectorAll('[data-opt]').forEach(c => { c.checked = !!S[c.dataset.opt]; });
      $('.v4-scene').hidden = !S.img; $('.v4-scene').dataset.mode = session ? 'reperes' : S.mode; $('[data-outils]').hidden = !S.img || !!session;
      cur.hidden = !S.img || S.mode === 'cote' || !!session; cur.value = S.valeur;
      $('[data-aligner]').textContent = aligne() ? 'Refaire l’alignement' : 'Aligner les photos'; $('[data-raz]').hidden = !aligne(); $('.v4-fin').hidden = !aligne();
      $('[data-zoom]').value = (S.zoom || 1) * 100; $('[data-dx]').value = (S.dx || 0) * 100; $('[data-dy]').value = (S.dy || 0) * 100;
      const f = zone.querySelector('[data-opt=flou]'); f.disabled = !aligne(); if (!aligne()) { f.checked = false; S.flou = false; }
      if ($('[data-a]')) { $('[data-a]').value = S.a; $('[data-b]').value = S.b; $('[data-poses]').innerHTML = poses().map(p => '<label><input type="radio" name="v4pose" value="' + p[0] + '"' + (p[0] === S.pose ? ' checked' : '') + '><span>' + p[1] + '</span></label>').join(''); $('[data-poses]').querySelectorAll('input').forEach(i => { i.onchange = () => { S.pose = i.value; charger(); }; }); }
      $('[data-titre]').value = S.titre ?? ''; accord();
    }
    const accord = () => zone.querySelectorAll('[data-export]').forEach(b => { b.disabled = !$('[data-accord]').checked || !!S.film; });
    const poser = (imgs, infos, ids) => {
      S.img = imgs; S.infos = infos; S.ids = ids; S.cache = []; S.zoom = 1; S.dx = S.dy = 0;
      S.rep = ids.map(id => { try { const r = id && JSON.parse(o.stockage.getItem(cle(id)) || 'null'); return loin(r) ? r : null; } catch (_) { return null; } });
      S.titre = resultat(S); $('[data-accord]').checked = false;
      dire(aligne() ? '' : 'Aligne les photos pour que le corps soit exactement au même endroit.'); maj(); dessiner();
    };
    async function charger() {
      const n = ++jeton, p = poses();
      if (!p.length) { if (L.length > 1) { S.img = null; dire(S.a === S.b ? 'Choisis deux dates différentes.' : 'Aucune pose identique à ces deux dates.'); maj(); } return; }
      if (!p.some(x => x[0] === S.pose)) S.pose = p[0][0];
      const a = semaines.get(S.a), b = semaines.get(S.b), pa = a.poses[S.pose], pb = b.poses[S.pose];
      dire('Chargement des deux photos…');
      try { const im = await Promise.all((await Promise.all([o.source(pa.id),o.source(pb.id)])).map(image)); if (n === jeton && zone.isConnected) poser(im,[a,b],[pa.id,pb.id]); }
      catch (_) { if (n === jeton) dire('Photo indisponible. Vérifie ta connexion et réessaie.'); }
    }

    /* Alignement : 4 repères, avec loupe sous le doigt. */
    const ETAPES = [[0,0,'AVANT : pose le doigt sur le sommet de la tête'],[0,1,'AVANT : le milieu entre les chevilles'],[1,0,'APRÈS : le sommet de la tête'],[1,1,'APRÈS : le milieu entre les chevilles']];
    function etape() {
      const [n,,t] = ETAPES[session.i], i = S.img[n];
      cv.width = i.naturalWidth; cv.height = i.naturalHeight; const g = cv.getContext('2d'); g.drawImage(i,0,0);
      if (session.p[n][0]) { const p = session.p[n][0], r = i.naturalHeight / 70; g.fillStyle = '#5ad5a3'; g.strokeStyle = '#0b111c'; g.lineWidth = r / 3; g.beginPath(); g.arc(p[0],p[1],r,0,7); g.fill(); g.stroke(); }
      dire((session.i + 1) + '/4 · ' + t + ', ajuste avec la loupe, puis relâche.');
    }
    function pt(e) { const r = cv.getBoundingClientRect(); return [Math.max(0,Math.min(1,(e.clientX - r.left) / r.width)) * cv.width,Math.max(0,Math.min(1,(e.clientY - r.top) / r.height)) * cv.height]; }
    function voirLoupe(e) {
      const p = pt(e), i = S.img[ETAPES[session.i][0]], g = loupe.getContext('2d'), l = i.naturalHeight / 7;
      g.fillStyle = '#070a13'; g.fillRect(0,0,260,260); g.drawImage(i,p[0] - l / 2,p[1] - l / 2,l,l,0,0,260,260);
      g.strokeStyle = '#5ad5a3'; g.lineWidth = 3; g.beginPath(); g.moveTo(130,95); g.lineTo(130,165); g.moveTo(95,130); g.lineTo(165,130); g.stroke();
      loupe.hidden = false; loupe.classList.toggle('droite',p[0] < cv.width / 2);
    }
    let doigt = null;
    cv.onpointerdown = e => { if (!e.isPrimary || (!session && S.mode !== 'balayage')) return; doigt = e.pointerId; try { cv.setPointerCapture(doigt); } catch (_) {} if (session) { e.preventDefault(); voirLoupe(e); } else glisser(e); };
    cv.onpointermove = e => { if (doigt !== e.pointerId) return; if (session) voirLoupe(e); else glisser(e); };
    cv.onpointerup = e => {
      if (doigt !== e.pointerId) return; doigt = null; loupe.hidden = true; if (!session) return;
      const [n,k] = ETAPES[session.i]; session.p[n][k] = pt(e);
      if (k && !loin(session.p[n])) { session.p[n].pop(); return dire('Les deux repères sont trop proches. Touche le milieu entre les chevilles.'); }
      if (++session.i < 4) return etape();
      S.rep = session.p; session = null; S.zoom = 1; S.dx = S.dy = 0;
      S.ids.forEach((id,i) => { if (id) try { o.stockage.setItem(cle(id),JSON.stringify(S.rep[i])); } catch (_) {} });
      S.mode = S.mode === 'cote' ? 'transparence' : S.mode; dire('Photos alignées.'); maj(); dessiner();
    };
    cv.onpointercancel = () => { doigt = null; loupe.hidden = true; };
    function glisser(e) { const r = cv.getBoundingClientRect(); S.valeur = Math.max(0,Math.min(100,(e.clientX - r.left) / r.width * 100)); cur.value = S.valeur; dessiner(); }
    $('[data-aligner]').onclick = () => { session = { i:0, p:[[],[]] }; maj(); etape(); $('.v4-scene').scrollIntoView({ block:'center', behavior:'smooth' }); };
    $('[data-raz]').onclick = () => { S.rep = [null,null]; S.ids.forEach(id => { if (id) try { o.stockage.removeItem(cle(id)); } catch (_) {} }); dire('Alignement effacé.'); maj(); dessiner(); };
    [['zoom',100],['dx',100],['dy',100]].forEach(([k,d]) => { $('[data-' + k + ']').oninput = e => { S[k] = Number(e.target.value) / d; dessiner(); }; });
    zone.querySelectorAll('[data-mode]').forEach(b => { b.onclick = () => { S.mode = b.dataset.mode; maj(); dessiner(); }; });
    zone.querySelectorAll('[data-format]').forEach(b => { b.onclick = () => { S.format = b.dataset.format; maj(); dessiner(); }; });
    zone.querySelectorAll('[data-opt]').forEach(c => { c.onchange = () => { const auto = S.titre === resultat(S); S[c.dataset.opt] = c.checked; if (c.dataset.opt === 'poids' && auto) { S.titre = resultat(S); $('[data-titre]').value = S.titre; } dessiner(); }; });
    cur.oninput = () => { S.valeur = Number(cur.value); dessiner(); };
    $('[data-titre]').oninput = e => { S.titre = e.target.value; dessiner(); };
    $('[data-accord]').onchange = accord;
    if ($('[data-a]')) { $('[data-a]').onchange = e => { S.a = e.target.value; charger(); }; $('[data-b]').onchange = e => { S.b = e.target.value; charger(); }; }
    const fichier = $('input[type=file]');
    $('[data-import]').onclick = () => fichier.click();
    fichier.onchange = async () => {
      const f = [...fichier.files]; fichier.value = '';
      if (f.length !== 2) return dire('Choisis exactement deux photos, l’avant puis l’après.');
      f.sort((a,b) => a.lastModified - b.lastModified); jeton++;
      const urls = f.map(x => URL.createObjectURL(x));
      try { const im = await Promise.all(urls.map(image)); poser(im,[{},{}],[null,null]); dire('Photos importées. Si l’ordre est inversé, touche « Inverser ».'); inverser(); }
      catch (e) { dire(e.message); } finally { urls.forEach(u => setTimeout(() => URL.revokeObjectURL(u),60000)); }
    };
    function inverser() {
      if ($('[data-inverser]')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v4-ajout'; b.dataset.inverser = ''; b.textContent = 'Inverser avant et après';
      b.onclick = () => { S.img.reverse(); S.infos.reverse(); S.ids.reverse(); S.rep.reverse(); S.cache = []; maj(); dessiner(); }; $('.v4-import').prepend(b);
    }

    zone.querySelectorAll('[data-export]').forEach(b => { b.onclick = async () => {
      if (S.film) return;
      const nom = 'neykra-avant-apres-' + S.format;
      if (b.dataset.export === 'image') {
        const c = document.createElement('canvas'); peindre(c,S,true);
        return c.toBlob(x => window.NK_V4.partager([new File([x],nom + '.jpg',{ type:'image/jpeg' })]),'image/jpeg',.93);
      }
      const type = ['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t));
      if (!type || !HTMLCanvasElement.prototype.captureStream) return dire('Ce navigateur ne sait pas créer la vidéo. L’image fonctionne.');
      const avantV = S.valeur, mode = S.mode; if (mode === 'cote') S.mode = 'balayage';
      S.film = true; accord(); peindre(cv,S,true);
      const flux = cv.captureStream(30), rec = new MediaRecorder(flux,{ mimeType:type, videoBitsPerSecond:9e6 }), bouts = [];
      rec.ondataavailable = e => { if (e.data.size) bouts.push(e.data); };
      const fini = new Promise(ok => { rec.onstop = ok; }), DUREE = 6000, t0 = performance.now(), doux = x => x * x * (3 - 2 * x);
      rec.start(500);
      await new Promise(ok => { (function image_() {
        const t = Math.min(1,(performance.now() - t0) / DUREE);
        // Avant plein cadre, passage à l’après, retour rapide, puis après.
        S.valeur = 100 * (t < .12 ? 1 : t < .45 ? 1 - doux((t - .12) / .33) : t < .58 ? 0 : t < .72 ? doux((t - .58) / .14) * .6 : t < .88 ? .6 * (1 - doux((t - .72) / .16)) : 0);
        peindre(cv,S,true); dire('Création de la vidéo… ' + Math.round(t * 100) + ' %. Garde l’écran ouvert.');
        if (t < 1 && zone.isConnected) requestAnimationFrame(image_); else ok();
      })(); });
      rec.stop(); await fini; flux.getTracks().forEach(t => t.stop());
      S.film = false; S.valeur = avantV; S.mode = mode; accord(); maj(); dessiner();
      if (!zone.isConnected) return;
      const mp4 = type.startsWith('video/mp4'), f = new File(bouts,nom + (mp4 ? '.mp4' : '.webm'),{ type:mp4 ? 'video/mp4' : 'video/webm' });
      dire('');
      // iOS exige un nouveau geste pour ouvrir le partage après un traitement long.
      window.NK_V4.feuille({ titre:'Vidéo prête', sous:'6 secondes, format ' + FORMATS[S.format][2].toLowerCase(), famille:'clients', liste:[{ nom:'Partager ou enregistrer', faire:() => window.NK_V4.partager([f]) }] });
    }; });
    if (!S.logo) image('neykra-blanc.png').then(i => { S.logo = i; dessiner(); }).catch(() => {});
    maj();
    if (S.img) { if (S.ids?.[0] === null) inverser(); dessiner(); } else charger();
  }
  window.NK_COMPARATEUR = { monter, _similitude:similitude, _point:point };
})();

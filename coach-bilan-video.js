/* Coach V4 — bilan vidéo : pages du suivi (chiffres, ressentis, réponses, photos, captures), stylet, voix et caméra, en une vidéo à envoyer.
   Une page web ne peut pas filmer l’écran d’un iPhone : on filme donc notre propre surface de dessin, comme pour les corrections. */
(function () {
  'use strict';
  const W = 1080, H = 1920, COULEURS = ['#ffd60a','#ff3b30','#5ad5a3','#ffffff'];
  const MIMES = ['video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  const POSES = [['face','Face'],['dos','Dos'],['profil','Profil'],['bras','Profil bras tendu']];
  const nb = n => new Intl.NumberFormat('fr-FR',{ maximumFractionDigits:1 }).format(n);
  const image = src => new Promise((ok,ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  const duree = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2,'0');
  const cleDe = ref => 'bilan-video:' + ref;

  /* ---------- Pages ---------- */
  function lignes(g, t, max) { const l = []; String(t).replace(/ ([?!:;»])/g,'\u00a0$1').split('\n').forEach(p => { let c = ''; p.split(/[ \t]+/).forEach(m => { const n = c ? c + ' ' + m : m; if (c && g.measureText(n).width > max) { l.push(c); c = m; } else c = n; }); l.push(c); }); return l; }
  const police = (g,s,gr,f) => { g.font = (gr || 700) + ' ' + s + 'px ' + (f || 'Manrope') + ', system-ui, sans-serif'; };
  function page(titre, sous, logo) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
    const d = g.createLinearGradient(0,0,W * .4,H); d.addColorStop(0,'#081022'); d.addColorStop(1,'#0c1c3d'); g.fillStyle = d; g.fillRect(0,0,W,H);
    let n = 5; const alea = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 110; i++) { g.globalAlpha = .12 + alea() * .4; g.fillStyle = '#fff'; g.beginPath(); g.arc(alea() * W,alea() * H,.6 + alea() * 2,0,7); g.fill(); } g.globalAlpha = 1;
    if (logo) g.drawImage(logo,64,58,260,260 * logo.naturalHeight / logo.naturalWidth);
    g.fillStyle = '#fff'; police(g,68,800,'Montserrat'); g.fillText(titre,64,238,W - 128); g.fillStyle = '#b1c8e7'; police(g,36,600); g.fillText(sous,64,296,W - 128);
    return { c, g, y:360 };
  }
  const boite = (g,x,y,l,h,coul) => { g.fillStyle = 'rgba(255,255,255,.075)'; g.beginPath(); g.roundRect(x,y,l,h,30); g.fill(); g.strokeStyle = coul || 'rgba(177,200,231,.4)'; g.lineWidth = 3; g.stroke(); };
  const ecart = (a,b,u) => a == null || b == null ? '' : (d => (Math.abs(d) < .05 ? 'stable' : (d > 0 ? '+ ' : '− ') + nb(Math.abs(d)) + ' ' + u))(Math.round((a - b) * 10) / 10);
  function pagesDe(nom, s, prec, photos, objectifs, choix, logo) {
    const P = [], sous = nom + ' · semaine ' + s.n;
    if (choix.chiffres) {
      const p = page('Ta semaine en chiffres',sous,logo), g = p.g, T = [['Poids moyen',s.poids?.n,prec?.poids?.n,'kg','#90aed6'],['Séances faites',s.seances?.n,prec?.seances?.n,'','#5b9cff'],['Jours de tracking',s.tracking?.n,prec?.tracking?.n,'','#e6b955',7],['Journées de repas validées',s.repas?.n,prec?.repas?.n,'','#58b9b2',7]];
      T.forEach(([l,v,a,u,c,sur],i) => { const y = p.y + i * 330; boite(g,64,y,W - 128,296,c); g.fillStyle = '#d5e4f7'; police(g,40,700); g.fillText(l,108,y + 74); g.fillStyle = '#fff'; police(g,118,800,'Montserrat'); g.fillText(v == null ? '—' : nb(v) + (u ? ' ' + u : sur ? ' / ' + sur : ''),104,y + 206);
        if (a != null && v != null) { g.fillStyle = c; police(g,36,700); g.fillText('S' + prec.n + ' : ' + nb(a) + (u ? ' ' + u : '') + '  ·  ' + ecart(v,a,u),108,y + 262); } });
      if (s.partielle) { g.fillStyle = '#b1c8e7'; police(g,32,600); g.fillText('Semaine en cours : chiffres provisoires.',64,p.y + 4 * 330 + 20); }
      P.push({ nom:'Chiffres', c:p.c });
    }
    const bio = (s.bio || []).filter(b => b.mesure);
    if (choix.ressentis && bio.length) for (let i = 0; i < bio.length; i += 7) {
      const p = page('Tes ressentis',sous,logo), g = p.g;
      bio.slice(i,i + 7).forEach((b,j) => { const y = p.y + j * 200, a = prec?.bio?.find(x => x.cle === b.cle && x.mesure?.echelle === b.mesure.echelle)?.mesure?.n, ech = String(b.mesure.echelle || '').split(',').filter(x => x.trim()).map(Number).filter(Number.isFinite), max = ech.length ? Math.max(...ech) : Math.max(b.mesure.n,a || 0) * 1.15 || 1;
        g.fillStyle = '#fff'; police(g,40,700); g.fillText(b.nom,64,y + 44,W - 420); g.textAlign = 'right'; police(g,44,800); g.fillText(nb(b.mesure.n) + (ech.length ? ' / ' + nb(max) : b.unite ? ' ' + b.unite : ''),W - 64,y + 44); g.textAlign = 'left';
        g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(64,y + 70,W - 128,38,19); g.fill(); g.fillStyle = '#0770f9'; g.beginPath(); g.roundRect(64,y + 70,Math.max(38,(W - 128) * Math.min(1,b.mesure.n / max)),38,19); g.fill();
        if (a != null) { g.fillStyle = '#b1c8e7'; police(g,30,600); g.fillText('S' + prec.n + ' : ' + nb(a) + '  ·  ' + ecart(b.mesure.n,a,ech.length ? 'pt' : b.unite),64,y + 148); } });
      P.push({ nom:'Ressentis', c:p.c });
    }
    const rep = s.bilan?.recu ? s.bilan.reponses || [] : [];
    if (choix.reponses && rep.length) {
      let p = null, y = 0; const neuve = () => { p = page('Tes réponses',sous,logo); y = p.y; P.push({ nom:'Réponses', c:p.c }); };
      rep.forEach(r => { if (!p) neuve(); police(p.g,34,700); const q = lignes(p.g,r.question,W - 210); police(p.g,42,600); const t = lignes(p.g,r.texte,W - 210).slice(0,24), h = 56 + q.length * 44 + 14 + t.length * 56 + 30; if (y + h > H - 60 && y > p.y) neuve();
        const g = p.g; boite(g,64,y,W - 128,h); g.fillStyle = '#90aed6'; police(g,34,700); q.forEach((l,i) => g.fillText(l,105,y + 60 + i * 44)); g.fillStyle = '#fff'; police(g,42,600); t.forEach((l,i) => g.fillText(l,105,y + 60 + q.length * 44 + 26 + i * 56)); y += h + 26; });
    }
    if (choix.photos) photos.forEach(x => { const p = page(x.nom,nom + ' · avant / après',logo), g = p.g, l = (W - 128 - 24) / 2, h = Math.min(1380,Math.max(...x.img.map(im => im.naturalHeight * l / im.naturalWidth))); [0,1].forEach(i => { const im = x.img[i], X = 64 + i * (l + 24), r = Math.min(l / im.naturalWidth,h / im.naturalHeight), w = im.naturalWidth * r, hh = im.naturalHeight * r; g.fillStyle = '#05080f'; g.fillRect(X,p.y,l,h); g.drawImage(im,X + (l - w) / 2,p.y + (h - hh) / 2,w,hh); g.fillStyle = '#fff'; police(g,38,700); g.textAlign = 'center'; g.fillText(x.lib[i],X + l / 2,p.y + h + 58); g.textAlign = 'left'; }); P.push({ nom:x.nom, c:p.c }); });
    if (objectifs.trim()) { const p = page('La semaine prochaine',nom,logo), g = p.g; police(g,54,700); let y = p.y; objectifs.trim().split('\n').filter(x => x.trim()).forEach(o => { police(g,54,700); const l = lignes(g,o.trim(),W - 270), h = l.length * 70 + 70; boite(g,64,y,W - 128,h,'#5ad5a3'); g.fillStyle = '#5ad5a3'; g.beginPath(); g.arc(124,y + 72,16,0,7); g.fill(); g.fillStyle = '#fff'; l.forEach((x,i) => g.fillText(x,170,y + 90 + i * 70)); y += h + 26; }); P.push({ nom:'Objectifs', c:p.c }); }
    return P;
  }
  function pageImage(im) { const c = document.createElement('canvas'), g = c.getContext('2d'), r = Math.min(W / im.naturalWidth,H / im.naturalHeight); c.width = W; c.height = H; g.fillStyle = '#0b111c'; g.fillRect(0,0,W,H); g.imageSmoothingQuality = 'high'; g.drawImage(im,(W - im.naturalWidth * r) / 2,(H - im.naturalHeight * r) / 2,im.naturalWidth * r,im.naturalHeight * r); return { nom:'Capture', c }; }

  /* ---------- Préparation ---------- */
  async function preparer(client, api) {
    const V = window.NK_V4, stock = window.neykraVideoCoach; let cat = null, prise = null;
    V.toast('Lecture du suivi de ' + client.nom + '…');
    try { prise = await stock?.lire(cleDe(client.ref)); } catch (_) {}
    try { cat = (await api({ a:'coach_semaines', ref:client.ref })).choix || []; } catch (_) { cat = []; }
    const esc = V.esc;
    V.feuille({ titre:'Bilan vidéo', sous:client.nom, famille:'clients', action:'Préparer les pages',
      corps:(prise ? '<button type="button" class="v4-b plein" data-reprise>Reprendre ma dernière prise (' + duree(prise.secondes || 0) + ')</button>' : '') +
        (cat.length ? '<label>Semaine<select name="sem">' + cat.map(w => '<option value="' + w.n + '">Semaine ' + w.n + (w.etat === 'active' ? ' (en cours)' : '') + '</option>').join('') + '</select></label><div class="v4-cases">' + [['chiffres','Chiffres de la semaine'],['ressentis','Ressentis'],['reponses','Ses réponses au bilan'],['photos','Photos avant / après']].map(x => '<label class="v4-case"><input type="checkbox" name="' + x[0] + '" checked><span>' + x[1] + '</span></label>').join('') + '</div>' : '<p class="v4-note">Aucune semaine lisible dans son classeur. Tu peux quand même commenter des captures d’écran.</p>') +
        '<label>Objectifs de la semaine prochaine, un par ligne<textarea name="obj" rows="3" maxlength="600"></textarea></label><label>Ajouter des captures (Google Sheet, repas…)<input type="file" name="img" accept="image/*" multiple></label>',
      ouvert:f => { const b = f.querySelector('[data-reprise]'); if (b) b.onclick = () => { b.closest('dialog').close(); resultat(client,prise.blob,prise.secondes || 0); }; },
      valider:async f => {
        const ch = {}; ['chiffres','ressentis','reponses','photos'].forEach(k => { ch[k] = !!f[k]?.checked; });
        const obj = f.obj.value, fichiers = [...f.img.files], n = Number(f.sem?.value), avant = cat.filter(w => w.n < n).sort((a,b) => b.n - a.n)[0]?.n;
        const logo = await image('neykra-blanc.png').catch(() => null); let P = [], photos = [], s = null, prec = null;
        await Promise.race([Promise.all(['800 60px Montserrat','700 40px Manrope','600 40px Manrope'].map(x => document.fonts.load(x))).catch(() => {}),new Promise(ok => setTimeout(ok,1500))]);
        if (n && (ch.chiffres || ch.ressentis || ch.reponses)) {
          let r; try { r = await api({ a:'coach_semaines', ref:client.ref, semaines:avant ? [n,avant] : [n] }); } catch (_) { throw Error('Son classeur ne répond pas. Réessaie dans un instant.'); }
          s = r.semaines.find(w => w.n === n); prec = r.semaines.find(w => w.n === avant) || null;
        }
        if (ch.photos) try {
          const r = await api({ a:'coach_photos', ref:client.ref }), dates = [...new Set((r.photos || []).map(p => p.date).filter(Boolean))].sort();
          if (dates.length > 1) for (const [k,lib] of POSES) { const a = r.photos.find(p => p.pose === k && p.date === dates[0]), b = r.photos.find(p => p.pose === k && p.date === dates.at(-1)); if (!a || !b) continue;
            const im = await Promise.all([a,b].map(async p => image((await api({ a:'coach_photo_donnee', ref:client.ref, id:p.id })).data))); photos.push({ nom:lib, img:im, lib:[a,b].map(p => new Date(p.date).toLocaleDateString('fr-FR',{ timeZone:'UTC', day:'numeric', month:'short' }) + (p.poids != null ? ' · ' + nb(p.poids) + ' kg' : '')) }); }
        } catch (_) { V.toast('Photos indisponibles, bilan préparé sans elles.'); }
        P = pagesDe(client.nom,s || { n:n || '' },prec,photos,obj,{ ...ch, chiffres:ch.chiffres && !!s },logo);
        for (const x of fichiers.slice(0,20)) { const u = URL.createObjectURL(x); try { P.push(pageImage(await image(u))); } catch (_) { throw Error('Une des captures est illisible.'); } finally { URL.revokeObjectURL(u); } }
        if (!P.length) throw Error('Rien à montrer : ajoute une capture ou coche une page disponible.');
        setTimeout(() => studio(client,P));
      } });
  }

  /* ---------- Studio ---------- */
  function studio(client, P) {
    const V = window.NK_V4, stock = window.neykraVideoCoach, d = document.createElement('dialog'), id = cleDe(client.ref);
    d.className = 'v4-studio'; d.setAttribute('aria-label','Bilan vidéo de ' + client.nom);
    d.innerHTML = '<header><button type="button" class="v4-retour" data-q>‹ Quitter</button><b data-t>' + V.esc(client.nom) + '</b><button type="button" class="v4-x" data-cam aria-pressed="true" aria-label="Afficher ma caméra">🤳</button></header><div class="scene"><canvas></canvas></div>' +
      '<p role="status"></p><div class="pages"><button type="button" data-p="-1" aria-label="Page précédente">‹</button><span></span><button type="button" data-p="1" aria-label="Page suivante">›</button></div>' +
      '<div class="outils">' + COULEURS.map((c,i) => '<button type="button" data-c="' + c + '" aria-pressed="' + !i + '" aria-label="Couleur ' + (i + 1) + '" style="--c:' + c + '"></button>').join('') + '<button type="button" class="t" data-undo>Annuler</button><button type="button" class="t" data-zoom>1:1</button></div><button type="button" class="v4-b plein rec" data-rec>Démarrer l’enregistrement</button>';
    const $ = s => d.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'); cv.width = 720; cv.height = 1280;
    let i = 0, coul = COULEURS[0], traits = P.map(() => []), vue = { k:1, x:0, y:0 }, pts = new Map(), trait = null, geste = null, raf = 0, vivant = true, sale = true;
    let rec = null, flux = null, cam = null, t0 = 0, bouts = [], verrou = null, camOn = true, attente = false, chaine = Promise.resolve(), sauve = true;
    const dire = (t,ko) => { const p = $('[role=status]'); p.textContent = t || ''; p.classList.toggle('ko',!!ko); };
    const borner = () => { vue.k = Math.max(1,Math.min(4,vue.k)); vue.x = Math.min(0,Math.max(W * (1 - vue.k),vue.x)); vue.y = Math.min(0,Math.max(H * (1 - vue.k),vue.y)); };
    function peindre() {
      const e = cv.width / W; g.setTransform(e * vue.k,0,0,e * vue.k,e * vue.x,e * vue.y); g.drawImage(P[i].c,0,0);
      g.lineCap = g.lineJoin = 'round'; traits[i].concat(trait ? [trait] : []).forEach(t => { g.strokeStyle = t.c; g.lineWidth = t.l; g.beginPath(); t.p.forEach((p,j) => j ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1])); if (t.p.length === 1) g.lineTo(t.p[0][0] + .1,t.p[0][1]); g.stroke(); });
      g.setTransform(e,0,0,e,0,0);
      if (cam && camOn && cam.videoWidth) { const r = 150, x = W - r - 44, y = H - r - 54, m = Math.max(r * 2 / cam.videoWidth,r * 2 / cam.videoHeight); g.save(); g.beginPath(); g.arc(x,y,r,0,7); g.clip(); g.translate(x,y); g.scale(-1,1); g.drawImage(cam,-cam.videoWidth * m / 2,-cam.videoHeight * m / 2,cam.videoWidth * m,cam.videoHeight * m); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(x,y,r,0,7); g.stroke(); }
    }
    function boucle() { if (!vivant) return; if (sale || rec) { sale = false; peindre(); if (rec) $('[data-t]').textContent = '● ' + duree((Date.now() - t0) / 1000); } raf = requestAnimationFrame(boucle); }
    function aller(n) { i = Math.max(0,Math.min(P.length - 1,n)); vue = { k:1, x:0, y:0 }; trait = null; $('.pages span').textContent = P[i].nom + ' · ' + (i + 1) + ' / ' + P.length; d.querySelectorAll('[data-p]').forEach(b => { b.disabled = b.dataset.p < 0 ? !i : i === P.length - 1; }); sale = true; }
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W,(e.clientY - r.top) / r.height * H]; }, monde = p => [(p[0] - vue.x) / vue.k,(p[1] - vue.y) / vue.k];
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} pts.set(e.pointerId,pos(e)); if (pts.size === 1) trait = { c:coul, l:9 / vue.k, p:[monde(pos(e))] }; else if (pts.size === 2) { trait = null; const [a,b] = [...pts.values()]; geste = { d:Math.hypot(a[0] - b[0],a[1] - b[1]) || 1, m:monde([(a[0] + b[0]) / 2,(a[1] + b[1]) / 2]), k:vue.k }; } sale = true; };
    cv.onpointermove = e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId,pos(e)); if (geste && pts.size > 1) { const [a,b] = [...pts.values()]; vue.k = Math.max(1,Math.min(4,geste.k * Math.hypot(a[0] - b[0],a[1] - b[1]) / geste.d)); vue.x = (a[0] + b[0]) / 2 - geste.m[0] * vue.k; vue.y = (a[1] + b[1]) / 2 - geste.m[1] * vue.k; borner(); } else if (trait) trait.p.push(monde(pos(e))); sale = true; };
    cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); if (trait && !pts.size) { if (e.type === 'pointerup') traits[i].push(trait); trait = null; } if (!pts.size) geste = null; sale = true; };
    d.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => aller(i + Number(b.dataset.p)); });
    d.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { coul = b.dataset.c; d.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed',x === b)); }; });
    $('[data-undo]').onclick = () => { traits[i].pop(); sale = true; }; $('[data-zoom]').onclick = () => { vue = { k:1, x:0, y:0 }; sale = true; };
    $('[data-cam]').onclick = e => { camOn = !camOn; e.currentTarget.setAttribute('aria-pressed',camOn); sale = true; };
    function couper() { flux?.getTracks().forEach(t => t.stop()); flux = null; cam = null; verrou?.release?.().catch?.(() => {}); verrou = null; window.NK_REC = false; }
    async function demarrer() {
      const type = MIMES.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (_) { return false; } });
      if (!type || !cv.captureStream) return dire('Ce navigateur ne sait pas enregistrer. Utilise Safari ou Chrome à jour.',true);
      attente = true; $('[data-rec]').disabled = true; dire('Autorise le micro, et la caméra si tu veux apparaître.');
      const md = navigator.mediaDevices, video = { facingMode:'user', width:{ ideal:640 }, height:{ ideal:640 } };
      flux = md ? await (camOn ? md.getUserMedia({ audio:true, video }) : md.getUserMedia({ audio:true })).catch(() => md.getUserMedia({ audio:true })).catch(() => null) : null;
      attente = false;
      if (!vivant) return couper();
      if (!flux) { $('[data-rec]').disabled = false; return dire('Micro refusé. Autorise-le dans les réglages du navigateur, puis réessaie.',true); }
      if (flux.getVideoTracks().length) { cam = document.createElement('video'); cam.muted = cam.playsInline = true; cam.srcObject = new MediaStream(flux.getVideoTracks()); cam.play().catch(() => {}); }
      for (let n = 3; n; n--) { $('[data-rec]').textContent = 'Départ dans ' + n; await new Promise(ok => setTimeout(ok,800)); if (!vivant) return couper(); }
      peindre(); const sortie = cv.captureStream(30); flux.getAudioTracks().forEach(t => sortie.addTrack(t));
      try { rec = new MediaRecorder(sortie,{ mimeType:type, videoBitsPerSecond:1300000, audioBitsPerSecond:80000 }); } catch (_) { couper(); rec = null; $('[data-rec]').disabled = false; return dire('Enregistrement impossible sur cet appareil.',true); }
      bouts = []; sauve = true; const mime = rec.mimeType || type;
      chaine = Promise.resolve().then(() => stock.debut(id,mime)).catch(() => { sauve = false; });
      rec.ondataavailable = e => { if (!e.data?.size) return; const n = bouts.push(e.data) - 1; chaine = chaine.then(() => sauve && stock.morceau(id,n,e.data)).catch(() => { sauve = false; }); };
      rec.onstop = () => { const s = (Date.now() - t0) / 1000, b = new Blob(bouts,{ type:mime }); rec = null; couper(); chaine = chaine.then(() => sauve && stock.fin(id,mime,true,s)).catch(() => {}); fermer(); if (b.size) resultat(client,b,s); else V.toast('Aucune image enregistrée. Réessaie.'); };
      t0 = Date.now(); window.NK_REC = true; rec.start(2000); navigator.wakeLock?.request('screen').then(l => { verrou = l; }).catch(() => {});
      $('[data-rec]').disabled = false; $('[data-rec]').textContent = '■ Terminer'; d.classList.add('enreg'); dire('Parle, dessine au doigt, change de page. Deux doigts pour zoomer.');
    }
    function fermer() { vivant = false; cancelAnimationFrame(raf); if (rec) { rec.onstop = null; try { rec.stop(); } catch (_) {} rec = null; } couper(); if (d.open) d.close(); d.remove(); }
    $('[data-rec]').onclick = () => { if (rec) { if (rec.state !== 'inactive') rec.stop(); } else if (!attente) demarrer(); };
    let sur = 0; const quitter = () => { if (!rec || Date.now() - sur < 4000) return fermer(); sur = Date.now(); dire('Enregistrement en cours. Touche encore « Quitter » pour l’abandonner.',true); };
    $('[data-q]').onclick = quitter; d.addEventListener('cancel',e => { e.preventDefault(); quitter(); });
    document.body.append(d); d.showModal(); aller(0); boucle(); dire('Vérifie tes pages, puis lance l’enregistrement.');
  }
  function resultat(client, blob, secondes) {
    const V = window.NK_V4, type = (blob.type || 'video/mp4').split(';')[0], u = URL.createObjectURL(blob), nom = 'NEYKRA bilan ' + client.nom.replace(/[^\p{L}\p{N} _-]/gu,'') + (/webm/.test(type) ? '.webm' : '.mp4');
    const d = V.feuille({ titre:'Bilan prêt', sous:client.nom + ' · ' + duree(secondes) + ' · ' + nb(blob.size / 1048576) + ' Mo', famille:'clients', corps:'<video class="v4-resultat" controls playsinline src="' + u + '"></video><button type="button" class="v4-b plein" data-env>Envoyer (WhatsApp ou autre)</button><p class="v4-note">Regarde le début et la fin avant d’envoyer. La prise reste sur cet appareil jusqu’à ce que tu la supprimes.</p>',
      danger:{ nom:'Supprimer cette prise', faire:() => window.neykraVideoCoach.supprimer(cleDe(client.ref)).then(() => { V.toast('Prise supprimée.'); }) } });
    d.querySelector('[data-env]').onclick = () => V.partager([new File([blob],nom,{ type })]);
    d.addEventListener('close',() => setTimeout(() => URL.revokeObjectURL(u),60000),{ once:true });
  }
  window.NK_BILAN_VIDEO = { preparer, resultat, cleDe, duree, MIMES, _pages:pagesDe };
})();

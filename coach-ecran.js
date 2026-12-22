/* Coach V5 — filmer le suivi du client : on se promène dans son appli, on dessine dessus, la voix et la caméra sont dans la vidéo.
   La page est repeinte par coach-peintre.js, car iOS interdit à une page web de filmer l’écran. Rien n’est écrit chez le client. */
(function () {
  'use strict';
  const COULEURS = ['#ffd60a','#ff3b30','#5ad5a3','#ffffff'], L = 720;
  const ic = d => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const OUTILS = [
    ['main','Naviguer',ic('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a5 5 0 0 1-3.9-1.9L4.3 15.200a1.5 1.5 0 0 1 2.3-1.900L9 15.5"/>')],
    ['stylo','Stylo',ic('<path d="M4 20l1-4L16.5 4.500a2.1 2.1 0 0 1 3 3L8 19z"/>')],
    ['fleche','Flèche',ic('<path d="M5 19L19 5M10 5h9v9"/>')],
    ['trait','Trait',ic('<path d="M4 18L20 6"/>')],
    ['cercle','Cercle',ic('<ellipse cx="12" cy="12" rx="9" ry="7"/>')],
    ['plomb','Plomb',ic('<path d="M12 3v13m0 0l-2.5 2.500L12 21l2.5-2.500z"/>')],
    ['niveau','Niveau',ic('<path d="M3 12h18M12 9v6"/>')],
    ['loupe','Zoom',ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.500L21 21M8 10.500h5M10.5 8v5"/>')]
  ];
  const B = () => window.NK_BILAN_VIDEO, dist = (a,b) => Math.hypot(a[0] - b[0],a[1] - b[1]);

  function basculer(d, scene, f, client, bouton) {
    if (d.ecran) return d.ecran.fermer();
    const win = f.contentWindow, doc = win.document, peintre = window.NK_PEINTRE.creer(win), stock = window.neykraVideoCoach, id = B().cleDe(client.ref);
    const vue = { k:1, x:0, y:0 }, pts = new Map(), traits = [];
    let outil = 'main', coul = COULEURS[0], trait = null, geste = null, glisse = null, vivant = true, sale = true, raf = 0, saleJusque = 0, dernier = 0, cout = 0;
    let rec = null, flux = null, t0 = 0, bouts = [], verrou = null, camOn = true, attente = false, chaine = Promise.resolve(), sauve = true, sur = 0;
    bouton.textContent = '✕ Outils';

    const calque = document.createElement('canvas'), cam = document.createElement('video'), sortie = document.createElement('canvas'), fond = document.createElement('canvas'), barre = document.createElement('div');
    calque.className = 'v4-calque'; cam.className = 'v4-bulle'; cam.muted = cam.playsInline = true; cam.hidden = true; sortie.className = 'v4-sortie'; barre.className = 'v4-barre-film';
    barre.innerHTML = '<p role="status"></p><div class="v4-outils-film" role="group" aria-label="Outils">' + OUTILS.map(o => '<button type="button" data-o="' + o[0] + '" aria-pressed="' + (o[0] === 'main') + '">' + o[2] + '<span>' + o[1] + '</span></button>').join('') + '</div>' +
      '<div class="v4-bas-film">' + COULEURS.map((c,i) => '<button type="button" class="pt" data-c="' + c + '" aria-pressed="' + !i + '" aria-label="' + ['Jaune','Rouge','Vert','Blanc'][i] + '" style="--c:' + c + '"></button>').join('') +
      '<button type="button" data-undo aria-label="Annuler le dernier trait">↶</button><button type="button" data-vide aria-label="Tout effacer">🗑</button><button type="button" data-cam aria-pressed="true" aria-label="Afficher ma caméra">🤳</button><button type="button" class="rec" data-rec>● Démarrer</button></div>';
    scene.append(calque,cam,sortie); d.append(barre); d.classList.add('film');
    const $ = s => barre.querySelector(s), g = calque.getContext('2d'), gs = sortie.getContext('2d',{ alpha:false }), gf = fond.getContext('2d',{ alpha:false });
    const dire = (t,ko) => { const p = $('[role=status]'); p.textContent = t || ''; p.classList.toggle('ko',!!ko); };
    let SW = 1, SH = 1;
    function mesurer() {
      SW = scene.clientWidth; SH = scene.clientHeight; const r = Math.min(3,devicePixelRatio || 1); calque.width = SW * r; calque.height = SH * r; calque.style.width = SW + 'px'; calque.style.height = SH + 'px';
      if (!rec) { sortie.width = fond.width = L; sortie.height = fond.height = Math.round(L * SH / SW / 2) * 2; } sale = true;
    }
    const RO = new ResizeObserver(mesurer); RO.observe(scene); mesurer();

    /* ---------- Dessin ---------- */
    const defile = () => win.scrollY || 0;
    // Les annotations restent accrochées au contenu : elles suivent le défilement et le zoom.
    const monde = p => [(p[0] - vue.x) / vue.k,(p[1] - vue.y) / vue.k + defile()];
    function tracer(c, t, lw) {
      const p = t.p, a = p[0], b = p.at(-1); c.strokeStyle = c.fillStyle = t.c; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round';
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 5; c.beginPath();
      if (t.o === 'stylo') { p.forEach((q,i) => i ? c.lineTo(q[0],q[1]) : c.moveTo(q[0],q[1])); if (p.length === 1) c.lineTo(a[0] + .1,a[1]); c.stroke(); }
      else if (t.o === 'trait') { c.moveTo(...a); c.lineTo(...b); c.stroke(); }
      else if (t.o === 'cercle') { c.ellipse((a[0] + b[0]) / 2,(a[1] + b[1]) / 2,Math.max(1,Math.abs(b[0] - a[0]) / 2),Math.max(1,Math.abs(b[1] - a[1]) / 2),0,0,7); c.stroke(); }
      else if (t.o === 'fleche') { const n = dist(a,b); if (n < 5) return; const r = Math.atan2(b[1] - a[1],b[0] - a[0]), z = Math.min(lw * 5,n * .5), X = b[0] - z * .7 * Math.cos(r), Y = b[1] - z * .7 * Math.sin(r); c.moveTo(...a); c.lineTo(X,Y); c.stroke(); c.beginPath(); c.moveTo(...b); c.lineTo(b[0] - z * Math.cos(r - .45),b[1] - z * Math.sin(r - .45)); c.lineTo(b[0] - z * Math.cos(r + .45),b[1] - z * Math.sin(r + .45)); c.closePath(); c.fill(); }
      else if (t.o === 'plomb' || t.o === 'niveau') { const v = t.o === 'plomb'; c.lineWidth = lw * .7; c.setLineDash([lw * 3,lw * 2.2]); const h = defile(), H = SH / vue.k, y0 = h - vue.y / vue.k; if (v) { c.moveTo(b[0],y0); c.lineTo(b[0],y0 + H); } else { c.moveTo(-vue.x / vue.k,b[1]); c.lineTo((SW - vue.x) / vue.k,b[1]); } c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(b[0],b[1],lw * 1.6,0,7); c.fill(); }
      c.shadowBlur = 0; c.shadowColor = 'transparent';
    }
    function annotations(c, e) { c.setTransform(e * vue.k,0,0,e * vue.k,e * vue.x,e * (vue.y - defile() * vue.k)); const lw = 4.2 / vue.k; traits.concat(trait ? [trait] : []).forEach(t => { try { tracer(c,t,lw); } catch (_) {} }); c.setTransform(1,0,0,1,0,0); }
    function bulle(c, e) { if (cam.hidden || !cam.videoWidth) return; const r = cam.offsetWidth / 2, x = cam.offsetLeft + r, y = cam.offsetTop + r, m = Math.max(2 * r / cam.videoWidth,2 * r / cam.videoHeight); c.save(); c.setTransform(e,0,0,e,0,0); c.beginPath(); c.arc(x,y,r,0,7); c.clip(); c.translate(x,y); c.scale(-1,1); c.drawImage(cam,-cam.videoWidth * m / 2,-cam.videoHeight * m / 2,cam.videoWidth * m,cam.videoHeight * m); c.restore(); c.save(); c.setTransform(e,0,0,e,0,0); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(x,y,r,0,7); c.stroke(); c.restore(); }
    let ecranSale = true, erreurs = 0;
    function boucle(t) {
      if (!vivant) return; raf = requestAnimationFrame(boucle);
      if (ecranSale) { ecranSale = false; f.style.transform = vue.k === 1 && !vue.x && !vue.y ? '' : 'translate(' + vue.x + 'px,' + vue.y + 'px) scale(' + vue.k + ')'; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,calque.width,calque.height); annotations(g,calque.width / SW); }
      if (!rec && !attente) return;
      if ((sale || t < saleJusque || t - dernier > 700) && t - dernier > Math.max(45,cout * 2.5)) {
        sale = false; dernier = t; const n = performance.now(), e = fond.width / SW;
        try { gf.setTransform(1,0,0,1,0,0); gf.fillStyle = '#0b111c'; gf.fillRect(0,0,fond.width,fond.height); gf.setTransform(e * vue.k,0,0,e * vue.k,e * vue.x,e * vue.y); peintre.peindre(gf,f.clientWidth,f.clientHeight); erreurs = 0; }
        catch (x) { if (++erreurs === 3) dire('Cet écran ne peut pas être filmé. Change de page.',true); while (gf.getTransform().a !== 1 && erreurs < 2) { gf.restore(); break; } }
        cout = performance.now() - n;
      }
      const e = sortie.width / SW; gs.setTransform(1,0,0,1,0,0); gs.drawImage(fond,0,0); annotations(gs,e); bulle(gs,e);
      if (rec) { const s = d.querySelector('small'); if (!s.classList.contains('on')) s.textContent = '● ' + B().duree((Date.now() - t0) / 1000); }
    }
    const salir = ms => { sale = ecranSale = true; saleJusque = Math.max(saleJusque,performance.now() + (ms || 0)); };
    peintre.pret(() => salir()); raf = requestAnimationFrame(boucle);

    /* ---------- Page du client ---------- */
    const MO = new MutationObserver(() => { peintre.change(); salir(450); }); MO.observe(doc.documentElement,{ subtree:true, childList:true, characterData:true, attributes:true });
    const auScroll = () => salir(80), auClic = e => { if (e.target.closest?.('#tabs button')) { traits.length = 0; } salir(600); }, auto = new AbortController(), S = { signal:auto.signal };
    win.addEventListener('scroll',auScroll,{ capture:true, passive:true, ...S }); doc.addEventListener('click',auClic,{ capture:true, ...S }); doc.addEventListener('input',auScroll,{ capture:true, ...S });
    // Deux doigts : zoom et déplacement, même en navigation. Un doigt : la page du client réagit normalement.
    const deux = e => [...e.touches].slice(0,2).map(t => [t.clientX * vue.k + vue.x,t.clientY * vue.k + vue.y]);
    doc.addEventListener('touchstart',e => { if (e.touches.length === 2) { e.preventDefault(); prendre(deux(e)); } },{ passive:false, capture:true, ...S });
    doc.addEventListener('touchmove',e => { if (e.touches.length === 2 && geste) { e.preventDefault(); bouger(deux(e)); } },{ passive:false, capture:true, ...S });
    doc.addEventListener('touchend',e => { if (e.touches.length < 2) geste = null; },{ capture:true, ...S });
    ['gesturestart','gesturechange'].forEach(n => { doc.addEventListener(n,e => e.preventDefault(),{ passive:false, ...S }); d.addEventListener(n,e => e.preventDefault(),{ passive:false, ...S }); });
    const roue = e => { if (!e.ctrlKey) return; e.preventDefault(); const r = scene.getBoundingClientRect(), dans = e.currentTarget === doc, p = dans ? [e.clientX * vue.k + vue.x,e.clientY * vue.k + vue.y] : [e.clientX - r.left,e.clientY - r.top]; zoomer(p,vue.k * Math.exp(-e.deltaY / 200)); };
    doc.addEventListener('wheel',roue,{ passive:false, ...S }); calque.addEventListener('wheel',e => { if (e.ctrlKey) roue(e); else win.scrollBy(0,e.deltaY); },{ passive:false });
    const borner = () => { vue.k = Math.max(1,Math.min(4,vue.k)); vue.x = Math.min(0,Math.max(SW * (1 - vue.k),vue.x)); vue.y = Math.min(0,Math.max(SH * (1 - vue.k),vue.y)); salir(); };
    function zoomer(p, k) { k = Math.max(1,Math.min(4,k)); vue.x = p[0] - (p[0] - vue.x) * k / vue.k; vue.y = p[1] - (p[1] - vue.y) * k / vue.k; vue.k = k; borner(); }
    const milieu = q => [(q[0][0] + q[1][0]) / 2,(q[0][1] + q[1][1]) / 2];
    function prendre(q) { trait = null; geste = { d:Math.max(20,dist(...q)), k:vue.k, m:milieu(q) }; geste.w = [(geste.m[0] - vue.x) / vue.k,(geste.m[1] - vue.y) / vue.k]; geste.y = geste.m[1]; }
    function bouger(q) { const m = milieu(q); vue.k = Math.max(1,Math.min(4,geste.k * dist(...q) / geste.d)); vue.x = m[0] - geste.w[0] * vue.k; const y = m[1] - geste.w[1] * vue.k; vue.y = y; borner(); const reste = y - vue.y; if (Math.abs(reste) > 1) { win.scrollBy(0,-reste / vue.k); geste.w[1] = (m[1] - vue.y) / vue.k; } }

    const pos = e => { const r = calque.getBoundingClientRect(); return [e.clientX - r.left,e.clientY - r.top]; };
    calque.onpointerdown = e => { e.preventDefault(); try { calque.setPointerCapture(e.pointerId); } catch (_) {} const p = pos(e); pts.set(e.pointerId,p); if (pts.size === 2) prendre([...pts.values()]); else if (pts.size === 1) { if (outil === 'loupe') glisse = { p, x:vue.x, y:vue.y, bouge:false }; else trait = { o:outil, c:coul, p:[monde(p)] }; } ecranSale = true; };
    calque.onpointermove = e => { if (!pts.has(e.pointerId)) return; const p = pos(e); pts.set(e.pointerId,p); if (geste && pts.size > 1) bouger([...pts.values()]); else if (glisse) { if (dist(p,glisse.p) > 8) glisse.bouge = true; if (glisse.bouge) { vue.x = glisse.x + p[0] - glisse.p[0]; vue.y = glisse.y + p[1] - glisse.p[1]; borner(); } } else if (trait) (e.getCoalescedEvents?.() || [e]).forEach(x => trait.p.push(monde(pos(x)))); ecranSale = true; };
    calque.onpointerup = calque.onpointercancel = e => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (glisse && !glisse.bouge && e.type === 'pointerup' && p) zoomer(p,vue.k > 1.2 ? 1 : 2.2); glisse = null; if (trait) { const t = trait; trait = null; if (e.type === 'pointerup' && (/stylo|plomb|niveau/.test(t.o) || dist(t.p[0],t.p.at(-1)) > 6)) traits.push(t); } if (pts.size < 2) geste = null; ecranSale = true; };

    /* ---------- Outils ---------- */
    const AIDE = { main:'Balade-toi dans son appli. Deux doigts pour zoomer.', stylo:'Un doigt dessine, deux doigts déplacent.', fleche:'Glisse du départ vers la pointe.', trait:'Glisse pour tirer un trait droit.', cercle:'Glisse en diagonale pour entourer.', plomb:'Touche l’endroit : ligne verticale.', niveau:'Touche l’endroit : ligne horizontale.', loupe:'Touche pour zoomer, retouche pour revenir.' };
    barre.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { outil = b.dataset.o; barre.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed',x === b)); calque.classList.toggle('actif',outil !== 'main'); dire(AIDE[outil]); }; });
    barre.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { coul = b.dataset.c; barre.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed',x === b)); if (outil === 'main' || outil === 'loupe') $('[data-o=stylo]').click(); }; });
    $('[data-undo]').onclick = () => { traits.pop(); ecranSale = true; }; $('[data-vide]').onclick = () => { traits.length = 0; ecranSale = true; };
    $('[data-cam]').onclick = e => { camOn = !camOn; e.currentTarget.setAttribute('aria-pressed',camOn); cam.hidden = !camOn || !flux?.getVideoTracks().length; };
    let pc = null; cam.onpointerdown = e => { e.preventDefault(); cam.setPointerCapture(e.pointerId); pc = [e.clientX - cam.offsetLeft,e.clientY - cam.offsetTop]; }; cam.onpointermove = e => { if (!pc) return; cam.style.left = Math.max(4,Math.min(SW - cam.offsetWidth - 4,e.clientX - pc[0])) + 'px'; cam.style.top = Math.max(4,Math.min(SH - cam.offsetHeight - 4,e.clientY - pc[1])) + 'px'; cam.style.right = cam.style.bottom = 'auto'; }; cam.onpointerup = cam.onpointercancel = () => { pc = null; };

    /* ---------- Enregistrement ---------- */
    function couper() { flux?.getTracks().forEach(t => t.stop()); flux = null; cam.srcObject = null; cam.hidden = true; verrou?.release?.().catch?.(() => {}); verrou = null; window.NK_REC = false; }
    function repos() { attente = false; $('[data-rec]').disabled = false; $('[data-rec]').textContent = '● Démarrer'; d.classList.remove('enreg'); d.querySelector('small').textContent = 'Lecture seule'; mesurer(); }
    async function demarrer() {
      const type = B().MIMES.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (_) { return false; } });
      if (!type || !sortie.captureStream) return dire('Ce navigateur ne sait pas enregistrer. Utilise Safari ou Chrome à jour.',true);
      attente = true; $('[data-rec]').disabled = true; dire('Autorise le micro, et la caméra si tu veux apparaître.');
      const md = navigator.mediaDevices, video = { facingMode:'user', width:{ ideal:640 }, height:{ ideal:640 } };
      flux = md ? await (camOn ? md.getUserMedia({ audio:true, video }) : md.getUserMedia({ audio:true })).catch(() => md.getUserMedia({ audio:true })).catch(() => null) : null;
      if (!vivant) return couper();
      if (!flux) { repos(); return dire('Micro refusé. Autorise-le dans les réglages du navigateur, puis réessaie.',true); }
      if (flux.getVideoTracks().length) { cam.srcObject = new MediaStream(flux.getVideoTracks()); cam.hidden = !camOn; cam.play().catch(() => {}); }
      salir(1500); for (let n = 3; n; n--) { $('[data-rec]').textContent = 'Départ dans ' + n; await new Promise(ok => setTimeout(ok,800)); if (!vivant) return couper(); }
      let s; try { s = sortie.captureStream(30); flux.getAudioTracks().forEach(t => s.addTrack(t)); rec = new MediaRecorder(s,{ mimeType:type, videoBitsPerSecond:2200000, audioBitsPerSecond:96000 }); }
      catch (_) { couper(); rec = null; repos(); return dire('Enregistrement impossible sur cet appareil.',true); }
      bouts = []; sauve = true; const mime = rec.mimeType || type;
      chaine = Promise.resolve().then(() => stock.debut(id,mime)).catch(() => { sauve = false; });
      rec.ondataavailable = e => { if (!e.data?.size) return; const n = bouts.push(e.data) - 1; chaine = chaine.then(() => sauve && stock.morceau(id,n,e.data)).catch(() => { sauve = false; }); };
      rec.onstop = () => { const n = (Date.now() - t0) / 1000, b = new Blob(bouts,{ type:mime }); rec = null; couper(); repos(); dire(''); chaine = chaine.then(() => sauve && stock.fin(id,mime,true,n)).catch(() => {}); if (b.size) B().resultat(client,b,n); else window.NK_V4.toast('Aucune image enregistrée. Réessaie.'); };
      attente = false; t0 = Date.now(); window.NK_REC = true; rec.start(2000); navigator.wakeLock?.request('screen').then(l => { verrou = l; }).catch(() => {});
      $('[data-rec]').disabled = false; $('[data-rec]').textContent = '■ Terminer'; d.classList.add('enreg'); dire('Ça tourne. Parle, navigue, dessine.');
    }
    $('[data-rec]').onclick = () => { if (rec) { if (rec.state !== 'inactive') rec.stop(); } else if (!attente) demarrer(); };
    // iOS coupe la caméra et le micro en arrière-plan : on termine proprement, la prise est gardée.
    document.addEventListener('visibilitychange',() => { if (document.hidden && rec?.state === 'recording') rec.stop(); },S);
    d.garder = () => { if (!rec || Date.now() - sur < 4000) return false; sur = Date.now(); dire('Enregistrement en cours. Touche encore pour quitter et l’abandonner.',true); return true; };
    function fermer() {
      if (d.garder()) return; vivant = false; cancelAnimationFrame(raf); if (rec) { rec.onstop = null; try { rec.stop(); } catch (_) {} rec = null; stock.supprimer?.(id).catch?.(() => {}); }
      couper(); MO.disconnect(); RO.disconnect(); auto.abort(); [calque,cam,sortie,barre].forEach(x => x.remove()); f.style.transform = ''; d.classList.remove('film','enreg'); d.ecran = d.garder = null; bouton.textContent = '● Filmer'; const s = d.querySelector('small'); if (s) s.textContent = 'Lecture seule';
    }
    d.addEventListener('close',() => { if (d.ecran) { sur = Date.now(); fermer(); } },{ once:true });
    d.ecran = { fermer, _traits:traits, _vue:vue, _cout:() => cout }; dire(AIDE.main);
  }
  window.NK_ECRAN = { basculer };
})();

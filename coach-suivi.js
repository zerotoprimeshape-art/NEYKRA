/* Coach V4 — suivi du client depuis l’appli coach : grade, et consultation de son appli en lecture seule.
   Le jeton du client reste en mémoire vive : il n’est ni enregistré, ni affiché, ni placé dans une adresse. */
(function () {
  'use strict';
  const CLE = 'nk_v4_grades', NIVEAUX = ['bronze','argent','or','platine','diamant'], jetons = new Map(), encours = new Map();
  let session = null, purge = 0;
  const local = () => window.NK_COACH_VAULT?.local || localStorage;
  const lire = () => { try { return JSON.parse(local().getItem(CLE) || '{}'); } catch (_) { return {}; } };
  const ecrire = v => { try { local().setItem(CLE,JSON.stringify(v)); } catch (_) {} };
  function vider() { purge++; jetons.clear(); encours.clear(); document.querySelector('.v4-suivi')?.fermer?.(true); }

  async function jeton(ref, api) {
    if (jetons.has(ref)) return jetons.get(ref);
    const p = purge, r = await api({ a:'coach_admin_acces', op:'reveler', ref });
    if (p !== purge) throw Error('Session terminée.');
    jetons.set(ref,r.token); return r.token;
  }
  /* Même calcul que succes.js côté client : succès ouverts + points d’entraînement. */
  async function profil(k) {
    const r = await commeClient(k,{ a:'succes' });
    if (!r.ok || r.besoinPseudo) return { succes:r, journal:null };
    // Journal vide, daté de demain : le serveur renvoie celui du client sans le modifier (fusion par identifiant et date la plus ancienne).
    const j = await commeClient(k,{ a:'training_v4', journal:{ debut:Date.now() + 8e7, week:{}, plan:[], seances:[], actions:[] } });
    if (!j.ok) throw Error('Points d’entraînement indisponibles.');
    let xp = 0, annuel = false;
    if (j.journal?.plan?.length) { const c = NEYKRA.calculer(window.NK_TRAINING_DATA.cat,{ ...j.journal, maintenant:Date.now() + 1 }); xp = c.xp; annuel = c.bilans.some(b => b.ok); }
    const attente = (r.succes || []).reduce((n,s) => n + (s.gagne && !s.ouvert ? Number(s.pts) || 0 : 0),0);
    return { succes:r, journal:j.journal, pts:Math.max(0,(Number(r.score) || 0) - attente) + xp, annuel };
  }
  const commeClient = (k,body) => fetch(window.NEKRA_API,{ method:'POST', cache:'no-store', credentials:'omit', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:JSON.stringify({ ...body, k }) }).then(r => r.json());

  /* ---------- Grades ---------- */
  function grade(s) {
    if (!s || !Number.isFinite(s.pts)) return null;
    const g = NEYKRA.grade(s.pts,s.annuel === true), n = g.index < 0 ? 'aucun' : NIVEAUX[Math.floor(g.index / 6)];
    return { nom:g.nom, niveau:n, pts:s.pts, suivant:g.suivant };
  }
  const deRef = ref => { const s = lire()[ref]; return s ? { ...grade(s), pseudo:s.pseudo, sans:s.sans } : null; };
  function pastille(ref, esc) {
    const g = deRef(ref); if (!g) return '';
    return g.sans ? '<span class="v4-grade" data-niveau="aucun">Pas encore de pseudo</span>' : '<span class="v4-grade" data-niveau="' + g.niveau + '"><i aria-hidden="true"></i>' + esc(g.nom) + ' · ' + g.pts + ' pts</span>';
  }
  async function actualiserGrades(clients, api, fini, force) {
    if (encours.has('grades')) return; encours.set('grades',1);
    const p = purge, vieux = Date.now() - 6 * 3600e3, faire = clients.filter(c => c.enLigne && (force || !(lire()[c.ref]?.t > vieux))); let change = 0, fort = false, rates = 0;
    for (const c of faire) {
      if (p !== purge || fort) break;
      try {
        const k = await jeton(c.ref,api), x = await profil(k), r = x.succes;
        if (p !== purge) break;
        if (!r.ok) { rates++; continue; }
        const v = lire(); v[c.ref] = r.besoinPseudo ? { t:Date.now(), sans:true } : { t:Date.now(), pts:x.pts, pseudo:String(r.pseudo || '').slice(0,45), annuel:x.annuel };
        ecrire(v); change++;
      } catch (e) { if (e?.err === 'COACH_PIN_AUTH_FORTE') fort = true; else rates++; }
    }
    encours.delete('grades'); if (p === purge) { fini?.({ change, fort, rates }); }
  }

  /* ---------- Consultation en lecture seule ---------- */
  // Liste fermée : toute action inconnue est refusée, y compris celles qu’on ajoutera plus tard.
  const LECTURES = ['tout','etat','seance','repas','tracking','roadmap','plan','evolution','supplementation','equivalences','courses','historique','aliments','recettes','recettes_liste','recette_fiche','recette_images','photo_liste','photo_donnee','photo_mesures','mesures_s0_lire','sante','protocole','physio','bilan','kn_public','kn_img','illustration_exercice','media_liste','correction_morceau','maladie_etat'];
  const LECTURES_OP = ['organisation','achat_etat','guide_etat','kn_etat','achat_cat','ma_communaute'];
  function garde(cfg) {
    // Exécuté dans la page du client, avant tous ses scripts.
    const mem = () => { const m = new Map(); return { getItem:k => m.has(String(k)) ? m.get(String(k)) : null, setItem:(k,v) => { m.set(String(k),String(v)); }, removeItem:k => { m.delete(String(k)); }, clear:() => m.clear(), key:i => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
    const L = mem(), poser = (o,n,v) => Object.defineProperty(o,n,{ value:v, configurable:false, writable:false });
    L.setItem('nk_token',JSON.stringify(cfg.k)); L.setItem('nk_splash_v2','1'); L.setItem('nk_tuto','1'); L.setItem('nk_son',cfg.son ? '1' : '0');
    poser(window,'localStorage',L); poser(window,'sessionStorage',mem());
    poser(window,'indexedDB',undefined); poser(window,'caches',undefined);
    try { poser(navigator,'serviceWorker',undefined); } catch (_) {}
    try { poser(navigator,'sendBeacon',() => false); } catch (_) {}
    const F = window.fetch.bind(window), non = () => { parent.postMessage({ v4:'lecture' },location.origin === 'null' ? '*' : location.origin); return Promise.resolve(new Response(JSON.stringify({ ok:false, err:'LECTURE_SEULE' }),{ headers:{ 'Content-Type':'application/json' } })); };
    window.fetch = function (u, o) {
      const url = String(u?.url || u), api = String(window.NEKRA_API || cfg.api);
      if (url.split('?')[0] !== api.split('?')[0]) return !o || !o.method || /^(GET|HEAD)$/i.test(o.method) ? F(u,o) : non();
      let b; try { b = JSON.parse(o.body); } catch (_) { return non(); }
      if (b.a === 'succes') return cfg.succes ? Promise.resolve(new Response(JSON.stringify(cfg.succes))) : non();
      if (b.a === 'training_v4') return cfg.journal ? Promise.resolve(new Response(JSON.stringify({ ok:true, journal:cfg.journal }))) : non();
      const ok = b.k === cfg.k && (cfg.lectures.includes(b.a) || (cfg.lecturesOp.includes(b.a) && b.op === 'lire'));
      return ok ? F(u,o) : non();
    };
    const X = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m) { if (!/^(GET|HEAD)$/i.test(m)) throw Error('Lecture seule'); return X.apply(this,arguments); };
  }
  async function ouvrir(client, api, o) {
    document.querySelector('.v4-suivi')?.fermer?.(true);
    const d = document.createElement('dialog'), esc = window.NK_V4.esc; d.className = 'v4-suivi'; d.setAttribute('aria-label','Suivi de ' + client.nom);
    d.innerHTML = '<header><button type="button" class="v4-retour" data-f>‹ Retour</button><div><b>' + esc(client.nom) + '</b><small>Lecture seule</small></div><button type="button" class="v4-b court" data-b disabled>● Filmer</button></header><p role="status">Ouverture de son suivi…</p>';
    d.fermer = force => { if (force === true || !d.garder?.()) d.close(); }; d.addEventListener('close',() => { removeEventListener('message',ecoute); d.remove(); },{ once:true });
    let f = null, dernier = 0;
    const ecoute = e => { if (e.source === f?.contentWindow && e.data?.v4 === 'lecture' && Date.now() - dernier > 6000 && Date.now() - ouvert > 9000) { dernier = Date.now(); const s = d.querySelector('small'); s.textContent = 'Lecture seule : rien ne change chez lui'; s.classList.add('on'); setTimeout(() => { s.textContent = 'Lecture seule'; s.classList.remove('on'); },3500); } };
    const ouvert = Date.now(); addEventListener('message',ecoute);
    d.addEventListener('cancel',e => { if (d.garder?.()) e.preventDefault(); });
    d.querySelector('[data-f]').onclick = () => d.fermer();
    document.body.append(d); d.showModal();
    try {
      const p = purge, k = await jeton(client.ref,api);
      const [page,x] = await Promise.all([fetch('index.html',{ cache:'no-store' }).then(r => { if (!r.ok) throw Error(); return r.text(); }),profil(k).catch(() => null)]);
      if (p !== purge || !d.isConnected) return;
      const cfg = JSON.stringify({ k, api:window.NEKRA_API, lectures:LECTURES, lecturesOp:LECTURES_OP, succes:x?.succes?.ok ? x.succes : null, journal:x?.journal || null, son:false }).replace(/</g,'\\u003c');
      const debut = '<base href="' + esc(new URL('./',location.href).href) + '"><script>(' + garde.toString() + ')(' + cfg + ');<\/script>';
      if (!/<head[^>]*>/i.test(page)) throw Error();
      f = document.createElement('iframe'); f.title = 'Application de ' + client.nom; f.referrerPolicy = 'no-referrer';
      f.srcdoc = page.replace(/<head[^>]*>/i,m => m + debut);
      const scene = document.createElement('div'); scene.className = 'v4-scene-suivi'; scene.append(f); d.querySelector('[role=status]').replaceWith(scene);
      const b = d.querySelector('[data-b]'); f.addEventListener('load',() => { b.disabled = false; },{ once:true }); b.onclick = () => window.NK_ECRAN.basculer(d,scene,f,client,b);
    } catch (e) {
      const s = d.querySelector('[role=status]'); if (!s) return;
      if (e?.err === 'COACH_PIN_AUTH_FORTE') { d.fermer(true); connexion(o.complete); }
      else s.textContent = e?.err === 'LIEN_INDISPONIBLE' ? 'Son lien personnel ne peut pas être récupéré. Dans sa fiche : Accès client, puis « Générer un lien personnel ». L’ancien lien continue de marcher.' : 'Suivi indisponible. Vérifie ta connexion et réessaie.';
    }
  }
  function connexion(complete) {
    window.NK_V4.feuille({ titre:'Connexion complète nécessaire', sous:'Ton code PIN suffit pour le quotidien. Ouvrir le suivi d’un client demande ton code coach et ta double vérification.', famille:'clients', liste:[{ nom:'Me connecter complètement', faire:complete }] });
  }
  window.NK_SUIVI = { ouvrir, actualiserGrades, pastille, deRef, vider, connexion, _garde:garde, LECTURES, LECTURES_OP };
})();

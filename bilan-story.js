/* Récapitulatif de fin de semaine. Le PNG est généré sur l’appareil. */
(function () {
  'use strict';
  const macros = ['Calories', 'Protéines', 'Glucides', 'Lipides'];
  const couleurs = ['#ffe9a9', '#fac9c9', '#b6e2d3', '#d8c9f1'];
  const jours = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
  const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  const entier = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  const fmtPoids = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  const dateLongue = new Intl.DateTimeFormat('fr-FR', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
  const reduire = matchMedia('(prefers-reduced-motion: reduce)');
  const brutNum = v => {
    if (v == null || !String(v).trim()) return null;
    const n = Number(String(v).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-'));
    return Number.isFinite(n) ? n : null;
  };
  const sem = s => window.NK_AUJOURDHUI.semaine(s);
  const moyenne = valeurs => valeurs.length ? valeurs.reduce((a,b) => a+b, 0) / valeurs.length : null;
  const valeur = (n, unite) => n == null ? '—' : fmt.format(n) + ' ' + unite;
  const kilos = n => n == null ? '—' : fmtPoids.format(n) + ' kg';
  const signe = n => (n > 0 ? '+' : '') + fmt.format(n).replace('-', '−');
  const compteDemo = 'zerotoprimeshape';
  const cleDemo = 'nk_story_demo_vue_v2:' + compteDemo;
  let dialogue, logoPromise;
  const memoire = new Map();

  function cle(scope, semaine) { return scope + ':story:' + semaine; }
  function lire(k) {
    if (memoire.has(k)) return memoire.get(k);
    try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; }
  }
  function retenir(k, v) {
    memoire.set(k, v);
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function logo() {
    if (!logoPromise) logoPromise = new Promise((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => { logoPromise = null; reject(new Error('Logo')); };
      im.src = 'images/logo-neykra.png';
    });
    return logoPromise;
  }
  function dateSuivi(s, i) {
    const texte = String(s || '');
    const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(texte);
    const fr = /(?:^|\s)(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/.exec(texte);
    if (iso) return new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3]));
    if (!fr) return null;
    if (fr[3]) return new Date(Date.UTC(+fr[3] < 100 ? +fr[3] + 2000 : +fr[3], +fr[2] - 1, +fr[1]));
    // Les dates jour/mois sans année viennent de la semaine que le Tracking affiche.
    const an = Number(new Intl.DateTimeFormat('fr-FR', {year:'numeric', timeZone:'Europe/Paris'}).format(new Date()));
    const dates = [-1, 0, 1].map(ecart => new Date(Date.UTC(an + ecart, +fr[2] - 1, +fr[1])));
    return dates.sort((a,b) => Math.abs(a - Date.now()) - Math.abs(b - Date.now())).find(d => d.getUTCDay() === i) || dates[0];
  }
  function seancesDeLaSemaine(logbook, semaine) {
    if (sem(logbook?.semaine) !== semaine || !Array.isArray(logbook.seances) ||
        !logbook.seances.every(s => sem(logbook.donnees?.[s.i]?.semaine) === semaine &&
          Array.isArray(logbook.donnees[s.i].exos))) return null;
    const terminee = serie => serie.reps != null;
    const seances = logbook.seances.filter(s => {
      const series = logbook.donnees[s.i].exos.flatMap(ex => ex.series || []);
      return series.length > 0 && series.every(terminee);
    }).map(s => ({
      titre: s.titre || 'Séance ' + (+s.i + 1),
      exercices: logbook.donnees[s.i].exos.filter(ex => ex.series?.some(terminee)).map(ex => ex.nom).filter(Boolean)
    }));
    return { prevues: logbook.seances.length, seances };
  }
  function tonnage(evolution, semaine) {
    const totaux = (evolution?.seances || []).map(s => brutNum(s.tot?.find(t => sem(t[0]) === semaine)?.[1]))
      .filter(v => v != null);
    return totaux.length ? totaux.reduce((a,b) => a+b, 0) : null;
  }
  async function donnees(api, semaine, cacheLogbook) {
    const [roadmap, suivi, evolution, logbook] = await Promise.all([
      api({ a:'roadmap' }, 18000), api({ a:'tracking' }, 18000), api({ a:'evolution' }, 18000),
      api({ a:'tout' }, 18000).catch(() => null), window.NK_SUCCES?.charger(true)
    ]);
    const mesures = roadmap.semaines?.find(w => sem(w.s) === semaine)?.mesures;
    const poidsSemaine = n => {
      const cellule = roadmap.semaines?.find(w => sem(w.s) === n)?.ch?.find(c => /^poids(?: moyen)?$/i.test(c[0]));
      const serie = brutNum(roadmap.poids?.find(w => sem(w.s) === n)?.p);
      const ligne = brutNum(String(cellule?.[1] ?? '').replace(/\s*kg\s*$/i, ''));
      return serie > 0 ? serie : ligne > 0 ? ligne : null;
    };
    const suiviSemaine = sem(suivi.sem) === semaine ? suivi : null;
    const colonne = suiviSemaine?.champs?.findIndex(c => c.c === 'I') ?? -1;
    const pesees = Array.from({length: 7}, (_, i) => {
      const p = colonne >= 0 ? brutNum(suiviSemaine.v?.[i]?.[colonne]) : null;
      const date = dateSuivi(suiviSemaine?.jours?.[i]?.date, i);
      return { poids: p > 0 ? p : null, date: date?.toISOString() };
    });
    return { semaine, pesees, poids: moyenne(pesees.map(p => p.poids).filter(p => p != null)) ?? poidsSemaine(semaine),
      poidsAvant: poidsSemaine(semaine - 1), joursNutrition: Math.max(0, Math.min(7, Number(mesures?.jours) || 0)),
      nutrition: macros.map((_, i) => brutNum(mesures?.nut?.[i]?.[0])),
      profil: window.NK_SUCCES?.profilScore(), tonnage: tonnage(evolution,semaine), tonnageAvant: tonnage(evolution,semaine-1),
      ...(seancesDeLaSemaine(logbook, semaine) ?? seancesDeLaSemaine(cacheLogbook, semaine) ?? { prevues:null, seances:[] }) };
  }

  function dessin(d, marque) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1920;
    const c = canvas.getContext('2d');
    const ink = '#f2f5fc', mut = '#b7c8df', accent = '#a5ceff', panel = '#111c30';
    function cadre(x,y,w,h,r,f,b) {
      c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=f; c.fill();
      if (b) { c.strokeStyle=b; c.lineWidth=2; c.stroke(); }
    }
    function texte(s,x,y,t,h=ink,max=900,p=700,align='left') {
      c.font=p+' '+t+'px Manrope, system-ui, sans-serif';
      while (t > 14 && c.measureText(s).width > max) c.font=p+' '+(--t)+'px Manrope, system-ui, sans-serif';
      c.fillStyle=h; c.textAlign=align; c.fillText(s,x,y,max);
    }
    function trait(x,y,a,b,h='#34445a',w=1) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(a,b); c.strokeStyle=h; c.lineWidth=w; c.stroke();
    }
    function titre(s,y) { texte(s,72,y,26,accent); }
    const fond=c.createLinearGradient(0,0,0,1920);
    fond.addColorStop(0,'#06080c'); fond.addColorStop(.35,'#080c14');
    fond.addColorStop(.67,'#101d33'); fond.addColorStop(1,'#1a3b68');
    c.fillStyle=fond; c.fillRect(0,0,1080,1920);
    c.globalCompositeOperation='screen';
    c.drawImage(marque,57,64,372,28,72,131,250,19);
    c.globalCompositeOperation='source-over';
    texte('Semaine '+String(d.semaine).padStart(2,'0')+' validée',72,277,85,ink,936,800);
    const dates = d.pesees.flatMap((p,i) => p.date ? [Date.parse(p.date) - i * 86400000] : []);
    if (dates.length) texte(dateLongue.formatRange(dates[0],dates[0]+6*86400000),76,337,28,mut);
    const p=d.profil;
    const grade=p?.grade ? p.couleur : '#edae77';
    cadre(72,364,936,142,24,'#1d1b20',p?.grade ? grade+'85' : '#805a41');
    cadre(96,402,65,65,17,'#171922',grade+'85');
    trait(111,440,128,419,grade,5); trait(128,419,145,440,grade,5);
    texte(p?.pseudo || 'Mon bilan',180,421,36,ink,485);
    texte(p?.grade || (p ? 'Pas encore de grade' : 'Grade indisponible'),180,466,28,grade,280);
    if (p) texte(entier.format(p.score)+' pts',668,466,28,grade,155,700,'right');
    if (p?.prochainRang) {
      trait(693,389,693,482,'#67584e',2);
      texte('Prochain grade',721,420,23,mut,250,500);
      texte(p.prochainRang,721,466,30,p.couleurProchainRang,145);
      texte(entier.format(p.seuilRang)+' pts',976,466,24,mut,103,700,'right');
    }
    titre(d.joursNutrition ? 'NUTRITION · MOYENNE SUR '+d.joursNutrition+' JOUR'+(d.joursNutrition > 1 ? 'S' : '')+
      (d.joursNutrition < 7 ? ' SUR 7' : '') : 'NUTRITION · AUCUN JOUR RENSEIGNÉ',575);
    macros.forEach((nom,i) => {
      const x=72+i*237, n=d.joursNutrition ? d.nutrition[i] : null;
      cadre(x,595,225,108,19,'#111318',couleurs[i]);
      texte(nom,x+17,636,23,couleurs[i]);
      texte(n == null ? '—' : entier.format(n)+(i ? ' g' : ' kcal'),x+17,678,33,ink,190);
    });
    titre('POIDS MOYEN',769);
    cadre(72,791,936,156,27,'#132542','#5477a7');
    texte('Semaine N−1',98,843,24,mut);
    texte(kilos(d.poidsAvant),96,907,51,ink,245);
    trait(350,889,410,889,accent,4); trait(395,876,410,889,accent,4); trait(410,889,395,902,accent,4);
    texte('Cette semaine',473,843,24,accent);
    texte(kilos(d.poids),470,907,55,ink,245);
    trait(735,818,735,920,'#49678f',2);
    texte('Écart',977,843,24,mut,200,700,'right');
    texte(d.poids != null && d.poidsAvant != null ? signe(Math.round((d.poids-d.poidsAvant)*1000))+' g' : '—',979,907,49,accent,216,700,'right');

    cadre(72,972,586,278,23,panel); cadre(677,972,331,278,23,panel);
    const mesures = d.pesees.filter(p => p.poids != null);
    texte('Évolution des pesées',95,1008,26);
    texte('Pesées · '+mesures.length+' / 7',699,1008,26);
    if (mesures.length) {
      const haut=Math.max(...mesures.map(p => p.poids)), bas=Math.min(...mesures.map(p => p.poids));
      const x=i => 200+i*70;
      const y=n => haut===bas ? 1116 : 1063+(haut-n)*105/(haut-bas);
      for (const n of new Set([haut,bas])) {
        trait(x(0),y(n),x(6),y(n),'#354964');
        texte(kilos(n),95,y(n)+6,19,mut,96,500);
      }
      let precedent;
      d.pesees.forEach((p,i) => {
        if (p.poids == null) { precedent = null; return; }
        const py=y(p.poids);
        if (precedent) trait(precedent[0],precedent[1],x(i),py,accent,4);
        c.beginPath(); c.arc(x(i),py,5,0,2*Math.PI); c.fillStyle=accent; c.fill();
        precedent=[x(i),py];
      });
      d.pesees.forEach((p,i) => texte(p.date ? String(new Date(p.date).getUTCDate()) : jours[i],x(i),1219,18,mut,54,500,'center'));
    } else texte('Aucune pesée disponible',95,1125,24,mut);
    d.pesees.forEach((p,i) => {
      const y=1048+i*27;
      texte(jours[i]+(p.date ? ' '+new Date(p.date).getUTCDate() : ''),699,y,20,mut,125,500);
      texte(kilos(p.poids),983,y,21,ink,140,700,'right');
    });

    titre('ENTRAÎNEMENT',1320);
    cadre(72,1341,447,126,22,'#162941','#4b6a95'); cadre(538,1341,470,126,22,panel);
    texte('Séances réalisées',95,1377,24,accent);
    texte(d.prevues == null ? '—' : d.seances.length+' / '+d.prevues,94,1441,60,ink);
    texte('Tonnage soulevé',561,1377,23,mut);
    texte(valeur(d.tonnage == null ? null : d.tonnage/1000,'t'),560,1440,48,ink,225);
    if (d.tonnage != null && d.tonnageAvant != null) {
      texte(signe(Math.round((d.tonnage-d.tonnageAvant)/10)/100)+' t',982,1416,30,accent,176,700,'right');
      texte('VS SEMAINE N−1',982,1447,20,mut,175,500,'right');
    }

    const hauteur=Math.min(300,Math.max(108,d.seances.length*60+28));
    cadre(72,1491,936,hauteur,22,panel);
    if (!d.seances.length) texte(d.prevues == null ? 'Détail des séances indisponible' : 'Aucune séance terminée cette semaine',95,1555,25,mut);
    const limite = Math.min(d.seances.length, 6), pas=(hauteur-22)/Math.max(limite,1);
    d.seances.slice(0,limite).forEach((s,i) => {
      const y=1510+i*pas;
      texte(s.titre,95,y+24,24,ink,137);
      let exos=s.exercices.join(' · ');
      c.font='400 23px Manrope, system-ui, sans-serif';
      while (exos && c.measureText(exos+'…').width > 726) exos=exos.slice(0,-1);
      const autre = i === limite-1 ? d.seances.length-limite : 0;
      if (autre) exos='+'+autre+' autre'+(autre>1?'s':'')+' séance'+(autre>1?'s':'')+' dans le Logbook';
      else if (exos.length < s.exercices.join(' · ').length) exos=exos.trimEnd()+'…';
      texte(exos,247,y+24,23,mut,733,400);
      if (i<limite-1) trait(96,y+pas-7,984,y+pas-7);
    });
    texte('La précision au service de ta transformation',540,1871,26,ink,840,700,'center');
    return new Promise((resolve,reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG')), 'image/png'));
  }

  const sceneBilan = `<div class="nk-bilan-scene" aria-hidden="true">
    <i class="nk-bilan-onde"></i>
    <svg viewBox="0 0 280 210" focusable="false">
      <g class="nk-bilan-feuille">
        <path d="M75 26h87l24 24v133a10 10 0 0 1-10 10H75a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10Z" fill="#132744" stroke="#84b4f7" stroke-width="2"/>
        <path d="M162 26v24h24" fill="#233e64" stroke="#84b4f7" stroke-width="2"/>
        <path d="M88 66h35" stroke="#c6e1ff" stroke-width="5" stroke-linecap="round"/>
        <path class="nk-bilan-encre" d="M88 91h70m-70 18h61m-61 18h48" pathLength="100" fill="none" stroke="#82baff" stroke-width="3" stroke-linecap="round"/>
        <rect class="nk-bilan-case" x="88" y="146" width="23" height="23" rx="5" fill="#15243d" stroke="#8ebfff" stroke-width="2"/>
        <path class="nk-bilan-coche" d="m93 157 5 5 9-10" pathLength="20" fill="none" stroke="#eff7ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="nk-bilan-stylo"><path d="m209 91 8 8-29 29-11 3 3-11Z" fill="#a5ceff"/><path d="m177 131 3-11 8 8Z" fill="#3b8cff"/><path d="m209 91 5-5a3 3 0 0 1 4 0l4 4a3 3 0 0 1 0 4l-5 5Z" fill="#407ccd"/></g>
      </g>
      <g class="nk-bilan-coffre">
        <rect x="61" y="37" width="158" height="143" rx="18" fill="#1e375c" stroke="#85b8fb" stroke-width="2"/>
        <rect x="73" y="49" width="134" height="119" rx="12" fill="#080f21" stroke="#365d8e" stroke-width="2"/>
        <g class="nk-bilan-but">
          <rect x="111" y="67" width="64" height="84" rx="6" fill="#e1eeff" stroke="#83b9ff" stroke-width="2"/>
          <path d="M123 85h38m-38 11h29m-29 11h34" stroke="#3b6ea9" stroke-width="3" stroke-linecap="round"/>
          <path d="m124 126 7 6 13-13" fill="none" stroke="#2674dc" stroke-width="4" stroke-linecap="round"/>
        </g>
        <g class="nk-bilan-porte">
          <rect x="73" y="49" width="134" height="119" rx="12" fill="#142b4d" stroke="#5b87bf" stroke-width="2"/>
          <rect x="83" y="59" width="114" height="99" rx="8" fill="#183252" stroke="#325781"/>
          <circle cx="142" cy="109" r="26" fill="#102038" stroke="#81b5ff" stroke-width="3"/>
          <path d="M142 92v34m-17-17h34m-29-12 24 24m0-24-24 24" stroke="#a9cefb" stroke-width="3" stroke-linecap="round"/>
          <circle cx="142" cy="109" r="7" fill="#6ba6f6" stroke="#c1dcfd" stroke-width="2"/>
          <path d="M184 84h17m-17 49h17" stroke="#a9cefb" stroke-width="4" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
  </div>`;
  const attendre = ms => new Promise(resolve => setTimeout(resolve,ms));

  async function ouvrir(b, contexte, celebration) {
    if (!b?.valide || !contexte?.scope || dialogue?.open || !contexte.actif()) return;
    const semaine = sem(b.semaine);
    if (!semaine) return;
    const k=cle(contexte.scope,semaine);
    const d=document.createElement('dialog');
    dialogue=d;
    d.className='nk-bilan-story';
    d.setAttribute('aria-labelledby','nk-bilan-story-titre');
    d.innerHTML='<header><h2 id="nk-bilan-story-titre"></h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
      '<div class="nk-bilan-story-attente">'+sceneBilan+
      '<p data-status role="status"></p><p class="notes">Envie de partager tes progrès en Story ? Je serai ravi de les voir. Tu peux me taguer <strong>@neykra_coaching</strong>.</p></div>'+
      '<div class="nk-bilan-story-resultat" hidden><img alt="Récapitulatif de ta semaine NEYKRA">'+
      '<div class="nk-bilan-story-actions"><button class="p" type="button" data-share>Partager</button>'+
      '<a class="s" data-save>Télécharger l’image</a><button class="s" type="button" data-poste>J’ai partagé ma Story</button></div>'+
      '<p class="notes" data-feedback role="status">Tu peux choisir Instagram dans le menu de partage s’il est disponible, puis ajouter @neykra_coaching à ta Story.</p></div>'+
      '<button class="s" type="button" data-retry hidden>Réessayer</button>';
    const get=s => d.querySelector(s), statut=get('[data-status]');
    const titre= get('h2'), attente=get('.nk-bilan-story-attente');
    let url, enCours=false;
    const focusRetour=document.activeElement;
    d.addEventListener('close', () => {
      if (url) URL.revokeObjectURL(url);
      d.remove(); if (dialogue === d) dialogue=null;
      if (focusRetour?.isConnected) focusRetour.focus({preventScroll:true});
    }, {once:true});
    get('[data-fermer]').onclick=() => d.close();
    document.body.appendChild(d); d.showModal();
    const demo = contexte.demo;
    if (demo) {
      retenir(cleDemo, true);
      get('.nk-bilan-story-actions').hidden=true;
      get('[data-feedback]').textContent='Aperçu avec des données de démonstration.';
    }
    async function generer() {
      if (enCours) return;
      enCours=true;
      get('[data-retry]').hidden=true;
      titre.textContent=celebration ? 'Bravo, ton bilan est terminé !' : 'Ton récapitulatif de la semaine';
      statut.textContent='On prépare le récapitulatif de ta semaine…';
      const animer=celebration && !reduire.matches;
      const actif=() => d.open && contexte.actif();
      const phase=nom => { attente.dataset.phase=nom; };
      async function preparerImage() {
        const [stats, marque]=await Promise.all([demo || lire(k)?.stats || donnees(contexte.api,semaine,contexte.logbook),logo()]);
        if (actif() && !demo) retenir(k, { ...lire(k), stats });
        return dessin(stats,marque);
      }
      try {
        phase(animer ? 'ecriture' : 'coffre');
        const imageEnCours=preparerImage().then(png=>({png}), error=>({error}));
        if (animer) {
          await attendre(1250);
          if (!actif()) return;
          phase('validation');
          window.NK_SON?.jouerSiActif('carnet');
          navigator.vibrate?.([45,80,30,80,45]);
          await attendre(1650);
          if (!actif()) return;
          phase('coffre');
          window.NK_SON?.jouerSiActif('bilanImpact');
          await attendre(1200);
          if (!actif()) return;
        }
        const {png,error}=await imageEnCours;
        if (error) throw error;
        if (!actif()) return;
        url=URL.createObjectURL(png);
        const image=get('img');
        image.src=url;
        await image.decode();
        if (!actif()) return;
        if (animer) {
          phase('ouverture');
          window.NK_SON?.jouerSiActif('bilanOk');
          await attendre(700);
          if (!actif()) return;
          d.classList.add('nk-bilan-story-reveler');
        }
        titre.textContent='Ta semaine '+semaine+' en un coup d’œil';
        attente.hidden=true;
        get('.nk-bilan-story-resultat').hidden=false;
        if (celebration && !animer) window.NK_SON?.jouerSiActif('bilanOk');
        if (demo) return;
        const nom='NEYKRA-semaine-'+b.semaine+'.png';
        const fichier=new File([png],nom,{type:'image/png'});
        const lien=get('[data-save]');
        lien.href=url; lien.download=nom;
        const retour=get('[data-feedback]'), partage=get('[data-share]'), poste=get('[data-poste]');
        partage.hidden=!navigator.share || !navigator.canShare?.({files:[fichier]});
        partage.onclick=async () => {
          try {
            await navigator.share({files:[fichier]});
            retour.textContent='Ta Story est en ligne ? Tu peux le confirmer ici.';
          } catch (e) {
            if (e.name !== 'AbortError') retour.textContent='Tu peux télécharger l’image puis l’ajouter à ta Story Instagram.';
          }
        };
        poste.hidden=!!lire(k)?.partage;
        poste.onclick=() => {
          retenir(k, { ...lire(k), partage:true });
          poste.hidden=true;
          retour.textContent='Ton partage est confirmé. Merci !';
          window.dispatchEvent(new Event('nk-bilan-story'));
        };
      } catch (e) {
        if (!actif()) return;
        if (url) { URL.revokeObjectURL(url); url=null; }
        phase('erreur');
        statut.textContent=demo ? 'L’aperçu n’a pas pu être préparé.' : 'Ton bilan est reçu. Le récapitulatif n’a pas pu être préparé.';
        get('[data-retry]').hidden=false;
      } finally {
        enCours=false;
        if (d.open && !contexte.actif()) d.close();
      }
    }
    get('[data-retry]').onclick=generer;
    return generer();
  }

  function monterDemo(el) {
    const profil = window.NK_SUCCES?.profilScore();
    const autorise = () => window.NK_SUCCES?.profilScore()?.pseudo?.toLowerCase() === compteDemo;
    const visible = autorise() && !lire(cleDemo);
    el.hidden = !visible;
    if (!visible || el.firstElementChild) return;
    el.innerHTML = '<div class="card nk-bilan-rappel"><button class="s" type="button">Voir l’animation de fin de bilan</button></div>';
    el.querySelector('button').onclick = () => {
      if (!autorise() || lire(cleDemo) || dialogue?.open) return;
      ouvrir({semaine:1,valide:true}, {
        scope:cleDemo, actif:autorise,
        demo:{semaine:1, profil, poids:80.4, poidsAvant:80.8, joursNutrition:7, nutrition:[2350,175,273,62],
          pesees:[80.8,80.6,80.5,80.4,80.3,80.2,80].map(poids => ({poids})),
          prevues:5, tonnage:18400, tonnageAvant:17100,
          seances:[{titre:'Push',exercices:['Développé incliné','Écartés poulie']},
            {titre:'Pull',exercices:['Tirage vertical','Rowing']}, {titre:'Jambes',exercices:['Hack squat','Presse']}]}
      }, true);
      el.hidden = !!lire(cleDemo);
    };
  }

  window.NK_BILAN_STORY = { ouvrir, monterDemo, aPartager: (b,scope) => !!(b?.valide && scope && !lire(cle(scope,b.semaine))?.partage) };
})();

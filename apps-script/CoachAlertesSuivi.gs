/* Suivi opérationnel. Les notes jour par jour restent dans le classeur du client. */
function coachRecuperationEchelles_(champs) {
  const champsAutorises = [
    {cle:'energie', nom:/^(?:niveau d )?energie(?: sur \d+)?$/, titre:'Énergie'},
    {cle:'sommeil', nom:/^(?:(?:qualite|note) (?:du|de) )?sommeil(?: sur \d+)?$/, titre:'Qualité du sommeil'}
  ];
  return champsAutorises.flatMap(def => {
    const indices = champs.flatMap((c,i) => {
      if (c.l || c.s || norm_(c.g) !== 'ressenti' || !Array.isArray(c.o)) return [];
      const titre = norm_(c.t).replace(/[’']/g,' ').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
      if (!def.nom.test(titre)) return [];
      const notes=[...new Set(c.o.map(coachSemNombre_))].sort((a,b)=>a-b);
      if (notes.some((n,k)=>!Number.isInteger(n) || n!==notes[0]+k) ||
          ![0,1].includes(notes[0]) || ![5,10].includes(notes.at(-1))) return [];
      return [{i,cle:def.cle,titre:def.titre,min:notes[0],max:notes.at(-1)}];
    });
    return indices.length===1 ? indices : [];
  });
}

function coachRecuperationSignal_(jours, precedent, aujourd) {
  const jourMs=86400000;
  const valides=jours.filter(j=>j.date && j.date<=aujourd && j.valide && j.mesures.length).sort((a,b)=>a.date.localeCompare(b.date));
  const fin=valides.at(-1), debut=valides.at(-2);
  const recent=fin && Date.parse(aujourd)-Date.parse(fin.date)<7*jourMs;
  const duo=recent && debut && Date.parse(fin.date)-Date.parse(debut.date)===jourMs;
  const bas=duo ? fin.mesures.filter(m=>m.bas && debut.mesures.some(p=>p.cle===m.cle&&p.bas&&p.echelle===m.echelle)) : [];
  const meme=precedent && recent && Date.parse(fin.date)-Date.parse(precedent.date)<7*jourMs;
  if (bas.length) {
    const continu=meme && precedent.criteres.some(k=>bas.some(m=>m.cle===k)) &&
      !valides.some(j=>j.date>precedent.date && j.date<debut.date &&
        j.mesures.some(m=>precedent.criteres.includes(m.cle)&&!m.bas));
    return {id:continu?precedent.id:'', depuis:continu?precedent.depuis:debut.date, date:fin.date,
      criteres:bas.map(m=>m.cle), indicateurs:bas.map(m=>m.titre), traite:continu&&precedent.traite===true};
  }
  // Une note modifiée ou dévalidée ne peut pas conserver artificiellement le signal.
  if (!meme || !debut || !fin || fin.date<=precedent.date ||
      fin.mesures.some(m=>precedent.criteres.includes(m.cle)&&!m.bas)) return null;
  // Une journée manquante n’est ni une note basse ni un rétablissement.
  return precedent;
}

function coachRecuperationSynchro_(client, semaine) {
  if (!client?.id || client.coach === true) return;
  const w=coachSemNumero_(semaine);
  if (!w) return;
  const id=client.id,p=PropertiesService.getScriptProperties(),ref=hash_(id).slice(0,12);
  const cle='NK_COACH_RECUP_'+ref, lock=LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const maladie=JSON.parse(p.getProperty('NK_MAL20_'+hash_(id))||'null');
    if (maladie?.active) return;
    const aujourd=Utilities.formatDate(new Date(),'Europe/Paris','yyyy-MM-dd');
    const t=q_(nomFeuille_(id,'TRACKING 7J')), jours=[];
    for (const n of w>1?[w-1,w]:[w]) {
      const sem='S'+n,r=trkLigne0_(sem);
      const validations=validSuiviLire_(id,'tracking',sem);
      if (!r || !validations.some(Boolean)) continue;
      const suivi=trkChamps_(id,r,true), echelles=coachRecuperationEchelles_(suivi.champs);
      if (!echelles.length) continue;
      const dates=lire_(id,[t+'G'+(r+4)+':G'+(r+10)],false)[0];
      dates.forEach((v,j) => {
        if (!validations[j]) return;
        const date=coachSemDate_(v[0]);
        if (!date || date<=(maladie?.termineLe||'') || new Date(date).getUTCDay()!==j) return;
        const mesures=echelles.flatMap(c=>{
          const valeur=coachSemNombre_(suivi.v[j]?.[c.i]);
          return Number.isInteger(valeur)&&valeur>=c.min&&valeur<=c.max?
            [{cle:c.cle,titre:c.titre,echelle:c.min+':'+c.max,bas:valeur<=c.min+(c.max-c.min)/4}]:[];
        });
        jours.push({date,valide:true,mesures});
      });
    }
    const avant=JSON.parse(p.getProperty(cle)||'null');
    const signal=coachRecuperationSignal_(jours,avant,aujourd);
    if (!signal) { if (avant) p.deleteProperty(cle); return; }
    signal.id=signal.id||'recup-'+Utilities.getUuid();
    p.setProperty(cle,JSON.stringify({...signal,ref,nom:String(client.nom||'Client').slice(0,160),type:'recuperation'}));
  } finally { lock.releaseLock(); }
}

function coachAlertesPrivees_(client,req) {
  if (client.coach!==true) return {ok:false,err:'ACCES'};
  const liste=req.a==='coach_soutien_liste';
  if (!liste && !/^recup-[\w-]{36}$/.test(String(req.id))) return soutienAvecMaladie_(client,req);
  const p=PropertiesService.getScriptProperties(),prefix='NK_COACH_RECUP_';
  const recuperations=()=>Object.entries(p.getProperties()).flatMap(([k,v])=>{
    if (!k.startsWith(prefix)) return [];
    try {const signal=JSON.parse(v);return signal?.id?[[k,signal]]:[];} catch (_) {return [];}
  });
  if (liste) {
    const r=soutienAvecMaladie_(client,req);
    if (!r.ok) return r;
    const maintenant=Date.parse(Utilities.formatDate(new Date(),'Europe/Paris','yyyy-MM-dd'));
    // L'événement le plus récent représente l'état de l'épisode, même s'il est déjà traité.
    const latest=new Map();
    for (const e of r.alertes.filter(x=>x.type==='maladie_debut'||x.type==='maladie_fin')) {
      const ancien=latest.get(e.ref);
      if (!ancien || e.date>ancien.date || e.date===ancien.date&&e.type==='maladie_fin') latest.set(e.ref,e);
    }
    const recup=recuperations().map(([,s])=>s).filter(s=>!s.traite && maintenant-Date.parse(s.date)<7*86400000);
    return {...r,alertes:[...r.alertes.filter(x=>!String(x.type).startsWith('maladie_')),...latest.values(),...recup]};
  }
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(5000)) return {ok:false,err:'OCCUPE'};
  try {
    const ligne=recuperations().find(([,s])=>s.id===req.id);
    if (!ligne) return {ok:false,err:'CONFLIT'};
    const [k,s]=ligne;
    p.setProperty(k,JSON.stringify({...s,traite:true}));
    return {ok:true,traite:true};
  } finally { lock.releaseLock(); }
}

function coachSuiviValider_(client,req) {
  const reponse=validSuiviEcrire_(client.id,req);
  if (reponse.ok && req.type==='tracking') {
    try { coachRecuperationSynchro_(client,req.sem); }
    catch (_) { /* La validation client garde son résultat si le signal ne peut pas être actualisé. */ }
  }
  return reponse;
}

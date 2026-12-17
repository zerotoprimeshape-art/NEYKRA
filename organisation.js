(function () {
  'use strict';
  try { var __gd = document.createElement('style'); __gd.textContent = '.org-categories button::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}.org-item::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}.ach-r::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}.ach-l::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}.org-vues button:first-child::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,#0770F9,color-mix(in srgb,#0770F9 15%,transparent))}.org-vues button:last-child::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;pointer-events:none;background:linear-gradient(180deg,#f59e0b,color-mix(in srgb,#f59e0b 15%,transparent))}'; document.head.appendChild(__gd); } catch (e) {}

  const rubriques = {
    todos: {nom:'To-do list', ajout:'Nouvelle to-do list', vide:'Aucune to-do list.'},
    taches: {nom:'Tâches', ajout:'Ajouter une tâche', vide:'Aucune tâche.', champ:'Intitulé', statut:['À faire','Terminée']},
    notes: {nom:'Notes', ajout:'Ajouter une note', vide:'Aucune note.'},
    achats: {nom:'Ma liste d’achat', ajout:'Ajouter un produit', vide:'Aucun produit.', champ:'Produit', statut:['À acheter','Acheté']},
    prepa: {nom:'Préparation', ajout:'Ajouter une tâche de préparation', vide:'Aucune tâche de préparation.', champ:'Intitulé', statut:['À faire','Terminée']},
    sac: {nom:'À emporter', ajout:'Ajouter une affaire', vide:'Aucune affaire à emporter.', champ:'Affaire à emporter', statut:['À préparer','Prêt']},
    inscriptions: {nom:'Inscriptions', ajout:'Ajouter une inscription', vide:'Aucune inscription.', champ:'Épreuve ou inscription', statut:['À faire','Inscription faite']},
    depenses: {nom:'Dépenses', ajout:'Ajouter une dépense', vide:'Aucune dépense.', champ:'Dépense'},
    echeances: {nom:'Échéances', ajout:'Ajouter une échéance', vide:'Aucune échéance.', champ:'Intitulé', statut:['À faire','Réglée']},
    notes_competition: {nom:'Notes', ajout:'Ajouter une note de compétition', vide:'Aucune note de compétition.'}
  };
  const sections = {
    general:['notes','todos','achats'],
    competition:['prepa','sac','inscriptions','depenses','echeances','notes_competition'],
    deplacements:['prepa','sac','inscriptions','depenses','echeances','notes_competition']
  };
  const emojis = {todos:'✅',taches:'✅',notes:'📝',achats:'🛒',prepa:'🎯',sac:'🎒',inscriptions:'📋',depenses:'💶',echeances:'⏰',notes_competition:'🗒️'};
  const couleurs = {todos:'#4ade80',taches:'#4ade80',notes:'#facc15',achats:'#fb923c',prepa:'#38bdf8',sac:'#a78bfa',inscriptions:'#f472b6',depenses:'#2dd4bf',echeances:'#f87171',notes_competition:'#e879f9'};
  const court = {notes:'Notes',todos:'To-do list',achats:'Achats',prepa:'Préparation',sac:'À emporter',inscriptions:'Inscriptions',depenses:'Dépenses',echeances:'Échéances',notes_competition:'Notes'};
  const LAB0 = {ins:Object.assign({},rubriques.inscriptions), nc:Object.assign({},rubriques.notes_competition), cIns:court.inscriptions};
  function appliquerEspace(e) {
    if (e === 'deplacements') {
      Object.assign(rubriques.inscriptions,{nom:'Réservation',ajout:'Ajouter une réservation',vide:'Aucune réservation.',champ:'Transport ou hébergement',statut:['À faire','Réservé']});
      Object.assign(rubriques.notes_competition,{ajout:'Ajouter une note de déplacement',vide:'Aucune note de déplacement.'});
      court.inscriptions = 'Réservation';
    } else {
      Object.assign(rubriques.inscriptions, LAB0.ins); Object.assign(rubriques.notes_competition, LAB0.nc); court.inscriptions = LAB0.cIns;
    }
  }
  try { var __st = document.createElement('style'); __st.textContent = String.raw`
.org-categories{display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 14px}
.org-categories button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:60px;padding:8px 4px;border-radius:18px;border:1.5px solid color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 8%,#0b0c0d);color:#fff;font-size:13px;font-weight:700;line-height:1.15;text-align:center}
.org-categories button::before{content:none!important}
.org-categories button span{font-size:20px}
.org-categories button[aria-pressed=true]{background:color-mix(in srgb,var(--c) 26%,#0b0c0d);border-color:var(--c);box-shadow:0 0 14px color-mix(in srgb,var(--c) 40%,transparent)}
.td2{padding:14px}
.td2-h{display:flex;align-items:baseline;gap:10px}.td2-h b{font-size:32px;color:#60a5fa}.td2-h span{color:#9aa3ad;font-size:14px}
.td2-l{display:grid;gap:8px;margin-top:12px}
.td2-r{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;border:1px solid color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 16%,#0b0c0d)}
.td2-r.nv{background:transparent;border-style:dashed;border-color:#2a2f36}
.td2-c{width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;padding:0!important;align-self:center;flex:none;-webkit-appearance:none;appearance:none;border:2px solid #e5e7eb;border-radius:7px;background:transparent;display:inline-block;position:relative;margin:0}
.td2-c:checked{background:#fff}.td2-c:checked::after{content:"✓";position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;color:#0b0c0d;font-weight:900;font-size:17px}
.td2-t{flex:1;min-width:0;min-height:0!important;margin:0!important;box-shadow:none!important;border-radius:0!important;background:transparent!important;border:0!important;outline:0;resize:none;overflow:hidden;color:#fff;font:inherit;font-weight:700;font-size:16px;line-height:1.3;padding:4px 0!important}
.td2-r[data-s="3"] .td2-t{text-decoration:line-through;opacity:.75}
.td2-s{flex:none;min-height:0!important;margin:0!important;-webkit-appearance:none;appearance:none;border:0;border-radius:999px;background:var(--c);color:#0b0c0d;font:inherit;font-weight:800;font-size:13px;padding:7px 12px;min-width:96px;text-align:center}
.org-categories{gap:8px!important;margin:6px 0 10px!important}
.org-categories button{flex-direction:row!important;min-height:40px!important;height:40px;padding:0 6px!important;gap:6px!important;border-radius:14px!important;font-size:14px!important;white-space:nowrap;line-height:1}
.org-categories button span{font-size:16px!important}
.ach-st{gap:6px!important}.ach-st button{font-size:11.5px!important;padding:6px 1px!important;letter-spacing:-.2px;text-overflow:clip!important}
.td2{padding:10px!important}.td2-h b{font-size:22px!important}.td2-h span{font-size:12px!important}
.td2-l{gap:5px!important;margin-top:8px!important}
.td2-r{padding:4px 8px!important;gap:8px!important;border-radius:10px!important}
.td2-c{width:20px!important;height:20px!important;min-width:20px!important;min-height:20px!important;border-radius:6px!important;border-width:1.5px!important}
.td2-c:checked::after{font-size:13px!important}
.td2-t{font-size:var(--tdf,12.5px)!important;line-height:1.25!important;padding:2px 0!important}
.td2-s{font-size:10px!important;padding:4px 8px!important;min-width:70px!important}
.td2-h{align-items:center!important}.td2-h .td2-z{margin-left:auto;margin-right:4px;display:flex;gap:6px}.td2-z button{min-height:30px!important;min-width:36px;padding:0 8px!important;border-radius:9px;border:1px solid #2a2f36;background:#1b1e22;color:#fff;font-weight:800;font-size:12px;font-family:inherit}
.org-vues{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px!important;margin:6px 0 10px!important}
.org-vues button{width:auto!important;flex:none!important;min-width:0;min-height:40px!important;padding:4px 6px!important;border-radius:14px!important;font-size:12.5px!important;line-height:1.1;text-align:center!important;white-space:normal;display:flex;align-items:center;justify-content:center;color:#fff;border:1.5px solid color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 8%,#0b0c0d)}
.org-vues button::before{content:none!important}
.org-vues [data-espace=general]{--c:#0770F9}.org-vues [data-espace=competition]{--c:#f59e0b}.org-vues [data-espace=deplacements]{--c:#38bdf8}
.org-vues button[aria-pressed=true]{background:color-mix(in srgb,var(--c) 26%,#0b0c0d);border-color:var(--c);box-shadow:0 0 12px color-mix(in srgb,var(--c) 40%,transparent)}
.org-categories{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.org-categories button{font-size:12.5px!important;gap:4px!important;padding:0 3px!important;min-width:0;overflow:hidden}
.org-categories button b{overflow:hidden;text-overflow:ellipsis}
.org-categories button span{font-size:14px!important}
.nt2{padding:12px}.nt2 textarea{display:block;width:100%;box-sizing:border-box;min-height:50vh;background:transparent;border:0;outline:0;resize:none;color:#fff;font:inherit;font-size:16px;line-height:1.5}
`; document.head.appendChild(__st); } catch (e) {}
  const argent = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  const euros = n => argent.format(n/100);
  const dateFr = s => new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
  const DEPT = {prepa:'dep_prepa',sac:'dep_sac',inscriptions:'dep_reservations',depenses:'dep_depenses',echeances:'dep_echeances',notes_competition:'dep_notes'};
  const DEPR = Object.fromEntries(Object.entries(DEPT).map(([a,b])=>[b,a]));
  const apiOrg = async (api,espace,op,args) => {
    if (espace !== 'deplacements') return api(Object.assign({a:'organisation',espace,op},args));
    const a = Object.assign({}, args); if (a.type) a.type = DEPT[a.type] || a.type;
    const r = await api(Object.assign({a:'organisation',espace,op},a));
    if (r && Array.isArray(r.items)) r.items = r.items.map(x=>Object.assign({},x,{type:DEPR[x.type]||x.type}));
    if (r && r.item) r.item = Object.assign({}, r.item, {type:DEPR[r.item.type]||r.item.type});
    return r;
  };
  const messages = {
    CONFLIT:'Cet élément a changé sur un autre appareil. Tes modifications sont toujours dans le formulaire. Ferme-le et actualise la liste pour voir la dernière version.',
    COMPETITION_INACTIVE:'Le coach a désactivé l’espace Compétition.',
    CHAMPS:'Vérifie les champs renseignés.'
  };
  const erreur = e => messages[e && e.err] || 'Connexion indisponible. Réessaie dans un instant.';

  function centimes(s) {
    const m=/^(\d{1,6})(?:[,.](\d{1,2}))?$/.exec(String(s).trim());
    return m ? Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')) : null;
  }

  function ouvrir(v,api,esc) {
    const racine = document.createElement('section');
    racine.className='org';
    v.replaceChildren(racine);
    let espace='general', type='todos', items=[], active=false, attente=true, chargee=false, message='', revision=0, occupation=false;
    const lsj=(k,d)=>{try{const x=JSON.parse(localStorage.getItem(k));return x==null?d:x;}catch(e){return d;}};
    const lss=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
    let A=lsj('nk_achat',{c:{},q:{}}), sousAchat=lsj('nk_achat_sub','comp'), SD=lsj('nk_achat_supp',null), AC=lsj('nk_achat_acc',null), achLance=false, CAT=lsj('nk_achat_cat',{}), ouvA={r:true,l:true};
    const kid=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return 'k'+h.toString(36);};
    const filtre = () => items.filter(x=>x.type===type).sort((a,b)=>
      Number(!!a.fait)-Number(!!b.fait) || (a.date||'9999').localeCompare(b.date||'9999'));

    function dessiner() {
      if(!racine.isConnected)return;
      const r=rubriques[type], liste=filtre();
      const vues=true ?
        '<div class="org-vues"><button class="s" type="button" data-espace="general" aria-pressed="'+(espace==='general')+'">🗂️ Mon organisation</button>'+
        (active?'<button class="s" type="button" data-espace="competition" aria-pressed="'+(espace==='competition')+'">🏆 Compétition</button>':'')+'<button class="s" type="button" data-espace="deplacements" aria-pressed="'+(espace==='deplacements')+'">🧳 Mes déplacements</button></div>' : '';
      const categories=sections[espace].map(k=>'<button class="s" type="button" data-categorie="'+k+'" style="--c:'+couleurs[k]+'" aria-pressed="'+(type===k)+'"><span>'+emojis[k]+'</span><b>'+court[k]+'</b></button>').join('');
      racine.innerHTML=vues+'<p class="lib" role="status">'+esc(message || (attente?'Chargement…':''))+'</p>'+
        (chargee ? '<div class="org-categories" aria-label="Rubriques">'+categories+'</div>'+
        (type==='depenses'&&liste.length?budget(liste):'')+
        (type==='achats'?achatHtml():'')+(espace==='general'&&type==='todos'?todoPage():'')+(espace==='general'&&type==='notes'?notePage():'')+(((espace==='general'&&(type==='todos'||type==='notes'))||(type==='achats'&&sousAchat!=='autres'))?'':'<button class="p org-ajouter" type="button" data-ajout'+(attente||occupation?' disabled':'')+'>＋ '+r.ajout+'</button>'+
        (liste.length ? '<div class="org-liste">'+liste.map(type==='todos'?todoCarte:carte).join('')+'</div>' : '<p class="nk-etat-vide">'+r.vide+'</p>')) : '');
      racine.querySelectorAll('[data-espace]').forEach(b=>b.onclick=()=>{
        if(occupation||b.dataset.espace===espace)return;
        espace=b.dataset.espace;appliquerEspace(espace);type=sections[espace][0];items=[];chargee=false;charger();
      });
      racine.querySelectorAll('[data-categorie]').forEach(b=>b.onclick=()=>{
        if(occupation)return;
        type=b.dataset.categorie;message='';dessiner();
      });
      lierAchat();lierNote();tdAuto(racine);
      const ajout=racine.querySelector('[data-ajout]');
      if(ajout)ajout.onclick=()=>editeur(null);
      racine.querySelectorAll('[data-modifier]').forEach(b=>b.onclick=()=>editeur(items.find(x=>x.id===b.dataset.modifier)));
      racine.querySelectorAll('[data-cocher]').forEach(c=>c.onchange=async()=>{
        if(occupation)return;
        const x=items.find(a=>a.id===c.dataset.cocher);
        occupation=true;c.disabled=true;
        try {
          const resp=await apiOrg(api,espace,'sauver',{id:x.id,type:x.type,version:x.version,item:{...x,fait:c.checked}});
          appliquer(resp);
          message='Enregistré.';
        } catch(e) {message=erreur(e);if(e?.err==='COMPETITION_INACTIVE'){revenir();return;}}
        finally {occupation=false;dessiner();}
        const suivant=racine.querySelector('[data-cocher="'+x.id+'"]');
        if(suivant)suivant.focus({preventScroll:true});
      });
    }
const TO={}, TS={}, IDA={}, nid=()=>Math.random().toString(36).slice(2,10);
    const ST=[['À faire','#60a5fa'],['En cours','#facc15'],['En suspens','#c084fc'],['Terminé','#4ade80']];
    const parseT=x=>{try{const a=JSON.parse(x.texte||'[]');return Array.isArray(a)?a.filter(t=>t&&typeof t.i==='string'&&ST[t.s]):[];}catch(e){return [];}};
    function todoCarte(x) {
      const T=parseT(x), n=T.length, fin=T.filter(t=>t.s===3).length, pct=n?Math.round(fin*100/n):0, id=esc(x.id);
      const tri=[0,1,2,3].flatMap(s=>T.filter(t=>t.s===s));
      const rows=tri.map(t=>{const k=id+'|'+esc(t.i);
        return '<div class="td-r'+(t.s===3?' fait':'')+'" style="--c:'+ST[t.s][1]+'"><input type="checkbox" data-tdc="'+k+'" aria-label="Terminé"'+(t.s===3?' checked':'')+'>'+
          '<input class="td-t" type="text" maxlength="200" data-tdt="'+k+'" value="'+esc(t.t)+'" aria-label="Tâche">'+
          '<select class="td-s" data-tds="'+k+'" aria-label="Statut">'+ST.map((a,i)=>'<option value="'+i+'"'+(i===t.s?' selected':'')+'>'+a[0]+'</option>').join('')+'</select>'+
          '<button class="td-x" type="button" data-tdx="'+k+'" aria-label="Supprimer la tâche">✕</button></div>';}).join('');
      return '<details class="card td" data-tdd="'+id+'"'+(TO[x.id]!==false?' open':'')+' style="--c:#60a5fa"><summary><b>'+esc(x.titre)+'</b><span class="td-p">'+fin+'/'+n+'</span><button class="s" type="button" data-tdmod="'+id+'">Modifier</button></summary>'+
        '<div class="td-bar"><i style="width:'+pct+'%"></i></div>'+
        '<form class="td-add" data-tdadd="'+id+'"><input type="text" maxlength="200" placeholder="Nouvelle tâche…" enterkeyhint="done" autocomplete="off" aria-label="Nouvelle tâche"><button class="p" type="submit" aria-label="Ajouter">＋</button></form>'+
        (rows||'<p class="nk-etat-vide">Aucune tâche. Écris-en une ci-dessus.</p>')+'</details>';
    }
    function todoMaj(id,fn,refocus,norender) {
      const x=items.find(a=>a.id===id);if(!x)return;
      const T=parseT(x);fn(T);x.texte=JSON.stringify(T);
      if(!norender){dessiner();if(refocus){const i=racine.querySelector('[data-tdadd="'+id+'"] input');if(i)i.focus();}}
      const s=TS[id]||(TS[id]={});clearTimeout(s.t);s.t=setTimeout(()=>todoEnvoi(id),450);
    }
    async function todoEnvoi(id) {
      id=IDA[id]||id;const s=TS[id]||(TS[id]={});
      if(s.en){s.pend=true;return;}
      const x=items.find(a=>a.id===id);if(!x)return;
      s.en=true;
      try{
        const resp=await apiOrg(api,espace,'sauver',{id:x.id,type:'todos',version:x.version,item:{titre:x.titre,texte:x.texte}});
        if(resp.item){x.version=resp.item.version;if(resp.item.id!==x.id){IDA[x.id]=resp.item.id;TS[resp.item.id]=s;x.id=resp.item.id;id=x.id;}}
      }catch(e){
        s.en=false;s.pend=false;
        if(e&&e.err==='CONFLIT'){charger(messages.CONFLIT);return;}
        message=erreur(e);dessiner();return;
      }
      s.en=false;
      if(s.pend){s.pend=false;todoEnvoi(id);}
    }
    function lierTodo() {
      racine.querySelectorAll('[data-tdd]').forEach(d=>d.addEventListener('toggle',()=>{TO[d.dataset.tdd]=d.open;}));
      racine.querySelectorAll('[data-tdmod]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();editeur(items.find(a=>a.id===b.dataset.tdmod));});
      racine.querySelectorAll('[data-tdadd]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const v=f.querySelector('input').value.trim();if(!v)return;todoMaj(f.dataset.tdadd,T=>T.push({i:nid(),t:v.slice(0,200),s:0}),true);});
      const cle=el=>el.split('|');
      racine.querySelectorAll('[data-tdc]').forEach(c=>c.onchange=()=>{const [l,t]=cle(c.dataset.tdc);todoMaj(l,T=>{const z=T.find(a=>a.i===t);if(z)z.s=c.checked?3:0;});});
      racine.querySelectorAll('[data-tds]').forEach(c=>c.onchange=()=>{const [l,t]=cle(c.dataset.tds);todoMaj(l,T=>{const z=T.find(a=>a.i===t);if(z)z.s=Number(c.value);});});
      racine.querySelectorAll('[data-tdt]').forEach(c=>c.onchange=()=>{const [l,t]=cle(c.dataset.tdt);const v=c.value.trim();if(!v){c.value='';}todoMaj(l,T=>{const z=T.find(a=>a.i===t);if(z&&v)z.t=v.slice(0,200);},false,true);});
      racine.querySelectorAll('[data-tdx]').forEach(b=>b.onclick=()=>{
        if(!b.dataset.sur){b.dataset.sur='1';b.textContent='Supprimer ?';b.style.color='#f87171';setTimeout(()=>{if(b.isConnected){delete b.dataset.sur;b.textContent='✕';b.style.color='';}},3000);return;}
        const [l,t]=cle(b.dataset.tdx);todoMaj(l,T=>{const i=T.findIndex(a=>a.i===t);if(i>=0)T.splice(i,1);});
      });
    }
    function todoItem(){return items.find(a=>a.type==='todos');}
    function todoLignes(T){return [0,1,2,3].flatMap(q=>T.filter(t=>t.s===q));}
    function todoRow(t){const k=esc(t.i);
      return '<div class="td2-r" data-i="'+k+'" data-s="'+t.s+'" style="--c:'+ST[t.s][1]+'"><input class="td2-c" type="checkbox" aria-label="Terminé"'+(t.s===3?' checked':'')+'>'+
        '<textarea class="td2-t" rows="1" maxlength="200" enterkeyhint="done" aria-label="Tâche">'+esc(t.t)+'</textarea>'+
        '<select class="td2-s" aria-label="Statut">'+ST.map((a,i)=>'<option value="'+i+'"'+(i===t.s?' selected':'')+'>'+a[0]+'</option>').join('')+'</select></div>';}
    const todoNv='<div class="td2-r nv" style="--c:#475569"><span class="td2-c"></span><textarea class="td2-t" rows="1" maxlength="200" enterkeyhint="done" placeholder="Écrire une tâche…" aria-label="Nouvelle tâche"></textarea></div>';
    function tdF(){const x=todoItem(),m=x&&/\|(\d+(?:\.\d+)?)$/.exec(x.titre||'');const f=m?Number(m[1]):12.5;return Math.min(20,Math.max(9,f));}
    function todoEntete(T){const n=T.length,f=T.filter(t=>t.s===3).length;return '<div class="td2-h"><b>'+f+'/'+n+'</b><span>Tâches terminées</span><span class="td2-z"><button type="button" data-tz="-1" aria-label="Réduire la police">A−</button><button type="button" data-tz="1" aria-label="Agrandir la police">A+</button></span></div><div class="td-bar"><i style="width:'+(n?Math.round(f*100/n):0)+'%"></i></div>';}
    function todoPage(){const x=todoItem(),T=x?parseT(x):[];return '<div id="td2" class="card td2" style="--tdf:'+tdF()+'px"><div class="td2-e">'+todoEntete(T)+'</div><div class="td2-l">'+todoLignes(T).map(todoRow).join('')+todoNv+'</div><p class="lib">Efface le texte d’une ligne pour la supprimer.</p></div>';}
    function todoSauve(T){
      let x=todoItem();if(!x){x={id:crypto.randomUUID(),type:'todos',version:0,titre:'To-do list',texte:'[]'};items.push(x);}
      x.texte=JSON.stringify(T);const s=TS[x.id]||(TS[x.id]={});clearTimeout(s.t);s.t=setTimeout(()=>todoEnvoi(x.id),450);
    }
    function tdAuto(z){z.querySelectorAll('.td2-t').forEach(t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px';});}
    function todoRerender(){const z=racine.querySelector('#td2');if(!z)return;const x=todoItem(),T=x?parseT(x):[];z.querySelector('.td2-e').innerHTML=todoEntete(T);z.querySelector('.td2-l').innerHTML=todoLignes(T).map(todoRow).join('')+todoNv;tdAuto(z);}
    racine.addEventListener('click',e=>{
      const b=e.target.closest?e.target.closest('[data-tz]'):null;if(!b)return;
      if(!todoItem())todoSauve([]);
      const x=todoItem();let f=tdF()+Number(b.dataset.tz);f=Math.min(20,Math.max(9,f));
      x.titre='To-do list|'+f;
      const s=TS[x.id]||(TS[x.id]={});clearTimeout(s.t);s.t=setTimeout(()=>todoEnvoi(x.id),450);
      const z=racine.querySelector('#td2');if(z){z.style.setProperty('--tdf',f+'px');tdAuto(z);}
    });
    racine.addEventListener('change',e=>{
      const r=e.target.closest?e.target.closest('#td2 .td2-r'):null;if(!r)return;
      const x=todoItem(),T=x?parseT(x):[],id=r.dataset.i,cl=e.target.classList,nv=r.classList.contains('nv');
      if(nv&&!cl.contains('td2-t'))return;
      if(cl.contains('td2-c')){const z=T.find(a=>a.i===id);if(z){z.s=e.target.checked?3:0;todoSauve(T);todoRerender();}return;}
      if(cl.contains('td2-s')){const z=T.find(a=>a.i===id);if(z){z.s=Number(e.target.value);todoSauve(T);todoRerender();}return;}
      if(cl.contains('td2-t')){
        const v=e.target.value.replace(/\s+/g,' ').trim().slice(0,200);
        if(nv){
          if(!v){e.target.value='';return;}
          const t={i:nid(),t:v,s:0};T.push(t);todoSauve(T);e.target.value='';e.target.style.height='auto';
          const tmp=document.createElement('div');tmp.innerHTML=todoRow(t);const nr=tmp.firstChild,l=r.parentNode;
          const apres=[].slice.call(l.querySelectorAll('.td2-r:not(.nv)')).find(q=>+q.dataset.s>0);
          l.insertBefore(nr,apres||r);tdAuto(nr);
          const h=racine.querySelector('#td2 .td2-e');if(h)h.innerHTML=todoEntete(T);
          if(r.dataset.foc){delete r.dataset.foc;e.target.focus();}
          return;
        }
        const z=T.find(a=>a.i===id);if(!z)return;
        if(!v){T.splice(T.indexOf(z),1);todoSauve(T);todoRerender();return;}
        z.t=v;todoSauve(T);
      }
    });
    racine.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('td2-t')){e.target.style.height='auto';e.target.style.height=e.target.scrollHeight+'px';}});
    racine.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('td2-t')){
        e.preventDefault();const r=e.target.closest('.td2-r');if(r&&r.classList.contains('nv'))r.dataset.foc='1';e.target.blur();
      }
    });
    const ZW='\u200b';
    function noteItem(){return items.find(a=>a.type==='notes');}
    function notePage(){const x=noteItem();return '<div class="card nt2"><textarea id="nt2" maxlength="5000" placeholder="Écris ici librement…" aria-label="Bloc-notes">'+esc(x?String(x.texte||'').split(ZW).join(''):'')+'</textarea></div><p class="lib" id="nt2s" role="status"></p>';}
    function noteSt(m){const e=racine.querySelector('#nt2s');if(e)e.textContent=m;}
    let NTt=null,NTen=false,NTpend=false;
    function lierNote(){
      const t=racine.querySelector('#nt2');if(!t)return;
      const auto=()=>{t.style.height='auto';t.style.height=Math.max(t.scrollHeight,Math.round(window.innerHeight*0.5))+'px';};auto();
      t.oninput=()=>{
        auto();let x=noteItem();if(!x){x={id:crypto.randomUUID(),type:'notes',version:0,titre:'Bloc-notes',texte:''};items.push(x);}
        x.texte=t.value;noteSt('…');clearTimeout(NTt);NTt=setTimeout(noteEnvoi,700);
      };
      t.onblur=()=>{if(NTt){clearTimeout(NTt);noteEnvoi();}};
    }
    async function noteEnvoi(){
      NTt=null;const x=noteItem();if(!x)return;
      if(NTen){NTpend=true;return;}
      NTen=true;const val=x.texte||ZW;
      try{
        const resp=await apiOrg(api,espace,'sauver',{id:x.id,type:'notes',version:x.version,item:{titre:x.titre||'Bloc-notes',texte:val}});
        if(resp.item){x.version=resp.item.version;x.id=resp.item.id;}
        noteSt('Enregistré');
      }catch(e){
        if(e&&e.err==='CONFLIT'){NTen=false;charger(messages.CONFLIT);return;}
        noteSt(erreur(e));
      }
      NTen=false;if(NTpend){NTpend=false;noteEnvoi();}
    }
    function editeurTodo(x) {
      if(attente||occupation)return;
      const id=x?x.id:crypto.randomUUID(), d=document.createElement('dialog'), titre=x?'Modifier la to-do list':'Nouvelle to-do list';
      d.className='org org-dialogue';d.setAttribute('aria-label',titre);
      d.innerHTML='<form><header class="org-entete"><h2>'+titre+'</h2><button class="s" data-fermer type="button">Fermer</button></header>'+
        '<label>Nom de la liste<input name="titre" maxlength="120" required value="'+esc(x?x.titre:'')+'"></label><p class="lib" role="status"></p><div class="org-actions"><button class="p" type="submit">Enregistrer</button>'+(x?'<button class="s" type="button" data-supprimer>Supprimer la liste</button>':'')+'</div></form>';
      document.body.append(d);
      d.addEventListener('close',()=>d.remove(),{once:true});
      d.querySelector('[data-fermer]').onclick=()=>d.close();
      const form=d.querySelector('form'), msg=d.querySelector('[role=status]'), sup=d.querySelector('[data-supprimer]');
      async function go(op,item){
        occupation=true;d.querySelectorAll('button').forEach(b=>b.disabled=true);msg.textContent='Enregistrement…';
        try{
          const resp=await apiOrg(api,espace,op,{id,type:'todos',version:x?x.version:0,item});
          if(op==='supprimer')items=items.filter(a=>a.id!==id);
          appliquer(resp);message=op==='supprimer'?'Liste supprimée.':'Enregistré.';d.close();
        }catch(e){msg.textContent=erreur(e);}
        finally{occupation=false;d.querySelectorAll('button').forEach(b=>b.disabled=false);dessiner();}
      }
      form.onsubmit=e=>{e.preventDefault();const t=form.elements.titre.value.trim();if(!t){msg.textContent='Indique un nom.';return;}go('sauver',{titre:t,texte:x?x.texte:'[]'});};
      if(sup)sup.onclick=()=>{if(sup.dataset.ok){go('supprimer');return;}sup.dataset.ok='1';sup.textContent='Confirmer la suppression de toute la liste';};
      d.showModal();
    }
    function achatListe() {
      let r=[];
      if(sousAchat==='comp'){(SD&&SD.groupes||[]).forEach(g=>(g.items||[]).forEach(it=>{if(/SUSPENS/i.test(it.s||''))return;const m=/^(.*?)\s*\((.*)\)\s*$/.exec(it.n||'');r.push({id:'s:'+(it.n||''),nom:m?m[1]:(it.n||''),unite:m?m[2]:'',d:'',l:it.l||''});}));}
      else r=(AC||[]).map(x=>({id:'a:'+x.id,nom:x.t,unite:'',d:(x.p&&x.p[0])||'',l:(x.lk&&x.lk[0]&&x.lk[0].u)||''}));
      const out=[];
      r.forEach(x=>{x.k=kid(x.id);const o=CAT[x.k]||{};if(o.h)return;if(o.t)x.nom=o.t;if(o.l)x.l=o.l;out.push(x);});
      return out;
    }
    function qSel(k,q) {
      const v=String(q!=null&&q!==''?q:'1'), n=Number(v), std=Number.isInteger(n)&&n>=1&&n<=10;
      let o='';for(let i=1;i<=10;i++)o+='<option value="'+i+'"'+(std&&i===n?' selected':'')+'>'+i+'</option>';
      if(!std)o+='<option value="'+esc(v)+'" selected>'+esc(v)+'</option>';
      return '<select class="ach-q" data-achq="'+k+'" aria-label="Quantité à acheter">'+o+'<option value="_">Autre…</option></select>';
    }
    function lienA(x){return /^https:\/\//i.test(x.l)?'<a class="ach-a" href="'+esc(x.l)+'" target="_blank" rel="noopener noreferrer">Acheter</a>':'';}
    function ligneA(x,col) {
      const k=x.k, on=!!A.c[k], d=x.d?x.d.slice(0,110)+(x.d.length>110?'…':''):'';
      return '<div class="ach-l'+(on?' on':'')+'" style="--c:'+col+'"><label class="ach-c"><input type="checkbox" data-ach="'+k+'"'+(on?' checked':'')+'><span class="ach-n"><b>'+esc(x.nom)+'</b>'+(x.unite?'<small>'+esc(x.unite)+'</small>':'')+(d?'<small>'+esc(d)+'</small>':'')+'</span></label>'+qSel(k,A.q[k])+'</div>';
    }
    function achatZone() {
      const comp=sousAchat==='comp', col=comp?'#a3e635':'#38bdf8';
      const tabs='<div class="ach-st">'+[['comp','💊 Compléments'],['acc','🎒 Accessoires'],['autres','📝 Autres']].map(t=>'<button class="s" type="button" data-asub="'+t[0]+'" aria-pressed="'+(sousAchat===t[0])+'">'+t[1]+'</button>').join('')+'</div>';
      if(sousAchat==='autres')return tabs;
      const l=achatListe();
      let mig=false;l.forEach(x=>{if(A.c[x.id]&&A.c[x.k]===undefined){A.c[x.k]=true;mig=true;}});if(mig){lss('nk_achat',A);sauveAchat();}
      const pris=l.filter(x=>A.c[x.k]);
      const recap='<details class="card ach-r" data-det="r" style="--c:'+col+'"'+(ouvA.r?' open':'')+'><summary><b>🛒 À acheter · '+pris.length+'</b></summary>'+(pris.length?pris.map(x=>'<div class="ach-rl"><span>'+esc(x.nom)+' <em>× '+esc(A.q[x.k]!=null&&A.q[x.k]!==''?A.q[x.k]:'1')+'</em></span>'+lienA(x)+'</div>').join(''):'<p class="lib">Coche ce que tu veux acheter.</p>')+'</details>';
      const vide=!l.length?'<p class="lib">'+(comp?(SD?'Ton coach n’a pas encore renseigné de compléments.':'Chargement…'):(AC?'Aucun accessoire.':'Chargement…'))+'</p>':'';
      const liste=l.length?'<details class="ach-tout" data-det="l"'+(ouvA.l?' open':'')+'><summary>'+(comp?'💊 Tous les compléments':'🎒 Tous les accessoires')+' · '+l.length+'</summary>'+l.map(x=>ligneA(x,col)).join('')+'</details>':'';
      return tabs+recap+vide+liste;
    }
    function achatHtml() {
      if(!achLance){achLance=true;chargerAchat();}
      return '<div id="ach">'+achatZone()+'</div>';
    }
    function majAchat(){const z=racine.querySelector('#ach');if(!z||type!=='achats')return;z.innerHTML=achatZone();lierAchat();}
    function lierAchat() {
      racine.querySelectorAll('[data-asub]').forEach(b=>b.onclick=()=>{sousAchat=b.dataset.asub;lss('nk_achat_sub',sousAchat);dessiner();});
      racine.querySelectorAll('[data-det]').forEach(d=>d.addEventListener('toggle',()=>{ouvA[d.dataset.det]=d.open;}));
      racine.querySelectorAll('[data-ach]').forEach(c=>c.onchange=()=>{A.c[c.dataset.ach]=c.checked;lss('nk_achat',A);sauveAchat();if(c.checked)animAchat(sousAchat);majAchat();});
      racine.querySelectorAll('[data-achq]').forEach(sel=>sel.onchange=()=>{
        const k=sel.dataset.achq;
        if(sel.value==='_'){
          const i=document.createElement('input');i.type='text';i.inputMode='numeric';i.maxLength=3;i.placeholder='Qté';i.className='ach-q';i.setAttribute('aria-label','Quantité à acheter');
          sel.replaceWith(i);i.focus();
          i.onchange=i.onblur=()=>{if(i.dataset.ok)return;i.dataset.ok='1';const n=parseInt(i.value,10);if(n>=0&&n<=999){A.q[k]=String(n);lss('nk_achat',A);sauveAchat();}majAchat();};
          return;
        }
        A.q[k]=sel.value;lss('nk_achat',A);sauveAchat();majAchat();
      });
    }
    let achTim=null;
    function sauveAchat(){clearTimeout(achTim);achTim=setTimeout(()=>{api({a:'achat_etat',op:'sauver',etat:{c:A.c,q:A.q}}).catch(()=>{});},600);}
    async function lireAchatServeur(){
      try{
        const j=await api({a:'achat_etat',op:'lire'});
        if(!j||!j.ok||!j.etat)return;
        const sc=j.etat.c||{}, sq=j.etat.q||{};
        if(!Object.keys(sc).length&&!Object.keys(sq).length){
          if(Object.keys(A.c).some(k=>A.c[k])||Object.keys(A.q).some(k=>A.q[k]))sauveAchat();
          return;
        }
        const q={};Object.keys(sq).forEach(k=>{if(sq[k])q[k]=String(sq[k]);});
        A={c:sc,q:q};lss('nk_achat',A);
      }catch(e){}
    }
    async function chargerAchat() {
      await lireAchatServeur();
      try{const j=await api({a:'achat_cat'});if(j&&j.ok&&j.cat){CAT=j.cat;lss('nk_achat_cat',CAT);}}catch(e){}
      try{const j=await api({a:'supplementation'});if(j&&j.groupes){SD=j;lss('nk_achat_supp',j);}}catch(e){}
      try{const r=await fetch('connaissances.json');const k=await r.json();const arr=Array.isArray(k)?k:(k.items||[]);AC=arr.filter(x=>x.type==='produit'&&x.r==='Matériel');lss('nk_achat_acc',AC);}catch(e){}
      majAchat();
    }
    function animAchat(t) {
      const o=document.createElement('div');o.className='ach-an';
      o.innerHTML=t==='comp'
        ? '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 50 L50 38 L82 50 L50 62Z" fill="#5a3d16"/><rect class="ach-it" x="40" y="0" width="20" height="30" rx="5" fill="#a3e635"/><path d="M18 50 L50 62 L50 94 L18 80Z" fill="#c8964f"/><path d="M82 50 L50 62 L50 94 L82 80Z" fill="#a97a38"/><path d="M50 62 V94" stroke="#7a521b" stroke-width="3"/></svg>'
        : '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M34 44 q0-20 16-20 t16 20" fill="none" stroke="#38bdf8" stroke-width="4"/><rect class="ach-it" x="40" y="0" width="20" height="30" rx="5" fill="#fbbf24"/><rect x="14" y="46" width="72" height="42" rx="14" fill="#1f2937" stroke="#38bdf8" stroke-width="3"/><path d="M14 62 H86" stroke="#38bdf8" stroke-width="3"/></svg>';
      document.body.append(o);
      try{if(window.NK_SON){window.NK_SON.jouer('caseOn');setTimeout(()=>window.NK_SON.jouer('impact'),480);}}catch(e){}
      setTimeout(()=>o.remove(),1700);
    }
    function budget(liste) {
      const t=liste.reduce((a,x)=>[a[0]+x.montant,a[1]+x.paye],[0,0]);
      return '<dl class="card org-budget"><div><dt>💰 Total</dt><dd>'+euros(t[0])+'</dd></div>'+
        '<div><dt>✅ Payé</dt><dd>'+euros(t[1])+'</dd></div><div><dt>⏳ À payer</dt><dd>'+euros(t[0]-t[1])+'</dd></div></dl>';
    }
    function carte(x) {
      const r=rubriques[x.type], faits=x.fait?1:0;
      const ligne=x.quantite ? '<p class="lib">'+esc(x.quantite)+'</p>' : '';
      const montant=x.type==='depenses' ? '<p class="lib">'+euros(x.montant)+' au total · '+euros(x.montant-x.paye)+' à payer</p>' : '';
      const note=x.texte ? '<p class="org-note">'+esc(x.texte)+'</p>' : '';
      const date=x.date ? '<p class="lib">📅 <time datetime="'+esc(x.date)+'">'+esc(dateFr(x.date))+'</time></p>' : '';
      return '<article class="card org-item" style="--c:'+couleurs[x.type]+'"><div class="org-item-tete"><h3>'+esc(x.titre)+'</h3>'+
        '<button class="s" type="button" data-modifier="'+esc(x.id)+'" aria-label="'+esc('Modifier '+x.titre)+'"'+(occupation?' disabled':'')+'>Modifier</button></div>'+
        ligne+montant+note+date+(r.statut ?
        '<label class="org-case"><input type="checkbox" data-cocher="'+esc(x.id)+'"'+(faits?' checked':'')+(occupation?' disabled':'')+'><span>'+r.statut[faits]+'</span></label>' : '')+'</article>';
    }
    function appliquer(resp) {
      if (resp.item) items=items.filter(x=>x.id!==resp.item.id).concat(resp.item);
      active=resp.active;
    }
    function revenir() {
      active=false;espace='general';appliquerEspace('general');type='todos';items=[];chargee=false;
      charger(messages.COMPETITION_INACTIVE);
    }
    async function charger(retour) {
      const moi=++revision;
      if(!chargee){try{const c=JSON.parse(localStorage.getItem('nk_org_'+espace)||'null');if(c&&Array.isArray(c.items)){items=c.items;active=!!c.active;chargee=true;}}catch(e){}}
      attente=true;message='';dessiner();
      try {
        const res=await apiOrg(api,espace,'lire');
        if(moi!==revision)return;
        items=res.items;active=res.active;chargee=true;
        try{localStorage.setItem('nk_org_'+espace,JSON.stringify({items:res.items,active:res.active}));}catch(e){}
        message=typeof retour==='string'?retour:'';
      } catch(e) {
        if(moi!==revision)return;
        if(e?.err==='COMPETITION_INACTIVE'){revenir();return;}
        message=erreur(e);
      } finally {if(moi===revision){attente=false;dessiner();}}
    }

    function editeur(x) {
      if(type==='todos')return editeurTodo(x);
      if(attente||occupation)return;
      const r=rubriques[type], prive=espace, categorie=type, id=x?x.id:crypto.randomUUID();
      const d=document.createElement('dialog');
      const titre = x?'Modifier':r.ajout;
      d.className='org org-dialogue';
      d.setAttribute('aria-label',titre);
      const texte=!r.champ;
      const saisie=(nom,label,options)=>'<label>'+label+'<input name="'+nom+'" '+options+' value="'+esc(x?.[nom]??'')+'"></label>';
      d.innerHTML='<form><header class="org-entete"><h2>'+titre+'</h2><button class="s" data-fermer type="button">Fermer</button></header>'+
        saisie('titre',r.champ||'Titre','maxlength="120" required')+
        (texte ? '<label>Contenu<textarea name="texte" maxlength="5000" rows="6" required>'+esc(x?.texte||'')+'</textarea></label>' :
          (categorie==='achats'?saisie('quantite','Quantité','maxlength="100" placeholder="Ex. Sac de 2,5 kg" required'):'')+
          saisie('date',categorie==='echeances'?'Date de l’échéance':'Date','type="date"'+(categorie==='echeances'?' required':''))+
          (categorie==='depenses' ?
            '<label>Montant total (€)<input name="montant" inputmode="decimal" value="'+(x?(x.montant/100).toFixed(2).replace('.',','):'')+'" required></label>'+
            '<label>Montant déjà payé (€)<input name="paye" inputmode="decimal" value="'+(x?(x.paye/100).toFixed(2).replace('.',','):'0')+'" required></label>' :
            '<label class="org-case"><input name="fait" type="checkbox"'+(x?.fait?' checked':'')+'> '+r.statut[1]+'</label>'))+
        '<p class="lib" role="status"></p><div class="org-actions"><button class="p" type="submit">Enregistrer</button>'+
        (x?'<button class="s" type="button" data-supprimer>Supprimer</button>':'')+'</div></form>';
      document.body.append(d);
      d.addEventListener('close',()=>d.remove(),{once:true});
      d.addEventListener('cancel',e=>{if(occupation)e.preventDefault();});
      d.querySelector('[data-fermer]').onclick=()=>d.close();
      const form=d.querySelector('form'), msg=d.querySelector('[role=status]'), supprimer=d.querySelector('[data-supprimer]');
      const bloquer=b=>{occupation=b;d.querySelectorAll('button').forEach(x=>x.disabled=b);};
      async function enregistrer(op,item) {
        bloquer(true);msg.textContent='Enregistrement…';
        try{
          const resp=await apiOrg(api,prive,op,{id, type:categorie, version:x?.version||0, item});
          if(op==='supprimer')items=items.filter(a=>a.id!==id);
          appliquer(resp);message=op==='supprimer'?'Élément supprimé.':'Enregistré.';
          d.close();dessiner();
        }catch(e){
          if(e?.err==='COMPETITION_INACTIVE'){d.close();revenir();}
          else msg.textContent=erreur(e);
        }finally{
          bloquer(false);
          if(!d.open)dessiner();
        }
      }
      form.onsubmit=e=>{
        e.preventDefault();
        const a=form.elements, item={titre:a.titre.value.trim()};
        if(!item.titre){msg.textContent='Indique un titre.';return;}
        if(texte)item.texte=a.texte.value;
        else {
          item.date=a.date.value;
          if(categorie==='depenses'){
            item.montant=centimes(a.montant.value);item.paye=centimes(a.paye.value);
            if(!item.montant||item.paye==null||item.paye>item.montant){msg.textContent='Saisis un montant positif et un payé compris entre zéro et le total.';return;}
          }else{
            item.fait=a.fait.checked;
            if(categorie==='achats')item.quantite=a.quantite.value;
          }
        }
        enregistrer('sauver',item);
      };
      if(supprimer)supprimer.onclick=()=>{
        if(supprimer.dataset.confirme){enregistrer('supprimer');return;}
        supprimer.dataset.confirme='1';supprimer.textContent='Confirmer la suppression';
      };
      d.showModal();
    }
    charger();
  }

  function lierCoach(zone,ref,api,options) {
    zone.innerHTML=(options?.sansTitre?'':'<h3>Espace Compétition</h3>')+'<label class="org-case"><input type="checkbox" disabled> Activer pour ce client</label><p class="lib" role="status">Chargement…</p><button class="s" type="button" hidden>Réessayer</button>';
    const c=zone.querySelector('input'), msg=zone.querySelector('[role=status]'), b=zone.querySelector('button');
    async function lire(){
      c.disabled=true;b.hidden=true;msg.textContent='Chargement…';
      try{
        const r=await api({a:'coach_organisation',op:'lire',ref});
        c.checked=r.active;c.disabled=false;
        msg.textContent=r.active?'Visible dans Organisation côté client.':'Désactivé pour ce client.';
      }catch(e){msg.textContent=erreur(e);b.hidden=false;}
    }
    c.onchange=async()=>{
      const demande=c.checked;c.disabled=true;msg.textContent='Enregistrement…';
      try{
        const r=await api({a:'coach_organisation',op:'activer',ref,actif:demande});
        c.checked=r.active;c.disabled=false;
        msg.textContent=r.active?'Espace Compétition activé.':'Espace Compétition désactivé. Les entrées sont conservées.';
      }catch(e){c.checked=!demande;msg.textContent=erreur(e);b.hidden=false;}
    };
    b.onclick=lire;
    lire();
  }

  function lierCoachAchats(zone,ref,api,esc) {
    const kid=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return 'k'+h.toString(36);};
    const e=esc||(s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
    let portee='tous', cat={}, supp=[], acc=[], charge=false;
    zone.innerHTML='<summary>Achats · Liens, intitulés et affichage client</summary><div class="ac-corps"><p class="lib">Chargement…</p></div>';
    const corps=zone.querySelector('.ac-corps');
    async function lire() {
      corps.innerHTML='<p class="lib">Chargement…</p>';
      try {
        const j=await api({a:'coach_achat_cat',op:'lire',ref,portee:portee==='client'?'client':'tous'});
        cat=j.cat||{};supp=j.supp||[];
        if(!acc.length){const r=await fetch('connaissances.json');const k=await r.json();const arr=Array.isArray(k)?k:(k.items||[]);acc=arr.filter(x=>x.type==='produit'&&x.r==='Matériel');}
        dessiner();
      } catch(err) {
        corps.innerHTML='<p class="lib">Connexion indisponible.</p><button class="s" type="button" data-r>Réessayer</button>';
        corps.querySelector('[data-r]').onclick=lire;
      }
    }
    function ligne(id,nom,lienDef) {
      const k=kid(id), o=cat[k]||{};
      return '<div class="ac-l"><b>'+e(nom)+'</b><label>Intitulé affiché<input type="text" data-ct="'+k+'" maxlength="120" value="'+e(o.t||'')+'" placeholder="'+e(nom)+'"></label>'+
        '<label>Lien d’achat (https)<input type="url" inputmode="url" data-cl="'+k+'" maxlength="500" value="'+e(o.l||'')+'" placeholder="'+e(lienDef||'Aucun lien par défaut')+'"></label>'+
        '<label class="org-case"><input type="checkbox" data-ch="'+k+'"'+(o.h?'':' checked')+'> Afficher côté client</label></div>';
    }
    function dessiner() {
      const sup=supp.map(n=>ligne('s:'+n,n,'')).join(''), ac=acc.map(x=>ligne('a:'+x.id,x.t,(x.lk&&x.lk[0]&&x.lk[0].u)||'')).join('');
      corps.innerHTML='<label>Modifier pour<select data-portee><option value="tous"'+(portee==='tous'?' selected':'')+'>Tous les clients</option><option value="client"'+(portee==='client'?' selected':'')+'>Ce client seulement</option></select></label>'+
        '<p class="lib">« Ce client seulement » remplace « Tous les clients » pour ce client. Un produit décoché n’apparaît pas dans la liste d’achat du client.</p>'+
        '<details class="ac-g" open><summary><b>💊 Compléments ('+supp.length+')</b></summary>'+(sup||'<p class="lib">Aucun complément dans le classeur de ce client.</p>')+'</details>'+
        '<details class="ac-g"><summary><b>🎒 Accessoires ('+acc.length+')</b></summary>'+ac+'</details>'+
        '<p class="lib" role="status"></p><button class="p" type="button" data-sv>Enregistrer</button>';
      corps.querySelector('[data-portee]').onchange=function(){portee=this.value;lire();};
      corps.querySelector('[data-sv]').onclick=sauver;
    }
    async function sauver() {
      const msg=corps.querySelector('[role=status]'), out=Object.assign({},cat);
      const ks=new Set();corps.querySelectorAll('[data-ct],[data-cl],[data-ch]').forEach(i=>ks.add(i.dataset.ct||i.dataset.cl||i.dataset.ch));
      for(const k of ks){
        const t=corps.querySelector('[data-ct="'+k+'"]').value.trim(), l=corps.querySelector('[data-cl="'+k+'"]').value.trim(), vis=corps.querySelector('[data-ch="'+k+'"]').checked;
        if(l&&!/^https:\/\//i.test(l)){msg.textContent='Le lien doit commencer par https://';return;}
        const o={};if(t)o.t=t;if(l)o.l=l;if(!vis)o.h=true;
        if(Object.keys(o).length)out[k]=o;else delete out[k];
      }
      msg.textContent='Enregistrement…';
      try{const j=await api({a:'coach_achat_cat',op:'sauver',ref,portee:portee==='client'?'client':'tous',cat:out});cat=j.cat||{};msg.textContent='Enregistré. Le client verra les changements à son prochain chargement.';}
      catch(err){msg.textContent='Échec de l’enregistrement.';}
    }
    zone.addEventListener('toggle',()=>{if(zone.open&&!charge){charge=true;lire();}});
  }

  const style=document.createElement('style');
  style.textContent='.org h1,.org h2,.org h3{margin:0}.org h2{margin:14px 0 8px}.org h3{font-size:17px;overflow-wrap:anywhere}.org-entete,.org-item-tete{display:flex;align-items:center;justify-content:space-between;gap:12px}'+
    '.org button,.org-coach button{min-height:44px}.org button[aria-pressed=true]{color:var(--acc2);border-color:var(--acc);background:var(--slate)}.org-vues,.org-categories,.org-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.org-vues button{flex:1}.org-ajouter{width:100%;margin-bottom:10px}'+
    '.org-item p{margin:8px 0}.org-item h3{flex:1;min-width:0}.org-note{white-space:pre-wrap;overflow-wrap:anywhere}.org-case{display:flex!important;align-items:center;gap:10px;min-height:44px}.org-case input{width:20px!important;height:20px;min-height:0!important;accent-color:var(--acc);flex:none}.org-budget{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.org-budget dt{color:var(--mut);font-size:13px}.org-budget dd{margin:4px 0 0;font-weight:800;overflow-wrap:anywhere}'+
    '.org-dialogue{box-sizing:border-box;width:min(100%,520px);max-width:100%;margin:auto auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:90dvh;overflow:auto;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0}.org-dialogue::backdrop{background:#000a}.org-dialogue label{display:block;margin:10px 0}.org-dialogue input:not([type=checkbox]),.org-dialogue textarea{box-sizing:border-box;width:100%;min-height:44px;margin-top:4px;padding:8px 10px;font-size:16px;color-scheme:dark}'+
    '.org-vues,.org-categories{flex-direction:column;flex-wrap:nowrap}.org-vues button,.org-categories button{width:100%;flex:none;text-align:left;font-weight:700}.org-budget{grid-template-columns:1fr}.org-budget>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px}'+
    '.org-categories button{border-left:0;position:relative;}.org-categories button[aria-pressed=true]{background:var(--slate);background:color-mix(in srgb,var(--c) 20%,var(--slate));border-color:var(--c);color:var(--txt)}.org-item{border-left:0;position:relative;}'+
    '.org{box-sizing:border-box;max-width:100%;overflow-x:hidden;padding-left:12px;padding-right:12px}.ach-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0;max-width:100%}.ach-st button{min-width:0;min-height:44px;font-weight:700;padding:6px 2px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ach-st button[aria-pressed=true]{box-shadow:0 0 0 2px #0770F9}.ach-r{border-left:0;position:relative;margin:8px 0;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 16%,var(--card)),var(--card) 65%)}.ach-r ul{margin:8px 0 0;padding-left:20px}.ach-r em{color:var(--c);font-style:normal;font-weight:800}'+
    '.ach-l{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-left:0;position:relative;border-radius:12px;padding:10px 12px;margin:8px 0;background:var(--card)}.ach-l.on{background:linear-gradient(135deg,color-mix(in srgb,var(--c) 18%,var(--card)),var(--card) 70%);border-color:var(--c)}.ach-c{display:flex;align-items:center;gap:12px;flex:1;min-width:0;margin:0}.ach-c input{width:26px!important;height:26px;min-height:0!important;flex:none;accent-color:var(--c)}.ach-n{display:flex;flex-direction:column;min-width:0}.ach-n b{font-size:16px;overflow-wrap:anywhere}.ach-n small{color:var(--mut);font-size:12px;line-height:1.3;margin-top:2px}'+
    '.ach-q{width:64px!important;min-height:44px;text-align:center;font-size:16px;font-weight:800;box-sizing:border-box;padding:4px!important;background:transparent;border:1px solid var(--line);border-radius:10px;color:var(--txt)}.ach-a{font-weight:800;color:var(--c);white-space:nowrap}'+
    '.ach-r summary{list-style:none;min-height:44px;display:flex;align-items:center;cursor:pointer}.ach-r summary::-webkit-details-marker{display:none}.ach-r summary::after{content:"⌄";margin-left:auto;color:var(--c);font-size:20px}.ach-r[open] summary::after{transform:rotate(180deg)}.ach-rl{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}.ach-rl span{min-width:0;overflow-wrap:anywhere}.ach-tout>summary{list-style:none;min-height:44px;display:flex;align-items:center;font-weight:800;cursor:pointer;margin-top:6px}.ach-tout>summary::-webkit-details-marker{display:none}.ach-tout>summary::after{content:"⌄";margin-left:auto;font-size:20px}.ach-tout[open]>summary::after{transform:rotate(180deg)}'+
    '.td{border-left:0;position:relative;margin:10px 0;padding:12px 14px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 14%,var(--card)),var(--card) 65%)}.td::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:12px 0 0 12px;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}.td>summary{list-style:none;display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}.td>summary::-webkit-details-marker{display:none}.td>summary b{flex:1;font-size:18px;overflow-wrap:anywhere}.td-p{color:var(--mut);font-weight:800}.td-bar{height:6px;border-radius:3px;background:var(--line);margin:8px 0 12px;overflow:hidden}.td-bar i{display:block;height:100%;background:linear-gradient(90deg,#0770F9,#4ade80);border-radius:3px}.td-add{display:flex;gap:8px;margin:0 0 10px}.td-add input{flex:1;min-width:0;min-height:46px;font-size:16px;box-sizing:border-box;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:transparent;color:var(--txt)}.td-add button{min-width:52px;font-size:22px}'+
    '.td-r{display:flex;align-items:center;gap:8px;position:relative;margin:6px 0;padding:6px 6px 6px 16px;border:1px solid color-mix(in srgb,var(--c) 40%,transparent);border-radius:12px;background:color-mix(in srgb,var(--c) 12%,var(--card))}.td-r::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;border-radius:12px 0 0 12px;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 15%,transparent))}.td-r>input[type=checkbox]{width:26px!important;height:26px;min-height:0!important;flex:none;accent-color:var(--c)}.td-t{flex:1;min-width:0;min-height:44px;font-size:16px;font-weight:600;background:transparent;border:0;color:var(--txt);padding:0 4px;box-sizing:border-box}.td-r.fait .td-t{text-decoration:line-through;color:var(--mut)}.td-s{min-height:36px!important;border-radius:999px;border:0;padding:4px 10px;font-weight:800;font-size:13px;background:var(--c);color:#0b0c0d;max-width:112px}.td-x{min-height:36px!important;min-width:44px;border:0;background:transparent;color:var(--mut);font-size:14px;padding:0}'+
    '.ac-corps label{display:block;margin:8px 0;font-size:13px;color:var(--mut)}.ac-corps input:not([type=checkbox]),.ac-corps select{width:100%;box-sizing:border-box;min-height:40px;font-size:15px;margin-top:2px;padding:6px 8px;background:transparent;border:1px solid var(--line);border-radius:8px;color:var(--txt)}.ac-l{border-top:1px solid var(--line);padding:10px 0}.ac-g>summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.ac-corps .org-case{display:flex}'+
    '.ach-an{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 130px);width:130px;margin-left:-65px;z-index:99980;pointer-events:none;animation:achIn 1.6s ease both}@keyframes achIn{0%{opacity:0;transform:translateY(20px) scale(.8)}15%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}.ach-it{animation:achD .7s .25s cubic-bezier(.5,0,.8,.6) both}@keyframes achD{from{transform:translateY(-8px)}to{transform:translateY(54px)}}'+
    '.org-categories button{background:linear-gradient(90deg,color-mix(in srgb,var(--c) 22%,var(--slate)),var(--slate) 70%);border-color:color-mix(in srgb,var(--c) 45%,transparent);font-size:16px}.org-categories button[aria-pressed=true]{box-shadow:0 0 0 2px var(--c),0 0 18px color-mix(in srgb,var(--c) 45%,transparent)}'+
    '.org-vues button:first-child{border-left:0;position:relative;}.org-vues button:last-child{border-left:0;position:relative;}.org-vues button[aria-pressed=true]{box-shadow:0 0 0 2px var(--acc)}'+
    '.org h2{padding-bottom:6px;border-bottom:2px solid currentColor}.org-item{background:linear-gradient(135deg,color-mix(in srgb,var(--c) 16%,var(--card)),var(--card) 65%);box-shadow:0 0 14px color-mix(in srgb,var(--c) 18%,transparent)}.org-item h3{color:color-mix(in srgb,var(--c) 40%,#fff)}.org-case input{accent-color:var(--c)}.org-ajouter{background:var(--c,#0770F9);color:#0b0c0d;border-color:transparent;font-weight:800}';
  document.head.append(style);
  window.NK_ORGANISATION={ouvrir,lierCoach,lierCoachAchats};
})();


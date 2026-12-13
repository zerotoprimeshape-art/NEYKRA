(function () {
  'use strict';

  const rubriques = {
    taches: {nom:'Tâches', ajout:'Ajouter une tâche', vide:'Aucune tâche.', champ:'Intitulé', statut:['À faire','Terminée']},
    notes: {nom:'Notes', ajout:'Ajouter une note', vide:'Aucune note.'},
    achats: {nom:'Réapprovisionnement', ajout:'Ajouter un produit', vide:'Aucun produit.', champ:'Produit', statut:['À acheter','Acheté']},
    prepa: {nom:'Préparation', ajout:'Ajouter une tâche de préparation', vide:'Aucune tâche de préparation.', champ:'Intitulé', statut:['À faire','Terminée']},
    sac: {nom:'À emporter', ajout:'Ajouter une affaire', vide:'Aucune affaire à emporter.', champ:'Affaire à emporter', statut:['À préparer','Prêt']},
    inscriptions: {nom:'Inscriptions', ajout:'Ajouter une inscription', vide:'Aucune inscription.', champ:'Épreuve ou inscription', statut:['À faire','Inscription faite']},
    depenses: {nom:'Dépenses', ajout:'Ajouter une dépense', vide:'Aucune dépense.', champ:'Dépense'},
    echeances: {nom:'Échéances', ajout:'Ajouter une échéance', vide:'Aucune échéance.', champ:'Intitulé', statut:['À faire','Réglée']},
    notes_competition: {nom:'Notes', ajout:'Ajouter une note de compétition', vide:'Aucune note de compétition.'}
  };
  const sections = {
    general:['taches','notes','achats'],
    competition:['prepa','sac','inscriptions','depenses','echeances','notes_competition']
  };
  const argent = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  const euros = n => argent.format(n/100);
  const calendrier = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit'});
  const parDate = (a,b) => (a.date||'9999').localeCompare(b.date||'9999');
  const parEtat = (a,b) => Number(!!a.fait)-Number(!!b.fait) || parDate(a,b);
  const dateFr = s => new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
  const apiOrg = (api,espace,op,args) => api(Object.assign({a:'organisation',espace,op},args));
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
    let espace='general', type='taches', items=[], active=false, attente=true, chargee=false, message='', revision=0, occupation=false;
    const filtre = () => items.filter(x=>x.type===type).sort(parEtat);

    function raccourci(x) {
      return '<li><button class="s org-raccourci" type="button" data-modifier="'+esc(x.id)+'"'+
        (attente||occupation?' disabled':'')+'><strong>'+esc(x.titre)+'</strong>'+
        (x.date?'<time datetime="'+esc(x.date)+'">'+esc(dateFr(x.date))+'</time>':'')+'</button></li>';
    }

    function groupe(titre, liste, vide) {
      return '<section><h3>'+titre+'</h3>'+(liste.length?'<ul>'+liste.map(raccourci).join('')+'</ul>':
        '<p class="lib">'+vide+'</p>')+'</section>';
    }

    function apercu() {
      const aujourd = calendrier.format(new Date());
      const aFaire = items.filter(x=>!x.fait).sort(parDate);
      if (espace==='general') {
        const taches = aFaire.filter(x=>x.type==='taches');
        return '<div class="card org-apercu">'+
          groupe('Aujourd’hui',taches.filter(x=>x.date===aujourd),'Aucune tâche prévue aujourd’hui.')+
          groupe('En retard',taches.filter(x=>x.date&&x.date<aujourd),'Aucune tâche en retard.')+
          groupe('Achats à effectuer',aFaire.filter(x=>x.type==='achats'),'Aucun achat à effectuer.')+'</div>';
      }
      const echeance = aFaire.find(x=>x.type==='echeances'&&x.date>=aujourd);
      const taches = aFaire.filter(x=>['prepa','sac','inscriptions'].includes(x.type)||
        (x.type==='echeances'&&x.date<aujourd));
      const dues = taches.filter(x=>x.date&&x.date<=aujourd);
      const reste = solde(items.filter(x=>x.type==='depenses'));
      return '<div class="card org-apercu">'+
        groupe('Prochaine échéance',echeance?[echeance]:[],'Aucune échéance à venir.')+
        groupe('Tâches prioritaires',dues.length?dues:taches.slice(0,3),'Aucune tâche en attente.')+
        '<section><h3>Total restant à payer</h3><p class="org-solde">'+euros(reste.total-reste.paye)+'</p></section></div>';
    }

    function dessiner() {
      if(!racine.isConnected)return;
      const r=rubriques[type], liste=filtre();
      const vues=active ?
        '<div class="org-vues"><button class="s" type="button" data-espace="general" aria-pressed="'+(espace==='general')+'">Mon organisation</button>'+
        '<button class="s" type="button" data-espace="competition" aria-pressed="'+(espace==='competition')+'">Compétition</button></div>' : '';
      const categories=sections[espace].map(k=>'<button class="s" type="button" data-categorie="'+k+'" aria-pressed="'+(type===k)+'">'+rubriques[k].nom+'</button>').join('');
      racine.innerHTML='<header class="org-entete"><h1>'+ (espace==='competition'?'Compétition':'Organisation')+'</h1>'+
        '<button class="s" type="button" data-actualiser'+(attente||occupation?' disabled':'')+'>Actualiser</button></header>'+
        vues+'<p class="lib" role="status">'+esc(message || (attente?'Chargement…':''))+'</p>'+
        (chargee ? apercu()+'<div class="org-categories" aria-label="Rubriques">'+categories+'</div><h2>'+r.nom+'</h2>'+
        (type==='depenses'&&liste.length?budget(liste):'')+
        '<button class="p org-ajouter" type="button" data-ajout'+(attente||occupation?' disabled':'')+'>＋ '+r.ajout+'</button>'+
        (liste.length ? '<div class="org-liste">'+liste.map(carte).join('')+'</div>' : '<p class="lib">'+r.vide+'</p>') : '');
      racine.querySelector('[data-actualiser]').onclick=charger;
      racine.querySelectorAll('[data-espace]').forEach(b=>b.onclick=()=>{
        if(occupation||b.dataset.espace===espace)return;
        espace=b.dataset.espace;type=sections[espace][0];items=[];chargee=false;charger();
      });
      racine.querySelectorAll('[data-categorie]').forEach(b=>b.onclick=()=>{
        if(occupation)return;
        type=b.dataset.categorie;message='';dessiner();
      });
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
    function solde(liste) {
      return liste.reduce((a,x)=>({total:a.total+x.montant,paye:a.paye+x.paye}),{total:0,paye:0});
    }
    function budget(liste) {
      const t=solde(liste);
      return '<dl class="card org-budget"><div><dt>Total</dt><dd>'+euros(t.total)+'</dd></div>'+
        '<div><dt>Payé</dt><dd>'+euros(t.paye)+'</dd></div><div><dt>À payer</dt><dd>'+euros(t.total-t.paye)+'</dd></div></dl>';
    }
    function carte(x) {
      const r=rubriques[x.type], faits=x.fait?1:0;
      const ligne=x.quantite ? '<p class="lib">'+esc(x.quantite)+'</p>' : '';
      const montant=x.type==='depenses' ? '<p class="lib">'+euros(x.montant)+' au total · '+euros(x.montant-x.paye)+' à payer</p>' : '';
      const note=x.texte ? '<p class="org-note">'+esc(x.texte)+'</p>' : '';
      const date=x.date ? '<p class="lib">📅 <time datetime="'+esc(x.date)+'">'+esc(dateFr(x.date))+'</time></p>' : '';
      return '<article class="card org-item"><div class="org-item-tete"><h3>'+esc(x.titre)+'</h3>'+
        '<button class="s" type="button" data-modifier="'+esc(x.id)+'" aria-label="'+esc('Modifier '+x.titre)+'"'+(occupation?' disabled':'')+'>Modifier</button></div>'+
        ligne+montant+note+date+(r.statut ?
        '<label class="org-case"><input type="checkbox" data-cocher="'+esc(x.id)+'"'+(faits?' checked':'')+(occupation?' disabled':'')+'><span>'+r.statut[faits]+'</span></label>' : '')+'</article>';
    }
    function appliquer(resp) {
      if (resp.item) items=items.filter(x=>x.id!==resp.item.id).concat(resp.item);
      active=resp.active;
    }
    function revenir() {
      active=false;espace='general';type='taches';items=[];chargee=false;
      charger(messages.COMPETITION_INACTIVE);
    }
    async function charger(retour) {
      const moi=++revision;
      attente=true;message='';dessiner();
      try {
        const res=await apiOrg(api,espace,'lire');
        if(moi!==revision)return;
        items=res.items;active=res.active;chargee=true;
        message=typeof retour==='string'?retour:'';
      } catch(e) {
        if(moi!==revision)return;
        if(e?.err==='COMPETITION_INACTIVE'){revenir();return;}
        message=erreur(e);
      } finally {if(moi===revision){attente=false;dessiner();}}
    }

    function editeur(x) {
      if(attente||occupation)return;
      const categorie=x?x.type:type, r=rubriques[categorie], prive=espace, id=x?x.id:crypto.randomUUID();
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
          saisie('date',categorie==='echeances'?'Date de l’échéance':'Date (facultative)','type="date"'+(categorie==='echeances'?' required':''))+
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

  function lierCoach(zone,ref,api) {
    zone.innerHTML='<h3>Espace Compétition</h3><label class="org-case"><input type="checkbox" disabled> Activer pour ce client</label><p class="lib" role="status">Chargement…</p><button class="s" type="button" hidden>Réessayer</button>';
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

  const style=document.createElement('style');
  style.textContent='.org h1,.org h2,.org h3{margin:0}.org h2{margin:14px 0 8px}.org h3{font-size:17px;overflow-wrap:anywhere}.org-entete,.org-item-tete{display:flex;align-items:center;justify-content:space-between;gap:12px}'+
    '.org button,.org-coach button{min-height:44px}.org button[aria-pressed=true]{color:var(--acc2);border-color:var(--acc);background:var(--slate)}.org-vues,.org-categories,.org-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.org-vues button{flex:1}.org-ajouter{width:100%;margin-bottom:10px}'+
    '.org-apercu{display:grid;gap:12px}.org-apercu section+section{padding-top:10px;border-top:1px solid var(--line)}.org-apercu ul{list-style:none;padding:0;margin:6px 0 0}.org-apercu li+li{margin-top:5px}.org-apercu p{margin:5px 0 0}.org-raccourci{width:100%;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;text-align:left;gap:4px 12px}.org-raccourci time{color:var(--mut);font-size:13px}.org-solde{font-size:22px;font-weight:800}'+
    '.org-item p{margin:8px 0}.org-item h3{flex:1;min-width:0}.org-note{white-space:pre-wrap;overflow-wrap:anywhere}.org-case{display:flex!important;align-items:center;gap:10px;min-height:44px}.org-case input{width:20px!important;height:20px;min-height:0!important;accent-color:var(--acc);flex:none}.org-budget{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.org-budget dt{color:var(--mut);font-size:13px}.org-budget dd{margin:4px 0 0;font-weight:800;overflow-wrap:anywhere}'+
    '.org-dialogue{box-sizing:border-box;width:min(100%,520px);max-width:100%;margin:auto auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:90dvh;overflow:auto;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0}.org-dialogue::backdrop{background:#000a}.org-dialogue label{display:block;margin:10px 0}.org-dialogue input:not([type=checkbox]),.org-dialogue textarea{box-sizing:border-box;width:100%;min-height:44px;margin-top:4px;padding:8px 10px;font-size:16px;color-scheme:dark}';
  document.head.append(style);
  window.NK_ORGANISATION={ouvrir,lierCoach};
})();

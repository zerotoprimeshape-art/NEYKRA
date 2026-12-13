(function () {
  'use strict';

  const euros = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  const court = new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeZone:'Europe/Paris'});
  const jalons = [8,16,24];
  const normaliser = valeur => String(valeur||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
  const dateCourte = date => Number.isFinite(Date.parse(date)) ? court.format(new Date(date)) : '';

  function panneau(api) {
    let collecte = null;

    async function lire(client) {
      let rep;
      try { rep = await api({a:'coach_productivite',op:'lire',ref:client.ref}); } catch (_) {}
      let semaines = rep?.jalons;
      if (!Array.isArray(semaines)) {
        try {
          const suivi = await api({a:'coach_training_semaines',ref:client.ref});
          if (Object.hasOwn(suivi,'active')) semaines = [Number(String(suivi.active||'').replace(/^S/i,''))];
        } catch (_) {}
      }
      semaines = Array.isArray(semaines) ? jalons.filter(w=>semaines.includes(w)) : null;
      let photos = semaines === null ? null : [];
      if (semaines?.length) {
        try {
          const liste = await api({a:'coach_photos',ref:client.ref});
          if (!Array.isArray(liste.photos)) throw Error('PHOTOS');
          const V = window.visuelsPhotos;
          photos = semaines.filter(w=>Object.keys(V.photosJalon(liste.photos,w)).length<4)
            .map(w=>({semaine:w,resume:V.avancement(liste.photos,w)}));
        } catch (_) { photos=null; }
      }
      return {bilans:Array.isArray(rep?.bilans)?rep.bilans:null,photos};
    }

    function charger(clients, vue) {
      const t = {refs:clients.map(c=>c.ref).join('|'), resultats:new Map(), charge:true, date:Date.now(), vue};
      collecte=t;
      let i=0;
      async function travail() {
        while(collecte===t && i<clients.length) {
          const client=clients[i++];
          const resultat=await lire(client);
          if(collecte!==t)return;
          t.resultats.set(client.ref,resultat);
          t.vue();
        }
      }
      Promise.all(Array.from({length:Math.min(3,clients.length)},travail)).then(()=>{
        if(collecte!==t)return;
        t.charge=false;
        t.vue();
      });
    }

    function retirerBilan(ref,bilan) {
      const b=collecte?.resultats.get(ref);
      if (b?.bilans) b.bilans=b.bilans.filter(x=>x.semaine!==bilan.semaine||x.version!==bilan.version);
    }

    function afficher(zone,contexte,esc) {
      if (!zone.isConnected)return;
      const clients=contexte.clients, refs=clients.map(c=>c.ref).join('|');
      const t=collecte;
      if (!t || t.refs!==refs || (!t.charge && Date.now()-t.date>60000)) { charger(clients,()=>afficher(zone,contexte,esc)); }
      else t.vue=()=>afficher(zone,contexte,esc);
      const c=collecte, groupes=[[],[],[],[]];
      let bilansIncomplets=false, photosIncompletes=false;
      clients.forEach(client=>{
        const info=c.resultats.get(client.ref);
        if (!info)return;
        if(!info.bilans)bilansIncomplets=true;
        if(!info.photos)photosIncompletes=true;
        (info.bilans||[]).forEach(b=>groupes[0].push({action:'bilan',ref:client.ref,bilan:b,nom:client.nom,info:'Semaine '+b.semaine+(dateCourte(b.version)?' · Reçu le '+dateCourte(b.version):'')}));
        (info.photos||[]).forEach(p=>groupes[2].push({action:'photo',ref:client.ref,semaine:p.semaine,nom:client.nom,info:'Semaine '+p.semaine+' · '+p.resume}));
      });
      (contexte.videos||[]).filter(v=>!v.corr).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')))
        .forEach(v=>groupes[1].push({action:'correction',id:v.id,nom:v.client||v.nom,info:[v.exo||v.nom,dateCourte(v.date)].filter(Boolean).join(' · ')}));
      const paiements=contexte.paiements();
      (paiements||[]).forEach(p=>groupes[3].push({action:'paiement',paiement:p,nom:p.nom,info:euros.format(p.montant/100)+' · '+dateCourte(p.date)}));
      const indisponible=[bilansIncomplets,contexte.erreurVideos,photosIncompletes,false];
      const enCours=[c.charge,contexte.videos===null&&!contexte.erreurVideos,c.charge,paiements===null&&!contexte.erreurPaiements()];
      const titres=['Bilans reçus','Corrections vidéo','Photos manquantes','Paiements dus'];
      const actions=[];
      zone.innerHTML='<header class="nk-coach-en-tete"><h2>À traiter</h2><button class="s" type="button" data-actualiser'+(c.charge?' disabled':'')+'>Actualiser</button></header>'+
        groupes.map((items,i)=>{
          const incomplet=indisponible[i]||(i===3&&contexte.erreurPaiements());
          const etat=enCours[i]?'Chargement…':incomplet?'Données indisponibles pour une partie du suivi.':'Aucun élément à traiter.';
          return '<section class="card nk-coach-file"><h3>'+titres[i]+'</h3>'+
            items.map(x=>'<button class="s nk-coach-ligne" type="button" data-action="'+(actions.push(x)-1)+'"><strong>'+esc(x.nom)+'</strong><span class="lib">'+esc(x.info)+'</span></button>').join('')+
            ((!items.length||enCours[i]||incomplet)?'<p class="lib" role="status">'+etat+'</p>':'')+'</section>';
        }).join('');
      zone.querySelector('[data-actualiser]').onclick=()=>{collecte=null;contexte.actualiser();};
      zone.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>contexte.ouvrir(actions[Number(b.dataset.action)]));
    }
    return {afficher,retirerBilan};
  }

  function correspond(video,client,clients) {
    if (video.ref) return video.ref===client.ref;
    const nom=normaliser(client.nom);
    return !!nom && normaliser(video.client)===nom && clients.filter(c=>normaliser(c.nom)===nom).length===1;
  }

  function conseils(zone,contexte,esc) {
    const clients=contexte.clients, client=clients.find(c=>c.ref===contexte.ref)||clients[0];
    const videos=client?(contexte.videos||[]).filter(v=>correspond(v,client,clients)):[];
    const envoyes=videos.filter(v=>v.corr&&(v.pts?.some(Boolean)||v.rem))
      .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    zone.innerHTML='<section class="card"><h2>Conseils envoyés avec les corrections</h2>'+
      (client?'<label>Client<select class="ph-sel" data-client>'+clients.map(c=>'<option value="'+esc(c.ref)+'"'+(client.ref===c.ref?' selected':'')+'>'+esc(c.nom)+'</option>').join('')+'</select></label>'+
        '<label>Rechercher un conseil<input class="md-champ" type="search" data-recherche placeholder="Exercice, point clé, remarque" value="'+esc(contexte.recherche||'')+'"></label><div data-resultats></div>':
        '<p class="lib">'+(contexte.erreur?'Liste des clients indisponible.':contexte.charge?'Chargement…':'Aucun client disponible.')+'</p>')+'</section>';
    if (!client)return;
    const select=zone.querySelector('[data-client]'), champ=zone.querySelector('[data-recherche]');
    select.onchange=()=>contexte.choisir(select.value);
    const resultat=zone.querySelector('[data-resultats]');
    function lister() {
      const mots=normaliser(champ.value).split(' ').filter(Boolean);
      const liste=envoyes.filter(x=>{
        const texte=normaliser([x.exo,x.nom,...(x.pts||[]),x.rem].join(' '));
        return mots.every(m=>texte.includes(m));
      });
      resultat.innerHTML=liste.length?liste.map((x,i)=>'<details class="nk-coach-conseil"><summary><strong>'+esc(x.exo||x.nom||'Correction')+'</strong> <span class="lib">'+esc(dateCourte(x.date)?'Vidéo du '+dateCourte(x.date):'')+'</span></summary>'+
        ((x.pts||[]).length?'<ul>'+x.pts.filter(Boolean).map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>':'')+
        (x.rem?'<p>'+esc(x.rem)+'</p>':'')+'<button class="s" type="button" data-reutiliser="'+i+'">Réutiliser</button></details>').join(''):
        '<p class="lib" role="status">'+(contexte.charge?'Chargement…':contexte.erreur?'Corrections indisponibles.':mots.length?'Aucun conseil ne correspond à la recherche.':'Aucun conseil envoyé pour ce client.')+'</p>';
      resultat.querySelectorAll('[data-reutiliser]').forEach(b=>b.onclick=()=>editeurConseil(liste[Number(b.dataset.reutiliser)],videos,client,contexte,esc));
    }
    champ.oninput=()=>{contexte.memoriser(champ.value);lister();};
    lister();
  }

  function editeurConseil(source,videos,client,contexte,esc) {
    const d=document.createElement('dialog');
    d.className='nk-coach-dialogue';
    d.setAttribute('aria-label','Réutiliser un conseil');
    const destinations=videos.filter(v=>v.id!==source.id && !v.corr);
    d.innerHTML='<header><h2>Réutiliser un conseil</h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
      '<form><p><strong>'+esc(client.nom)+'</strong></p>'+
      [0,1,2].map(i=>'<label>Point clé '+(i+1)+'<input name="p'+i+'" class="md-champ" maxlength="160" value="'+esc(source.pts?.[i])+'"></label>').join('')+
      '<label>Remarque<textarea name="remarque" class="md-champ" maxlength="400" rows="3">'+esc(source.rem)+'</textarea></label>'+
      (destinations.length?'<label>Correction à préparer<select class="ph-sel" name="video"><option value="">Choisir une vidéo</option>'+
        destinations.map(v=>'<option value="'+esc(v.id)+'">'+esc([v.exo||v.nom,dateCourte(v.date)].filter(Boolean).join(' · '))+'</option>').join('')+'</select></label>':'')+
      '<p class="lib" role="status"></p><div class="nk-coach-actions"><button class="s" type="button" data-copier>Copier le texte</button>'+
      (destinations.length?'<button class="p" type="submit">Reprendre dans la correction</button>':'')+'</div></form>';
    const f=d.querySelector('form'), msg=d.querySelector('[role=status]');
    const lire=()=>({p:[0,1,2].map(i=>f.elements['p'+i].value.trim()),r:f.elements.remarque.value.trim()});
    f.onsubmit=e=>{
      e.preventDefault();
      const cible=destinations.find(v=>String(v.id)===f.elements.video?.value);
      if(!cible){msg.textContent='Choisis une correction.';return;}
      const repris=contexte.reprendre(client.ref,cible.id,lire(),source.id);
      if(repris===true)d.close();
      if(repris===false)msg.textContent='Cette correction a changé. Recharge les conseils.';
    };
    d.querySelector('[data-copier]').onclick=async()=>{
      const x=lire(), texte=x.p.filter(Boolean).concat(x.r||[]).join('\n');
      if(!texte){msg.textContent='Saisis un conseil à copier.';return;}
      try {await navigator.clipboard.writeText(texte);msg.textContent='Conseil copié.';}
      catch (_) {const a=document.createElement('textarea');a.readOnly=true;a.value=texte;a.setAttribute('aria-label','Conseil à copier');msg.replaceChildren(a);a.select();}
    };
    d.querySelector('[data-fermer]').onclick=()=>d.close();
    d.addEventListener('close',()=>d.remove(),{once:true});
    document.body.append(d);
    d.showModal();
  }
  window.NK_COACH_PRODUCTIVITE={panneau,conseils,correspond};
})();

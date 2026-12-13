(function () {
  'use strict';
  const labels = [['k','Calories','kcal'],['p','Protéines','g'],['g','Glucides','g'],['l','Lipides','g'],['f','Fibres','g']];
  const titre = f => String(f.titre || f.n || '').replace(/^\p{Extended_Pictographic}[\ufe0f\s]*/u, '').trim();
  const fmt = n => Number(n).toLocaleString('fr-FR',{maximumFractionDigits:2});
  const qte = x => x.q === '' || x.q == null ? '—' : fmt(x.q) + (/\b1\s*=\s*1\s*\p{L}/u.test(x.al) ? ' unité(s)' : ' g / ml');
  const etapes = f => f.et && f.et.length ? f.et : String(f.prep || '').replace(/^👨‍🍳\s*Préparation\s*:\s*/,'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function dialoguer(t) {
    const d = document.createElement('dialog');
    d.className = 'nk-rc-partage';
    d.setAttribute('aria-label',t);
    d.innerHTML = '<header><h2>'+esc(t)+'</h2><button class="s" data-fermer type="button">Fermer</button></header><div data-corps></div>';
    document.body.append(d);
    d.querySelector('[data-fermer]').onclick = ()=>d.close();
    d.addEventListener('close',()=>d.remove(),{once:true});
    d.showModal();
    return {d,corps:d.querySelector('[data-corps]')};
  }
  function image(src,cors) {
    if (!src) return Promise.resolve(null);
    return new Promise((ok,non)=>{
      const im=new Image();
      const timer=setTimeout(()=>non(new Error('IMAGE')),6500);
      if(cors)im.crossOrigin='anonymous';
      im.onload=()=>{clearTimeout(timer);ok(im);};
      im.onerror=()=>{clearTimeout(timer);non(new Error('IMAGE'));};
      im.src=src;
    });
  }
  async function compresser(fichier) {
    if (!fichier || fichier.size > 25*1024*1024 || (fichier.type && !fichier.type.startsWith('image/'))) throw new Error('IMAGE');
    const url=URL.createObjectURL(fichier);
    try {
      const im=await image(url), c=document.createElement('canvas'), x=c.getContext('2d',{alpha:false});
      for (const [max,q] of [[1000,.83],[850,.72],[650,.65],[480,.62]]) {
        const d=Math.min(max/Math.max(im.width, im.height),1);
        c.width=Math.max(1,Math.round(im.width*d)); c.height=Math.max(1,Math.round(im.height*d));
        x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
        const b64=c.toDataURL('image/jpeg',q).split(',')[1];
        if(b64 && b64.length <= 420000) return b64;
      }
      throw new Error('IMAGE');
    } finally { URL.revokeObjectURL(url); }
  }
  function logo(ctx,x,y) {
    if (window.visuelsPhotos && window.visuelsPhotos.logoCanva) {
      window.visuelsPhotos.logoCanva(ctx,x,y,220);
      return;
    }
    ctx.fillStyle='#fff';ctx.font='800 30px Manrope, sans-serif';ctx.textAlign='center';ctx.fillText('N E Y K R A',x,y);ctx.textAlign='left';
  }
  function lignes(ctx,texte,largeur) {
    const mots=String(texte).split(/\s+/).flatMap(m=>{
      if(ctx.measureText(m).width<=largeur)return [m];
      const morceaux=[];let courant='';
      for(const lettre of m) {
        if(courant && ctx.measureText(courant+lettre).width>largeur){morceaux.push(courant);courant='';}
        courant+=lettre;
      }
      return morceaux.concat(courant);
    });
    const res=[];let courant='';
    for(const mot of mots) {
      const suite=courant?courant+' '+mot:mot;
      if(courant && ctx.measureText(suite).width>largeur){res.push(courant);courant=mot;}
      else courant=suite;
    }
    if(courant)res.push(courant);
    return res;
  }
  function cadrePhoto(ctx,im,x,y,w,h,acc) {
    ctx.fillStyle='#272e38';ctx.fillRect(x,y,w,h);
    if (!im) {
      ctx.fillStyle=acc;ctx.font='700 29px Manrope, sans-serif';ctx.textAlign='center';
      ctx.fillText('Espace photo',x+w/2,y+h/2+10);ctx.textAlign='left';return;
    }
    const ratio=Math.max(w/im.width,h/im.height), iw=im.width*ratio,ih=im.height*ratio;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);ctx.restore();
  }
  async function cartes(f,mode,src) {
    if (document.fonts) await Promise.all(['800 62px Manrope','600 30px Manrope'].map(p=>document.fonts.load(p).catch(()=>{})));
    const photo=await image(src,/^https:/.test(src||'')).catch(()=>null);
    const W=1080,H=mode==='story'?1920:1350,M=84,largeur=W-M*2,accent=mode==='story'?'#9cc9fb':'#bae0cd';
    const pages=[];
    const titreRecette=titre(f);
    let ctx,y;
    function page(premiere) {
      const c=document.createElement('canvas');c.width=W;c.height=H;
      ctx=c.getContext('2d');pages.push(c);
      ctx.fillStyle=mode==='story'?'#14191f':'#101a18';ctx.fillRect(0,0,W,H);
      ctx.fillStyle=accent;ctx.fillRect(M,86,80,5);
      logo(ctx,W/2,H-163);
      ctx.fillStyle=accent;ctx.textAlign='center';ctx.font='700 26px Manrope, sans-serif';
      ctx.fillText('Identifie @Neykra_Coaching',W/2,H-111);ctx.textAlign='left';
      ctx.fillStyle='#fff';ctx.font=premiere?'800 62px Manrope, sans-serif':'800 45px Manrope, sans-serif';
      y=158;
      lignes(ctx,titreRecette,largeur).forEach(l=>{ctx.fillText(l,M,y);y+=premiere?70:52;});
      if(!premiere)return;
      ctx.fillStyle=accent;ctx.font='700 25px Manrope, sans-serif';
      ctx.fillText('Par portion · Recette pour '+f.po+(f.po>1?' portions':' portion'),M,y);y+=43;
      const hauteur=mode==='story'?470:285;
      cadrePhoto(ctx,photo,M,y,largeur,hauteur,accent);y+=hauteur+55;
      const bloc=largeur/labels.length;
      labels.forEach(([cle,lib,unite],i)=>{
        ctx.font='800 30px Manrope, sans-serif';ctx.fillStyle='#fff';
        ctx.fillText(f[cle]==null?'—':fmt(f[cle])+' '+unite,M+i*bloc,y);
        ctx.font='600 22px Manrope, sans-serif';ctx.fillStyle=accent;ctx.fillText(lib,M+i*bloc,y+33);
      });
      y+=82;
    }
    function rubrique(nom,contenu) {
      if(!contenu.length)return;
      const limite=H-230;
      function entete(reprise) {
        ctx.fillStyle=accent;ctx.font='800 38px Manrope, sans-serif';ctx.fillText(nom+(reprise?' (suite)':''),M,y);y+=50;
      }
      if(y+87>limite)page(false);
      entete(false);
      for(const t of contenu) {
        ctx.font='600 29px Manrope, sans-serif';
        const seg=lignes(ctx,t,largeur);
        for(const ligne of seg) {
          if(y>limite){page(false);entete(true);ctx.font='600 29px Manrope, sans-serif';}
          ctx.fillStyle='#f0f3f6';ctx.fillText(ligne,M,y);y+=40;
        }
        y+=13;
      }
      y+=25;
    }
    page(true);
    rubrique('Ingrédients',f.ing.map(x=>'• '+x.al+' · '+qte(x)));
    rubrique('Préparation',etapes(f).map((x,i)=>(i+1)+'. '+x));
    return Promise.all(pages.map(c=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('VISUEL')),'image/png'))));
  }
  function ouvrirVisuel(f,api) {
    const {d,corps}=dialoguer('Partager un visuel');
    corps.innerHTML='<label>Format <select><option value="story">Story Instagram · 1080 × 1920</option><option value="post">Publication verticale · 1080 × 1350</option></select></label><p class="lib" role="status"></p><div data-apercus></div><button class="p" data-partager disabled>Partager les images</button>';
    const msg=corps.querySelector('[role=status]'), apercus=corps.querySelector('[data-apercus]'), format=corps.querySelector('select'), partage=corps.querySelector('[data-partager]');
    let rev=0, urls=[], fichiers=[];
    const nettoyer=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[];};
    d.addEventListener('close',nettoyer);
    const photo=f.photo ? api({a:'recette_photo',n:f.n}).then(r=>r.src).catch(()=>null) :
      Promise.resolve(f.src || (f.img?'https://drive.google.com/thumbnail?id='+encodeURIComponent(f.img)+'&sz=w800':null));
    async function construire() {
      const v=++rev;partage.disabled=true;nettoyer();apercus.replaceChildren();msg.textContent='Création du visuel…';
      try {
        const blobs=await cartes(f,format.value,await photo);
        if (!d.open || v!==rev)return;
        fichiers=blobs.map((b,i)=>new File([b],'neykra-recette-'+(i+1)+'.png',{type:'image/png'}));
        blobs.forEach((b,i)=>{
          const u=URL.createObjectURL(b);urls.push(u);
          const im=new Image();im.src=u;im.alt='Page '+(i+1)+' du visuel de recette';
          const a=document.createElement('a');a.className='s';a.href=u;a.download=fichiers[i].name;a.textContent='Télécharger la page '+(i+1);
          apercus.append(im,a);
        });
        partage.hidden=!(navigator.canShare && navigator.canShare({files:fichiers}));partage.disabled=false;msg.textContent='';
      } catch(e) {if(d.open && v===rev)msg.textContent='Impossible de créer le visuel.';}
    }
    partage.onclick=()=>navigator.share({files:fichiers,title:titre(f)}).catch(e=>{if(e.name!=='AbortError')msg.textContent='Utilise le téléchargement de chaque page.';});
    format.onchange=construire;construire();
  }
  const statuts={attente:'En attente de validation',publie:'Publiée',retire:'Retirée',refuse:'Proposition non retenue'};
  const commun=(api,op,args)=>api(Object.assign({a:'recette_communaute',op},args));
  function proposer(f,api) {
    const {corps}=dialoguer('Partager avec la communauté');
    corps.innerHTML='<p>Tu aimerais découvrir les recettes des autres membres NEYKRA ? Partage aussi tes recettes préférées et aide la communauté à varier son alimentation.</p><p class="lib">Le coach valide la recette avant sa publication. Tu peux la retirer à tout moment.</p>'+
      (f.photo?'<label><input type="checkbox" data-photo> Inclure ma photo</label>':'')+'<p class="lib" role="status">Chargement…</p><button class="p nk-rc-vert" disabled>Proposer au coach</button>';
    const b=corps.querySelector('button'), photo=corps.querySelector('[data-photo]'), msg=corps.querySelector('[role=status]');
    let statut='';
    function maj(s) {
      statut=s;
      const deja=s==='attente'||s==='publie';
      b.textContent=deja?'Retirer ma recette':'Proposer au coach';
      if(photo)photo.disabled=deja;
      msg.textContent=statuts[s]||'';b.disabled=false;
    }
    commun(api,'statut',{n:f.n}).then(r=>maj(r.statut)).catch(()=>{msg.textContent='Statut indisponible. Réessaie dans un instant.';});
    b.onclick=async()=>{
      b.disabled=true;
      try{
        const r=await commun(api,statut==='attente'||statut==='publie'?'retirer':'soumettre',{n:f.n,photo:!!photo?.checked});
        maj(r.statut);
      }catch(e){b.disabled=false;msg.textContent='Action indisponible. Réessaie dans un instant.';}
    };
  }
  function afficherFiche(c,f) {
    // Le même rendu sert aux membres et à l’aperçu coach. Aucun champ de modération n’est rendu ici.
    const src = f.photo !== false && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(f.src || '') ? f.src : '';
    const preparation = etapes(f);
    c.innerHTML='<h3>'+esc(titre(f))+'</h3>'+
      (src?'<img alt="" src="'+src+'">':'')+
      '<p class="lib">Valeurs par portion · '+esc(f.po)+' portion'+(f.po>1?'s':'')+'</p>'+
      '<p>'+labels.map(([k,l,u])=>esc(l)+' '+(f[k]==null||f[k]===''?'—':fmt(f[k])+' '+u)).join(' · ')+'</p>'+
      '<h4>Ingrédients par portion</h4><ul>'+f.ing.map(x=>'<li>'+esc(x.al)+' · '+esc(qte(x))+'</li>').join('')+'</ul>'+
      (preparation.length?'<h4>Préparation</h4><ol>'+preparation.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'');
  }

  function collection(c,api,coach) {
    let seq=0, p=0, inventaire=null;

    function boutons(recettes) {
      return recettes.map(x=>'<button type="button" class="s nk-rc-item" data-fiche="'+esc(x.id)+'">'+esc(titre(x))+
        (coach&&x.auteur?'<span class="lib">'+esc(x.auteur)+'</span>':'')+
        (!coach?'<span class="lib">'+fmt(x.k)+' kcal par portion</span>':'')+'</button>').join('');
    }

    async function inventaireCoach(requete) {
      const recettes=new Map();
      for(let page=0;;page++){
        const r=await commun(api,'moderation',{page});
        if(requete!==seq||!c.isConnected)return null;
        const taille=recettes.size;
        r.recettes.forEach(x=>recettes.set(String(x.id),x));
        if(!r.plus)return Array.from(recettes.values());
        if(taille===recettes.size)throw new Error('PAGINATION');
      }
    }

    function groupes(recettes) {
      const enAttente=recettes.filter(x=>x.statut==='attente');
      const archives=[['publie','Validées'],['refuse','Refusées'],['retire','Retirées']];
      return '<section class="nk-rc-a-valider"><h2>À valider ('+enAttente.length+')</h2>'+
        (enAttente.length?boutons(enAttente):'<p class="lib">Aucune proposition en attente.</p>')+'</section>'+
        archives.map(([statut,titre])=>{
          const liste=recettes.filter(x=>x.statut===statut);
          if(statut==='retire'&&!liste.length)return '';
          return '<details class="card nk-rc-archives"><summary>'+titre+' ('+liste.length+')</summary>'+
            (liste.length?boutons(liste):'<p class="lib">Aucune recette.</p>')+'</details>';
        }).join('');
    }

    async function liste() {
      const requete=++seq;
      c.innerHTML='<p class="lib" role="status">Chargement…</p>';
      try {
        let recettes, pagination='';
        if(coach) {
          recettes=inventaire||await inventaireCoach(requete);
          if(!recettes||requete!==seq||!c.isConnected)return;
          inventaire=recettes;
        } else {
          const r=await commun(api,'catalogue',{page:p});
          if(requete!==seq||!c.isConnected)return;
          recettes=r.recettes;
          pagination=(p>0?'<button class="s" data-prev>Précédent</button>':'')+
            (r.plus?'<button class="s" data-next>Suivant</button>':'');
        }
        c.innerHTML=coach?groupes(recettes):
          (recettes.length?boutons(recettes):'<p class="lib">'+(p>0?'Aucune recette sur cette page.':'Aucune recette publiée pour le moment.')+'</p>')+pagination;
        const index=new Map(recettes.map(x=>[String(x.id),x]));
        c.querySelectorAll('[data-fiche]').forEach(b=>{b.onclick=()=>fiche(index.get(b.dataset.fiche));});
        const prev=c.querySelector('[data-prev]'), next=c.querySelector('[data-next]');
        if(prev)prev.onclick=()=>{p--;liste();};
        if(next)next.onclick=()=>{p++;liste();};
      } catch(e) {
        if(requete!==seq||!c.isConnected)return;
        c.innerHTML='<p class="lib" role="status">Impossible de charger les recettes.</p><button class="s" data-retry>Réessayer</button>';
        c.querySelector('[data-retry]').onclick=liste;
      }
    }

    async function fiche(x) {
      ++seq;
      const libelle=x.statut==='attente'?'Aperçu avant publication':'Aperçu membre';
      c.innerHTML='<button class="s" data-retour>← Recettes</button>'+
        (coach?'<h2>'+libelle+'</h2>':'')+
        '<article class="nk-rc-fiche" aria-busy="true"><p class="lib" role="status">Chargement…</p></article>'+
        (coach?'<div class="nk-rc-moderer"></div><p role="status" class="lib" data-moderation-statut></p>':'');
      const a=c.querySelector('article');
      c.querySelector('[data-retour]').onclick=liste;
      try {
        const r=await commun(api,'detail',{id:x.id});
        if(!a.isConnected)return;
        afficherFiche(a,r.recette);
        if(!coach)return;
        const statut=statuts[r.recette.statut]?r.recette.statut:x.statut;
        const zone=c.querySelector('.nk-rc-moderer'), msg=c.querySelector('[data-moderation-statut]');
        const actions=statut==='attente'?[['publier','Valider et publier'],['refuser','Refuser']]:
          statut==='publie'?[['moderer_retrait','Retirer de la communauté']]:[];
        actions.forEach(([op,txt])=>{
          const b=document.createElement('button');
          b.type='button';b.className=op==='publier'?'p nk-rc-vert':'s';b.textContent=txt;
          b.onclick=async()=>{
            const controles=c.querySelectorAll('.nk-rc-moderer button,[data-retour]');
            controles.forEach(e=>e.disabled=true);
            try{
              await commun(api,op,{id:x.id});
              inventaire=null;
              if(a.isConnected)liste();
            } catch(e) {
              msg.textContent='Action impossible. Reviens à la liste pour vérifier le statut de la recette.';
              inventaire=null;
              controles.forEach(e=>e.disabled=false);
            }
          };
          zone.append(b);
        });
      } catch(e) {
        if(a.isConnected)a.textContent='Cette recette est indisponible.';
      } finally {
        if(a.isConnected)a.setAttribute('aria-busy','false');
      }
    }
    liste();
  }
  const s=document.createElement('style');s.textContent=
    '.nk-rc-partage{width:min(100%,560px);max-width:100%;margin:auto auto 0;max-height:90dvh;box-sizing:border-box;padding:16px 16px calc(16px + env(safe-area-inset-bottom));background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0}.nk-rc-partage::backdrop{background:#000a}'+
    '.nk-rc-partage header{display:flex;justify-content:space-between;align-items:center;gap:12px}.nk-rc-partage header h2{margin:0}.nk-rc-partage button,.nk-rc-partage select{min-height:44px}.nk-rc-partage label{display:block;margin:12px 0}.nk-rc-partage select{color:inherit;background:var(--card2);font-size:16px}.nk-rc-partage img,#nk-rc-coach img{display:block;width:100%;max-height:50vh;object-fit:contain;background:var(--bg);border-radius:10px;margin:12px auto}.nk-rc-partage a{display:block;margin:10px 0;padding:10px 0}'+
    '.nk-rc-vert{background:#215c43!important;color:#fff!important}.nk-rc-item{display:block;width:100%;text-align:left;margin:8px 0;min-height:44px}.nk-rc-item span{display:block}.nk-rc-moderer{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.nk-rc-moderer button,.nk-rc-archives summary{min-height:44px}.nk-rc-archives summary{cursor:pointer;line-height:44px}.nk-rc-fiche li{margin:5px 0;overflow-wrap:anywhere}';
  document.head.append(s);
  window.NK_RCP_PARTAGE={compresser,ouvrirVisuel,proposer,communaute(api){collection(dialoguer('Recettes de la communauté').corps,api,false);},moderation: (c,api)=>collection(c,api,true)};
})();

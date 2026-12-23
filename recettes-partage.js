(function () {
  'use strict';
  const labels = [['k','Calories','kcal'],['p','Protéines','g'],['g','Glucides','g'],['l','Lipides','g'],['f','Fibres','g']];
  const titre = f => String(f.titre || f.n || '').replace(/^\p{Extended_Pictographic}[\ufe0f\s]*/u, '').trim();
  const fmt = n => Number(n).toLocaleString('fr-FR',{maximumFractionDigits:2});
  const qte = x => x.q === '' || x.q == null ? '—' : fmt(x.q) + (/1 ?= ?1 ?[A-Za-zÀ-ÿ]/.test(x.al) ? ' unité(s)' : ' g / ml');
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
  /* Toute la recette tient sur une seule image : la taille du texte et la photo s'ajustent. */
  async function cartes(f,mode,src) {
    if (document.fonts) await Promise.all(['800 62px Manrope','600 30px Manrope'].map(p=>document.fonts.load(p).catch(()=>{})));
    const photo=await image(src,/^https:/.test(src||'')).catch(()=>null);
    const W=1080,H=mode==='story'?1920:1350,M=72,largeur=W-M*2,accent=mode==='story'?'#9cc9fb':'#bae0cd';
    const limite=H-140;
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const ctx=c.getContext('2d');
    const tout=etapes(f).map(x=>String(x).replace(/^\s*\d+\s*[.)]\s*/,'').trim()).filter(Boolean);
    const site=tout.join(' ').match(/https?:\/\/(?:www\.)?([^\/\s]+)/i);
    const pas=tout.filter(x=>!/^Source\s*:/i.test(x)).map((x,i)=>(i+1)+'. '+x);
    const ingredients=f.ing.map(x=>'• '+x.al+' · '+qte(x));
    function composer(t,hPhoto,dessine) {
      const interligne=Math.round(t*1.34);
      const ecrire=(texte,x,y)=>{if(dessine)ctx.fillText(texte,x,y);};
      let y=118;
      ctx.font='800 52px Manrope, sans-serif';ctx.fillStyle='#fff';
      lignes(ctx,titre(f),largeur).slice(0,3).forEach(l=>{ecrire(l,M,y);y+=58;});
      ctx.fillStyle=accent;ctx.font='700 24px Manrope, sans-serif';
      ecrire('Par portion · Recette pour '+f.po+(f.po>1?' portions':' portion')+(site?' · Source : '+site[1]:''),M,y);y+=26;
      if(hPhoto){if(dessine)cadrePhoto(ctx,photo,M,y,largeur,hPhoto,accent);y+=hPhoto+46;}else y+=30;
      const bloc=largeur/labels.length;
      labels.forEach(([cle,lib,unite],i)=>{
        ctx.font='800 30px Manrope, sans-serif';ctx.fillStyle='#fff';
        ecrire(f[cle]==null?'—':fmt(f[cle])+' '+unite,M+i*bloc,y);
        ctx.font='600 21px Manrope, sans-serif';ctx.fillStyle=accent;ecrire(lib,M+i*bloc,y+30);
      });
      y+=88;
      const entete=nom=>{ctx.fillStyle=accent;ctx.font='800 '+(t+8)+'px Manrope, sans-serif';ecrire(nom,M,y);y+=interligne+8;};
      entete('Ingrédients');
      const col=ingredients.length>4?2:1, lc=(largeur-(col-1)*36)/col, moitie=Math.ceil(ingredients.length/col);
      let bas=y;
      for(let k=0;k<col;k++) {
        let yc=y;
        ctx.font='600 '+t+'px Manrope, sans-serif';ctx.fillStyle='#f0f3f6';
        ingredients.slice(k*moitie,(k+1)*moitie).forEach(txt=>{lignes(ctx,txt,lc).forEach(l=>{ecrire(l,M+k*(lc+36),yc);yc+=interligne;});yc+=4;});
        bas=Math.max(bas,yc);
      }
      y=bas+18;
      if(pas.length) {
        entete('Préparation');
        ctx.font='600 '+t+'px Manrope, sans-serif';ctx.fillStyle='#f0f3f6';
        let coupe=false;
        for(const txt of pas) {
          for(const l of lignes(ctx,txt,largeur)) {
            if(dessine && y>limite-interligne){ecrire('… suite de la recette dans l’application',M,y);coupe=true;break;}
            ecrire(l,M,y);y+=interligne;
          }
          if(coupe)break;
          y+=8;
        }
      }
      return y;
    }
    const grand=mode==='story'?[520,440,360]:[300,240], petit=mode==='story'?[320,260]:[190,0];
    let choix=null;
    for(const [tailles,hauteurs] of [[[30,28,26,24],grand],[[24,22,20,18,16],petit]]) {
      for(const t of tailles) { for(const h of hauteurs) if(composer(t,h,false)<=limite){choix=[t,h];break;} if(choix)break; }
      if(choix)break;
    }
    if(!choix)choix=[16,petit[petit.length-1]];
    let [t,h]=choix;
    if(h) h+=Math.max(0,Math.min(limite-composer(t,h,false),(mode==='story'?760:420)-h));
    ctx.fillStyle=mode==='story'?'#14191f':'#101a18';ctx.fillRect(0,0,W,H);
    ctx.fillStyle=accent;ctx.fillRect(M,48,80,5);
    composer(t,h,true);
    logo(ctx,W/2,H-72);
    return [await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('VISUEL')),'image/png'))];
  }
  function ouvrirVisuel(f,api) {
    const {d,corps}=dialoguer('Partager un visuel');
    corps.innerHTML='<label>Format <select><option value="story">Story Instagram · 1080 × 1920</option><option value="post">Publication verticale · 1080 × 1350</option></select></label><p class="lib" role="status"></p><p class="lib"><strong>N’oublie pas d’identifier @neykra_coaching, et partage ta recette avec la communauté si tu le souhaites.</strong></p><div data-apercus></div><button class="p" data-partager disabled>Partager l’image</button>';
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
          const im=new Image();im.src=u;im.alt='Visuel de recette';
          const a=document.createElement('a');a.className='s';a.href=u;a.download=fichiers[i].name;a.textContent='Télécharger l’image';
          apercus.append(im,a);
        });
        partage.hidden=!(navigator.canShare && navigator.canShare({files:fichiers}));partage.disabled=false;msg.textContent='';
      } catch(e) {if(d.open && v===rev)msg.textContent='Impossible de créer le visuel.';}
    }
    partage.onclick=()=>navigator.share({files:fichiers,title:titre(f)}).catch(e=>{if(e.name!=='AbortError')msg.textContent='Utilise le téléchargement de l’image.';});
    format.onchange=construire;construire();
  }
  const statuts={attente:'En attente de validation',publie:'Publiée',retire:'Retirée',refuse:'Proposition non retenue'};
  const commun=(api,op,args)=>api(Object.assign({a:'recette_communaute',op},args));
  const envois=new Set();
  /* Grande animation de réussite : retour automatique, ou au toucher. */
  function fetePartage(fin) {
    const o=document.createElement('dialog');o.className='nk-fete-recette';o.setAttribute('aria-label','Recette partagée');
    const calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    const couleurs=['#2fbf6b','#e6b955','#58b9b2','#0770f9','#ffffff'];
    const confettis=calme?'':Array.from({length:44},(_,i)=>'<i style="left:'+((i*37)%100)+'%;background:'+couleurs[i%5]+';animation-delay:'+((i%11)*.07)+'s;animation-duration:'+(1.6+(i%5)*.25)+'s"></i>').join('');
    o.innerHTML=confettis+'<div class="nfr-c" role="status"><div class="nfr-toque" aria-hidden="true">👨‍🍳</div>'+
      '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><path d="M36 62l16 16 34-36"/></svg>'+
      '<strong>Bravo, Chef !</strong><p>Ta recette part chez le coach.<br>Elle sera visible par la communauté après sa validation.</p><button type="button" class="p">Retour aux recettes</button></div>';
    document.body.append(o);
    let fini=false;
    const fermer=()=>{if(fini)return;fini=true;clearTimeout(minuteur);o.close();o.remove();fin();};
    const minuteur=setTimeout(fermer,3800);
    o.addEventListener('cancel',e=>{e.preventDefault();fermer();});
    o.onclick=fermer;
    o.showModal();
    try{window.NK_SON?.jouerSiActif?.('bilanOk');navigator.vibrate?.([40,60,90]);}catch(_){}
  }
  function proposer(f,api,retour,echec) {
    const {d,corps}=dialoguer('Partager avec la communauté');
    corps.innerHTML='<p>Tu aimerais découvrir les recettes des autres membres NEYKRA ? Partage aussi tes recettes préférées et aide la communauté à varier son alimentation.</p><p class="lib">Le coach valide la recette avant sa publication. Tu peux la retirer à tout moment.</p>'+
      (f.photo?'<label class="nfr-photo"><input type="checkbox" data-photo> Inclure ma photo</label>':'')+'<p class="lib" role="status"></p><button class="p nk-rc-vert">Proposer au coach</button>';
    const b=corps.querySelector('button'), photo=corps.querySelector('[data-photo]'), msg=corps.querySelector('[role=status]');
    let statut='', agi=false;
    function maj(s) {
      statut=s;
      const deja=s==='attente'||s==='publie';
      b.textContent=deja?'Retirer ma recette':'Proposer au coach';
      if(photo)photo.disabled=deja;
      msg.textContent=statuts[s]||'';b.disabled=false;
    }
    if(envois.has(f.n)){msg.textContent='Envoi au coach en cours…';b.disabled=true;}
    else commun(api,'statut',{n:f.n}).then(r=>{if(!agi)maj(r.statut);}).catch(()=>{});
    b.onclick=async()=>{
      agi=true;b.disabled=true;
      if(statut==='attente'||statut==='publie'){
        try{maj((await commun(api,'retirer',{n:f.n,photo:false})).statut);}
        catch(e){b.disabled=false;msg.textContent='Action indisponible. Réessaie dans un instant.';}
        return;
      }
      /* L'écran n'attend pas le serveur : un échec est signalé ensuite. */
      const nom=f.n, avecPhoto=!!photo?.checked;envois.add(nom);
      d.close();
      fetePartage(()=>retour&&retour());
      try{await commun(api,'soumettre',{n:nom,photo:avecPhoto});}
      catch(e){if(echec)echec('« '+titre(f)+' » n’a pas été envoyée au coach. Ouvre la recette et partage-la à nouveau.');}
      finally{envois.delete(nom);}
    };
  }
  function afficherFiche(c,f) {
    c.innerHTML='<h3>'+esc(titre(f))+'</h3>'+
      (f.src&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(f.src)?'<img alt="" src="'+f.src+'">':'')+
      '<p class="lib">Valeurs par portion · '+esc(f.po)+' portion'+(f.po>1?'s':'')+'</p>'+
      '<p>'+labels.map(([k,l,u])=>esc(l)+' '+(f[k]==null?'—':fmt(f[k])+' '+u)).join(' · ')+'</p>'+
      '<h4>Ingrédients par portion</h4><ul>'+f.ing.map(x=>'<li>'+esc(x.al)+' · '+esc(qte(x))+'</li>').join('')+'</ul>'+
      (etapes(f).length?'<h4>Préparation</h4><ol>'+etapes(f).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'');
  }
  function collection(c,api,coach,initial) {
    let seq=0, p=0, cat=initial==='pd'?'pd':'dj';
    const tabs=()=>coach?'':'<div class="nk-rc-cat" aria-label="Catégorie">'+[['dj','Déjeuner / dîner'],['pd','Petit-déj / collation']].map(([t,l])=>'<button class="s '+(cat===t?'on':'')+'" data-rc-cat="'+t+'" aria-pressed="'+(cat===t)+'">'+l+'</button>').join('')+'</div>';
    const bind=()=>c.querySelectorAll('[data-rc-cat]').forEach(b=>b.onclick=()=>{cat=b.dataset.rcCat;p=0;liste();});
    async function liste() {
      const seqLocale=++seq;
      c.innerHTML='<p class="lib">Chargement…</p>';
      try {
        const r=await commun(api,coach?'moderation':'catalogue',coach?{page:p}:{page:p,t:cat});
        if(seqLocale!==seq || !c.isConnected)return;
        const recettes=coach?r.recettes:r.recettes.filter(x=>(x.t==='pd'?'pd':'dj')===cat);
        c.innerHTML=tabs()+(recettes.length?recettes.map(x=>'<button class="s nk-rc-item" data-fiche="'+esc(x.id)+'">'+esc(titre(x))+'<span class="lib">'+(coach?esc(x.auteur)+' · '+esc(statuts[x.statut]):fmt(x.k)+' kcal par portion')+'</span></button>').join(''):'<p class="lib">'+(coach?'Aucune recette à modérer.':'Aucune recette publiée pour le moment.')+'</p>')+
          (p>0?'<button class="s" data-prev>Précédent</button>':'')+(r.plus?'<button class="s" data-next>Suivant</button>':'');
        bind();c.querySelectorAll('[data-fiche]').forEach((b,i)=>{b.onclick=()=>fiche(recettes[i]);});
        const prev=c.querySelector('[data-prev]'), next=c.querySelector('[data-next]');
        if(prev)prev.onclick=()=>{p--;liste();};if(next)next.onclick=()=>{p++;liste();};
      } catch(e) {if(c.isConnected)c.innerHTML=tabs()+'<button class="s" data-retry>Réessayer</button>';bind();if(c.querySelector('[data-retry]')) c.querySelector('[data-retry]').onclick=liste;}
    }
    async function fiche(x) {
      c.innerHTML='<button class="s" data-retour>← Recettes</button><article>Chargement…</article><p role="status" class="lib"></p>';
      const a=c.querySelector('article'),msg=c.querySelector('[role=status]');
      c.querySelector('[data-retour]').onclick=liste;
      try {
        const r=await commun(api,'detail',{id:x.id});if(!a.isConnected)return;
        afficherFiche(a,r.recette);
        if(!coach)return;
        const actions=x.statut==='attente'?[['publier','Valider et publier'],['refuser','Refuser']]:[['moderer_retrait','Retirer de la communauté']];
        actions.forEach(([op,txt])=>{
          const b=document.createElement('button');b.type='button';b.className=op==='publier'?'p nk-rc-vert':'s';b.textContent=txt;
          b.onclick=async()=>{
            a.querySelectorAll('button').forEach(e=>e.disabled=true);
            try{await commun(api,op,{id:x.id});liste();}
            catch(e){msg.textContent='Action impossible. Actualise la liste.';a.querySelectorAll('button').forEach(e=>e.disabled=false);}
          };
          a.append(b);
        });
      } catch(e){if(a.isConnected)a.textContent='Cette recette est indisponible.';}
    }
    liste();
  }
  const s=document.createElement('style');s.textContent=
    '.nk-rc-partage{width:min(100%,560px);max-width:100%;margin:auto auto 0;max-height:90dvh;box-sizing:border-box;padding:16px 16px calc(16px + env(safe-area-inset-bottom));background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0}.nk-rc-partage::backdrop{background:#000a}'+
    '.nk-rc-partage header{display:flex;justify-content:space-between;align-items:center;gap:12px}.nk-rc-partage header h2{margin:0}.nk-rc-partage button,.nk-rc-partage select{min-height:44px}.nk-rc-partage label{display:block;margin:12px 0}.nk-rc-partage select{color:inherit;background:var(--card2);font-size:16px}.nk-rc-partage img,#nk-rc-coach img{display:block;width:100%;max-height:50vh;object-fit:contain;background:var(--bg);border-radius:10px;margin:12px auto}.nk-rc-partage a{display:block;margin:10px 0;padding:10px 0}'+
    '.nk-rc-cat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:12px 0}.nk-rc-cat button{font-size:13px;white-space:normal;min-width:0;padding:6px}.nk-rc-cat button.on{background:var(--btn);color:#fff;border-color:var(--btn)}.nk-rc-vert{background:#215c43!important;color:#fff!important}.nk-rc-item{display:block;width:100%;text-align:left;margin:8px 0;min-height:44px}.nk-rc-item span{display:block}.nk-rc-partage article button,#nk-rc-coach article button{min-height:44px;margin:6px 6px 6px 0}';
  s.textContent+='.nk-rc-partage label.nfr-photo{display:flex;align-items:center;gap:10px}.nk-rc-partage label.nfr-photo input{width:26px;height:26px;min-height:0;flex:none;margin:0}'+
    '.nk-fete-recette{position:fixed;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;margin:0;border:0;padding:24px;box-sizing:border-box;background:radial-gradient(circle at 50% 40%,#1d4a35,#0d1113 70%);color:#fff;overflow:hidden;text-align:center}.nk-fete-recette[open]{display:flex;align-items:center;justify-content:center}'+
    '.nfr-c{position:relative;z-index:1;animation:nfrPop .5s cubic-bezier(.2,1.5,.4,1) both}.nfr-toque{font-size:64px;line-height:1.1}.nfr-c svg{width:150px;height:150px;fill:none;stroke:#2fbf6b;stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.nfr-c circle{stroke-dasharray:327;stroke-dashoffset:327;animation:nfrTrait .6s .15s ease-out forwards}.nfr-c path{stroke-dasharray:80;stroke-dashoffset:80;animation:nfrTrait .4s .65s ease-out forwards}.nfr-c strong{display:block;font-size:34px;margin:12px 0 6px}.nfr-c p{font-size:17px;line-height:1.45}.nfr-c button{min-height:48px;margin-top:14px;padding:0 22px}'+
    '.nk-fete-recette i{position:absolute;top:-20px;width:9px;height:15px;border-radius:2px;animation:nfrChute linear both}@keyframes nfrPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}@keyframes nfrTrait{to{stroke-dashoffset:0}}@keyframes nfrChute{to{transform:translateY(105vh) rotate(540deg)}}@media(prefers-reduced-motion:reduce){.nfr-c{animation:none}}';
  document.head.append(s);
  window.NK_RCP_PARTAGE={compresser,ouvrirVisuel,proposer,communaute(api,cat){collection(dialoguer('Recettes de la communauté').corps,api,false,cat);},moderation: (c,api)=>collection(c,api,true)};
})();

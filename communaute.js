(function () {
  'use strict';

  const champs = [
    {cle:'instagram', titre:'Compte Instagram', longueur:31, exemple:'@toncompte'},
    {cle:'ville', titre:'Ville', longueur:80, exemple:'Ex. Toulon'},
    {cle:'salle', titre:'Salle de musculation', longueur:100, exemple:'Ex. Nom et quartier de la salle'},
    {cle:'bio', titre:'Présentation', longueur:280, exemple:'Quelques mots sur toi, tes objectifs, ton rythme d’entraînement…', long:true}
  ];
  function lienPlaylist(v) {
    return typeof v === 'string' && v.length <= 500 && /^https:\/\/(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}(?::443)?\/[^\s<>\\]+$/i.test(v);
  }
  function champPlaylist(p, esc) {
    const v=p||{}, actif=Boolean(v.lien);
    return '<fieldset data-playlist><legend>Ma playlist</legend><label class="commun-check"><input type="checkbox" name="p-playlist"'+(actif?' checked':'')+'> Partager ma playlist</label>'+
      '<div data-playlist-champs'+(actif?'':' hidden')+'><label>Titre<input name="playlistTitre" maxlength="70" value="'+esc(v.titre||'')+'"'+(actif?' required':' disabled')+'></label>'+
      '<label>Lien de la playlist<input type="url" name="playlistLien" maxlength="500" value="'+esc(v.lien||'')+'" placeholder="https://…"'+(actif?' required':' disabled')+'></label>'+
      '<label>Description (facultative)<textarea name="playlistDescription" rows="2" maxlength="160"'+(actif?'':' disabled')+'>'+esc(v.description||'')+'</textarea></label></div></fieldset>';
  }
  const erreurs = {
    PLAYLIST:'Vérifie le titre et le lien HTTPS de ta playlist.',
    CHAMPS:'Vérifie les informations cochées. Pour Instagram, indique ton nom d’utilisateur.',
    CONFLIT:'Tes choix ont été modifiés ailleurs. Ferme ce formulaire et actualise ton profil.',
    CONSENTEMENT:'Ton profil doit être publié pour consulter l’annuaire.',
    IMAGE:'Cette photo n’a pas pu être utilisée. Essaie une autre image.'
  };
  const msg = e => erreurs[e?.err] || 'La communauté est indisponible pour le moment. Réessaie dans un instant.';
  let detacher;
  const MAXPH=3;
  function reduire(file) {
    return new Promise((ok,ko)=>{
      const url=URL.createObjectURL(file), im=new Image();
      im.onload=()=>{
        URL.revokeObjectURL(url);
        let w=im.naturalWidth,h=im.naturalHeight;
        if(!w||!h){ko();return;}
        const k=Math.min(1,560/Math.max(w,h));
        w=Math.round(w*k);h=Math.round(h*k);
        const cv=document.createElement('canvas');cv.width=w;cv.height=h;
        cv.getContext('2d').drawImage(im,0,0,w,h);
        let q=.82,d=cv.toDataURL('image/jpeg',q);
        while(d.length>90000&&q>.42){q-=.08;d=cv.toDataURL('image/jpeg',q);}
        d.length>200000?ko():ok(d.split(',')[1]);
      };
      im.onerror=()=>{URL.revokeObjectURL(url);ko();};
      im.src=url;
    });
  }

  function ouvrir(v,api,esc) {
    if(detacher)detacher();
    const racine=document.createElement('section');
    racine.className='commun';
    v.replaceChildren(racine);
    let profil=null, annuaire=null, formulaire=null;
    let srcs=Object.create(null), promesses=Object.create(null), photoEpoch=0;
    const compte=window.NK4?.owner?.();
    function viderPhotos(){photoEpoch++;srcs=Object.create(null);promesses=Object.create(null);}
    let filtre={ville:'',salle:''}, page=0, retour='', messageProfil='';
    let revisionProfil=0, revisionListe=0, retrait=false, actif=true, occupe=false, lectureProfil=false;

    function encore() {return actif&&racine.isConnected&&window.NK_ACCESS_READY?.()===true&&window.NK4?.owner?.()===compte;}
    function appeler(op,args) {return encore()?api(Object.assign({a:'ma_communaute',op},args),25000):Promise.reject({err:'ACCES'});}
    function chargerProfil() {
      if(lectureProfil)return;lectureProfil=true;
      const r=++revisionProfil;
      const cleCache='nk_cm_profil:'+String(compte||'');
      let cache=null;try{cache=JSON.parse(localStorage.getItem(cleCache)||'null');}catch(e){}
      const cacheOk=cache&&typeof cache.actif==='boolean'&&cache.profil&&typeof cache.profil==='object';
      viderPhotos();revisionListe++;annuaire=null;
      if(cacheOk){profil=cache;messageProfil='';}else messageProfil='Chargement…';
      dessiner();
      return appeler('profil').then(p=>{
        if(!encore()||r!==revisionProfil)return;
        if(!p||typeof p.actif!=='boolean'||!p.profil||typeof p.profil!=='object')throw {err:'FORMAT'};
        profil=p;messageProfil='';try{localStorage.setItem(cleCache,JSON.stringify(p));}catch(e){}
        if(!p.actif)annuaire=null;
        dessiner();
        if(p.actif)chargerAnnuaire();
      }).catch(e=>{if(encore()&&r===revisionProfil){profil=null;annuaire=null;messageProfil=msg(e);dessiner();}}).finally(()=>{lectureProfil=false;});
    }

    async function chargerAnnuaire() {
      if(!encore()||!profil?.actif||retrait||occupe)return;
      const r=++revisionListe;
      annuaire=null;afficherAnnuaire('Chargement…');
      try{
        const rep=await appeler('annuaire',{...filtre,page});
        if(!encore()||r!==revisionListe||retrait)return;
        if(!Array.isArray(rep?.membres))throw {err:'FORMAT'};
        annuaire=rep;
        afficherAnnuaire();
      }catch(e){
        if(!encore()||r!==revisionListe||retrait)return;
        annuaire=null;
        if(e?.err==='CONSENTEMENT'){chargerProfil();return;}
        afficherAnnuaire(msg(e),true);
      }
    }

    function photo(mid,i) {
      if(!encore()||typeof mid!=='string'||!/^[A-Za-z0-9_-]{16}$/.test(mid)||!Number.isInteger(i)||i<0||i>=MAXPH)return Promise.resolve('');
      const k=mid+':'+i, epoch=photoEpoch;
      if(!promesses[k])promesses[k]=appeler('photo',{mid,i}).then(r=>{
        if(!encore()||epoch!==photoEpoch)return '';
        if(typeof r?.src!=='string'||r.src.length>300000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(r.src))throw {err:'IMAGE'};
        srcs[k]=r.src;return r.src;
      }).catch(()=>{if(epoch===photoEpoch)delete promesses[k];return '';});
      return promesses[k];
    }
    function pastilles(n,i) {let o='';for(let j=0;j<n;j++)o+='<i'+(j===i?' class="on"':'')+'></i>';return o;}
    function montrer(el,i) {
      const mid=el.dataset.phmid, n=Number(el.dataset.n)||1, seq=(el.__photoSeq||0)+1;
      el.__photoSeq=seq;
      const image=el.querySelector('img'), fallback=el.querySelector('.commun-photo-fallback');
      const eg=photoEpoch;
      function courant(){return encore()&&el.isConnected&&el.__photoSeq===seq&&eg===photoEpoch;}
      function echec(){if(!courant())return;delete srcs[mid+':'+i];delete promesses[mid+':'+i];image.hidden=true;image.removeAttribute('src');el.classList.remove('commun-photo-ok');fallback.textContent='Photo indisponible · Réessayer';fallback.hidden=false;}
      image.hidden=true;image.removeAttribute('src');el.classList.remove('commun-photo-ok');fallback.hidden=false;fallback.textContent='Chargement de la photo…';
      el.dataset.i=i;
      photo(mid,i).then(src=>{
        if(!courant())return;
        if(!src){echec();return;}
        image.onerror=echec;
        image.onload=()=>{if(!courant())return;image.hidden=false;fallback.hidden=true;el.classList.add('commun-photo-ok');const d=el.querySelector('.commun-dots');if(d)d.innerHTML=pastilles(n,i);};
        image.src=src;
      });
    }
    function hydrater(zone) {
      zone.querySelectorAll('[data-phmid]').forEach(el=>{
        if(!el.__photoSeq)montrer(el,Number(el.dataset.i)||0);
      });
      if(!zone.__ph){
        zone.__ph=1;
        zone.addEventListener('click',e=>{
          const el=e.target.closest('[data-phmid]');
          if(!el||!encore())return;
          const n=Number(el.dataset.n)||1,i=Number(el.dataset.i)||0;
          montrer(el,el.classList.contains('commun-photo-ok')&&n>1?(i+1)%n:i);
        });
      }
    }
    function blocPhoto(p) {
      if(!Number.isInteger(p.ph)||p.ph<=0||typeof p.mid!=='string'||!/^[A-Za-z0-9_-]{16}$/.test(p.mid))return '';
      const n=Math.min(MAXPH,p.ph);
      return '<button type="button" class="commun-ph" aria-label="Photo de profil, afficher ou réessayer" data-phmid="'+esc(p.mid)+'" data-n="'+n+'" data-i="0"><img alt="Photo de profil" hidden><span class="commun-photo-fallback" role="status">Chargement de la photo…</span>'+(n>1?'<span class="commun-dots">'+pastilles(n,0)+'</span>':'')+'</button>';
    }
    function ligne(titre,valeur) {
      return '<div><dt>'+titre+'</dt><dd>'+valeur+'</dd></div>';
    }
    function carte(p, personnel=false) {
      const ig=typeof p.instagram==='string'&&/^[a-zA-Z0-9._]{1,30}$/.test(p.instagram)
        ? '<a href="https://www.instagram.com/'+encodeURIComponent(p.instagram)+'/" target="_blank" rel="noopener noreferrer" aria-label="'+esc('Ouvrir Instagram pour @'+p.instagram)+'">@'+esc(p.instagram)+'</a>' : '';
      const match=typeof p.rg==='string'&&/^v4:(-1|[0-9]|[12][0-9])$/.exec(p.rg);
      const synced=!!match&&Number.isSafeInteger(p.sc)&&p.sc>=0;
      const g=synced?Number(match[1]):-1;
      const tier=g<0?-1:Math.floor(g/6),names=['Bronze','Argent','Or','Platine','Diamant'];
      const rang=g<0?'Pas encore de rang':names[tier]+' '+(g%6===5?'★':g%6+1);
      const couleur=window.NK_SUCCES?.couleurGrade(tier)||'#93a4b5';
      const badge=synced&&window.NK_SUCCES?'<span style="width:40px;flex:none">'+window.NK_SUCCES.badge(tier,40,g<0?0:Math.min(5,g%6+1),g>=0&&g%6===5)+'</span>':'';
      const officiel=typeof p.sp==='string'&&/^[A-Za-z0-9 ]{3,16}$/.test(p.sp);
      const sc='<div'+(personnel?' data-commun-own-score':'')+'>'+(officiel?'<div class="sc-tuile commun-rang" style="border-color:'+couleur+';box-shadow:0 0 16px '+couleur+'33">'+badge+
          '<div class="commun-rang-texte"><div><b>'+esc(p.sp)+'</b>'+(synced?'<strong>'+esc(String(p.sc))+' pts</strong>':'')+'</div><small style="color:'+couleur+'">'+esc(synced?rang:'Rang en attente')+'</small></div></div>':
          '<h3>Membre NEYKRA</h3>')+'</div>';
      const musique=p.playlist&&lienPlaylist(p.playlist.lien)&&p.playlist.titre
        ? '<div class="commun-playlist"><small>Playlist</small><a href="'+esc(p.playlist.lien)+'" target="_blank" rel="noopener noreferrer">'+esc(p.playlist.titre)+' <span aria-hidden="true">↗</span></a>'+
          (p.playlist.description?'<p>'+esc(p.playlist.description)+'</p>':'')+'</div>' : '';
      return '<article class="card commun-membre">'+blocPhoto(p)+sc+(p.bio?'<p class="commun-bio">'+esc(p.bio)+'</p>':'')+'<dl>'+
        (p.ville?ligne('Ville',esc(p.ville)):'')+(p.salle?ligne('Salle',esc(p.salle)):'')+(ig?ligne('Instagram',ig):'')+'</dl>'+musique+'</article>';
    }

    function afficherAnnuaire(message,reessayer) {
      const zone=racine.querySelector('[data-annuaire]');
      if(!zone)return;
      if(!annuaire) {
        zone.innerHTML='<p class="lib" role="status">'+esc(message||'Chargement…')+'</p>'+
          (reessayer?'<button type="button" class="s" data-reessayer>Réessayer</button>':'');
        const b=zone.querySelector('[data-reessayer]');
        if(b)b.onclick=chargerAnnuaire;
        return;
      }
      const resultats=annuaire.membres;
      zone.innerHTML=(resultats.length?'<div class="commun-liste">'+resultats.map(p=>carte(p)).join('')+'</div>':
        '<div class="commun-vide nk-etat-vide" role="status"><span aria-hidden="true">👥</span><p>'+(filtre.ville||filtre.salle?'Aucun membre ne correspond à ces filtres.':'Aucun autre membre participant pour le moment.')+'</p></div>')+
        (page>0||annuaire.plus?'<div class="commun-actions">'+(page>0?'<button class="s" type="button" data-prev>Précédent</button>':'')+
          (annuaire.plus?'<button class="s" type="button" data-next>Suivant</button>':'')+'</div>':'');
      hydrater(zone);
      const prev=zone.querySelector('[data-prev]'), next=zone.querySelector('[data-next]');
      if(prev)prev.onclick=()=>{page--;annuaire=null;chargerAnnuaire();};
      if(next)next.onclick=()=>{page++;annuaire=null;chargerAnnuaire();};
    }

    function dessiner() {
      if(!encore())return;
      racine.innerHTML='<div class="commun-tete"><h1>Ma communauté</h1><p>Retrouve des membres près de chez toi pour une séance ou une sortie cardio.</p>'+
        (profil?.actif&&!retrait?'<button class="commun-annuaire" type="button" data-aller-membres>Rechercher des membres <span aria-hidden="true">↓</span></button>':'')+'</div>'+
        '<section class="card commun-profil"><h2>Mon profil</h2><p class="lib">L’annuaire est réservé aux clients NEYKRA qui choisissent d’y participer. Ton pseudo NEYKRA, ton rang et tes points y apparaissent avec les informations que tu choisis de partager. Ton nom et ton prénom ne sont pas ajoutés.</p>'+
        '<p class="lib" role="status">'+esc(messageProfil||retour)+'</p>'+
        (profil?.actif&&!retrait?'<h3 class="commun-apercu-titre">Ton profil tel qu’il apparaît aux membres</h3><div data-apercu>'+carte(Object.assign({},profil.moi||{},profil.profil,{mid:profil.mid,ph:profil.ph||0}),true)+'</div>'+
          '<div class="commun-actions commun-actions-profil"><button class="s" type="button" data-creer>Modifier</button><button class="s" type="button" data-retirer>Retirer mon profil</button></div>':
          profil&&!retrait?'<button class="p" type="button" data-creer>Choisir ce que je partage</button>':
          !profil&&messageProfil!=='Chargement…'?'<button class="s" type="button" data-charger>Réessayer</button>':'')+'</section>'+
        (profil?.actif&&!retrait?'<section class="commun-recherche"><form class="card commun-filtres"><h2 tabindex="-1">Les membres</h2><label>Ville<input name="ville" maxlength="80" placeholder="Ex. Toulon" value="'+esc(filtre.ville)+'"></label>'+
          '<label>Salle<input name="salle" maxlength="100" placeholder="Ex. Fitness Park" value="'+esc(filtre.salle)+'"></label><div class="commun-actions"><button class="p" type="submit">Rechercher</button>'+
          '<button class="s" type="button" data-effacer>Effacer les filtres</button></div></form><div data-annuaire></div></section>':'');
      const aller=racine.querySelector('[data-aller-membres]');
      if(aller)aller.onclick=()=>{
        const section=racine.querySelector('.commun-recherche');
        section.scrollIntoView({block:'start'});
        section.querySelector('h2').focus({preventScroll:true});
      };
      hydrater(racine);
      const c=racine.querySelector('[data-creer]'), a=racine.querySelector('[data-retirer]'), b=racine.querySelector('[data-charger]');
      if(c)c.onclick=editeur;
      if(a)a.onclick=retirer;
      if(b)b.onclick=chargerProfil;
      const f=racine.querySelector('form');
      if(f){
        f.onsubmit=e=>{
          e.preventDefault();
          filtre={ville:f.elements.ville.value.trim(),salle:f.elements.salle.value.trim()};
          page=0;annuaire=null;chargerAnnuaire();
        };
        f.querySelector('[data-effacer]').onclick=()=>{filtre={ville:'',salle:''};page=0;annuaire=null;dessiner();chargerAnnuaire();};
        afficherAnnuaire();
      }
    }

    async function retirer() {
      if(retrait||occupe)return;
      retrait=true;revisionListe++;revisionProfil++;annuaire=null;retour='';messageProfil='Retrait du profil…';
      dessiner();
      try{
        const rep=await appeler('retirer');
        if(!encore())return;
        profil=rep;viderPhotos();retour='Ton profil a été retiré de l’annuaire.';messageProfil='';
      }catch(e){if(encore())messageProfil='Le retrait n’a pas pu être confirmé. Réessaie.';}
      finally{if(encore()){retrait=false;dessiner();}}
    }

    function editeur() {
      if(formulaire||retrait)return;
      const d=document.createElement('dialog');
      const avant=profil;
      formulaire=d;
      d.className='commun commun-dialogue';
      d.setAttribute('aria-label','Choisir les informations à partager');
      d.innerHTML='<form><header><h2>Choisir les informations à partager</h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
        '<p>Partage uniquement les informations que tu souhaites montrer aux autres participants NEYKRA.</p>'+
        '<p class="lib"><b>Aperçu : ce que les autres verront</b><br>Ton pseudo NEYKRA, ton rang et tes points sont partagés. Évite de saisir ton nom ou prénom dans ta présentation.</p><div data-apercu2></div>'+
        '<fieldset><legend>Mes photos (3 maximum)</legend>'+(avant.actif?'<p class="lib">Une seule photo = ta photo de profil. Avec plusieurs, les autres membres font défiler ton album en touchant l’image.</p><div class="commun-slots" data-slots></div><p class="lib" role="status" data-phst></p>':'<p class="lib">Tu pourras ajouter tes photos dès que ton profil sera publié (reviens ici juste après).</p>')+'</fieldset>'+
        champs.map(c=>{
          const val=avant.profil[c.cle]||'';
          return '<fieldset><legend>'+c.titre+'</legend><label class="commun-check"><input type="checkbox" name="p-'+c.cle+'"'+(val?' checked':'')+'> Partager '+c.titre.toLowerCase()+'</label>'+
            '<label data-saisie'+(val?'':' hidden')+'><span class="commun-nom">'+c.titre+'</span>'+(c.long?'<textarea name="v-'+c.cle+'" rows="4" maxlength="'+c.longueur+'" placeholder="'+esc(c.exemple||'')+'"'+(val?' required':'')+'>'+esc(val)+'</textarea>':'<input name="v-'+c.cle+'" maxlength="'+c.longueur+'" value="'+esc(c.cle==='instagram'&&val?'@'+val:val)+'" placeholder="'+esc(c.exemple||'')+'"'+(val?' required':'')+'>')+'</label></fieldset>';
        }).join('')+champPlaylist(avant.profil.playlist,esc)+
        '<label class="commun-check commun-consent"><input type="checkbox" name="consentement" required> J’accepte que mon pseudo NEYKRA, mon rang, mes points et les informations cochées soient visibles dans l’annuaire par les clients NEYKRA qui y participent, pour faciliter les rencontres et activités sportives. Je peux retirer mon profil à tout moment.</label>'+
        '<p class="lib" role="status"></p><button class="p" type="submit">'+(avant.actif?'Enregistrer mes choix':'Publier mon profil')+'</button></form>';
      document.body.append(d);
      d.addEventListener('close',()=>{d.remove();if(formulaire===d)formulaire=null;},{once:true});
      d.addEventListener('cancel',e=>{if(occupe)e.preventDefault();});
      d.querySelector('[data-fermer]').onclick=()=>{if(!occupe)d.close();};
      const f=d.querySelector('form'), statut=d.querySelector('[role=status]'), bouton=f.querySelector('[type=submit]');
      const zoneAp=d.querySelector('[data-apercu2]'), zoneSl=d.querySelector('[data-slots]'), stPh=d.querySelector('[data-phst]');
      const pPlaylist=f.elements['p-playlist'], zonePlaylist=f.querySelector('[data-playlist-champs]');
      function lirePlaylist() {
        return {titre:f.elements.playlistTitre.value.trim(),lien:f.elements.playlistLien.value.trim(),description:f.elements.playlistDescription.value.trim()};
      }
      pPlaylist.onchange=()=>{
        zonePlaylist.hidden=!pPlaylist.checked;
        zonePlaylist.querySelectorAll('input,textarea').forEach(el=>{el.disabled=!pPlaylist.checked;});
        f.elements.playlistTitre.required=f.elements.playlistLien.required=pPlaylist.checked;
        if(pPlaylist.checked)f.elements.playlistTitre.focus();
      };
      function majApercu() {
        const v={};
        champs.forEach(c=>{
          if(f.elements['p-'+c.cle].checked){
            let x=f.elements['v-'+c.cle].value.trim();
            if(c.cle==='instagram')x=x.replace(/^@/,'');
            if(x)v[c.cle]=x;
          }
        });
        if(pPlaylist.checked)v.playlist=lirePlaylist();
        zoneAp.innerHTML=carte(Object.assign({},profil?.moi||{},v,{mid:profil?.mid,ph:profil?.ph||0}),true);
        hydrater(zoneAp);
      }
      function dessinerSlots() {
        if(!zoneSl)return;
        const n=Number.isInteger(profil?.ph)?Math.max(0,Math.min(MAXPH,profil.ph)):0;
        let h='';
        for(let i=0;i<MAXPH;i++){
          const k=(profil?.mid||'')+':'+i;
          h+='<div class="commun-slot">'+(i<n?(srcs[k]?'<img alt="Photo '+(i+1)+'" src="'+srcs[k]+'">':'')+'<button type="button" class="s" data-sup="'+i+'" aria-label="Supprimer la photo '+(i+1)+'">✕</button>':'')+
            '<label aria-label="'+(i<n?'Remplacer':'Ajouter')+' la photo '+(i+1)+'">'+(i<n?'':'＋')+'<input type="file" accept="image/*" data-fic="'+i+'"></label></div>';
        }
        zoneSl.innerHTML=h;
        for(let i=0;i<n;i++)photo(profil.mid,i).then(src=>{if(src&&encore()&&d.isConnected&&zoneSl.isConnected){const im=zoneSl.querySelectorAll('.commun-slot')[i];if(im&&!im.querySelector('img')){im.insertAdjacentHTML('afterbegin','<img alt="Photo '+(i+1)+'" src="'+src+'">');}}});
        zoneSl.querySelectorAll('[data-fic]').forEach(inp=>{
          inp.onchange=async()=>{
            const fich=inp.files&&inp.files[0], i=Number(inp.dataset.fic);
            if(!fich||occupe)return;
            occupe=true;stPh.textContent='Envoi de la photo…';
            try{
              const b64=await reduire(fich);
              const rep=await appeler('photo_ajouter',{i,img:b64});
              if(!encore())return;
              profil=rep;viderPhotos();stPh.textContent='Photo enregistrée.';
            }catch(e){stPh.textContent=e&&e.err?msg(e):'Cette image n’a pas pu être lue. Essaie une autre photo.';}
            finally{occupe=false;if(d.isConnected){dessinerSlots();majApercu();}}
          };
        });
        zoneSl.querySelectorAll('[data-sup]').forEach(b=>{
          b.onclick=async()=>{
            if(occupe)return;
            occupe=true;stPh.textContent='Suppression…';
            try{
              const rep=await appeler('photo_supprimer',{i:Number(b.dataset.sup)});
              if(!encore())return;
              profil=rep;viderPhotos();stPh.textContent='Photo supprimée.';
            }catch(e){stPh.textContent=msg(e);}
            finally{occupe=false;if(d.isConnected){dessinerSlots();majApercu();}}
          };
        });
      }
      f.addEventListener('input',majApercu);f.addEventListener('change',majApercu);
      dessinerSlots();majApercu();
      champs.forEach(c=>{
        const choisir=f.elements['p-'+c.cle], valeur=f.elements['v-'+c.cle];
        choisir.onchange=()=>{valeur.closest('[data-saisie]').hidden=!choisir.checked;valeur.required=choisir.checked;if(choisir.checked)valeur.focus();};
      });
      f.onsubmit=async e=>{
        e.preventDefault();
        if(occupe)return;
        const partage={}, valeurs={};
        champs.forEach(c=>{
          if(f.elements['p-'+c.cle].checked){
            partage[c.cle]=true;
            valeurs[c.cle]=f.elements['v-'+c.cle].value.trim();
          }
        });
        if(pPlaylist.checked){
          valeurs.playlist=lirePlaylist();
          if(!valeurs.playlist.titre||!lienPlaylist(valeurs.playlist.lien)){statut.textContent=erreurs.PLAYLIST;return;}
          partage.playlist=true;
        }
        if(!Object.keys(partage).length){statut.textContent='Choisis au moins une information à partager.';return;}
        if(!pPlaylist.checked)partage.playlist=false;
        // Désactiver explicitement l’ancien partage du nom lors d’une publication volontaire.
        partage.pseudo=false;
        occupe=true;bouton.disabled=true;statut.textContent='Enregistrement…';
        try{
          const rep=await appeler('publier',{version:1,consentement:f.elements.consentement.checked,revision:avant.revision,partage,valeurs});
          if(!encore())return;
          revisionListe++;revisionProfil++;profil=rep;annuaire=null;page=0;retour='Ton profil est visible dans l’annuaire.';messageProfil='';
          if(rep.succesPlaylist){
            retour='Playlist partagée · succès débloqué (+10 points).';
            if(window.NK_SUCCES)window.NK_SUCCES.charger(true);
          }
          d.close();dessiner();
        }catch(e){statut.textContent=msg(e);if(e?.err==='CONFLIT')d.addEventListener('close',chargerProfil,{once:true});}
        finally{occupe=false;bouton.disabled=false;if(encore()&&!d.open&&profil?.actif)chargerAnnuaire();}
      };
      d.showModal();
    }

    function actualiser() {
      if(!encore()){arreter();return;}
      if(!document.hidden&&!formulaire&&!retrait&&!occupe)chargerProfil();
    }
    function arreter() {
      actif=false;viderPhotos();revisionProfil++;revisionListe++;racine.replaceChildren();
      clearInterval(timer);
      document.removeEventListener('visibilitychange',actualiser);
      if(formulaire?.open)formulaire.close();
    }
    detacher=arreter;
    document.addEventListener('visibilitychange',actualiser);
    const timer=setInterval(actualiser,45000);
    chargerProfil();
  }

  const style=document.createElement('style');style.textContent=
    '.commun h2,.commun h3{margin:0 0 8px}.commun label{display:block;margin:8px 0}.commun textarea{width:100%;min-height:96px;box-sizing:border-box;margin-top:4px;padding:8px 10px;font-size:16px;font-family:inherit;resize:vertical}.commun input:not([type=checkbox]):not([type=file]){width:100%;min-height:44px;box-sizing:border-box;margin-top:4px;padding:8px 10px;font-size:16px}.commun [hidden]{display:none!important}.commun button{min-height:44px}.commun-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}.commun-liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;margin-top:10px}'+
    '.commun dl{margin:6px 0}.commun dl div{display:grid;grid-template-columns:minmax(70px,auto) 1fr;gap:12px;padding:4px 0}.commun dt{color:var(--mut);font-size:13px}.commun dd{margin:0;overflow-wrap:anywhere}.commun-playlist{display:grid;gap:3px;margin-top:12px;padding:12px;border:1px solid #3c597e;border-radius:12px;background:#769feb16;overflow-wrap:anywhere}.commun-playlist small{color:var(--acc2)}.commun-playlist a{font-weight:750}.commun-playlist p{margin:0;color:var(--mut);white-space:pre-line}.commun a{color:var(--acc2)}.commun-membre h3{overflow-wrap:anywhere}.commun-filtres{display:grid;gap:4px}.commun-filtres label{margin:0 0 4px}'+
    '.commun-ph{position:relative;display:grid;place-items:center;width:100%;min-height:44px;overflow:hidden;border-radius:12px;background:var(--card2);margin:0 0 10px;cursor:pointer;color:var(--mut);padding:8px}.commun-ph.commun-photo-ok{aspect-ratio:4/5;max-height:340px;padding:0}.commun-photo-fallback{font-size:14px;text-align:center}.commun-ph img{width:100%;height:100%;object-fit:cover;display:block}.commun-dots{position:absolute;bottom:8px;left:0;right:0;display:flex;justify-content:center;gap:6px}.commun-dots i{width:7px;height:7px;border-radius:50%;background:#fff6}.commun-dots i.on{background:#fff}.commun-bio{margin:8px 0;white-space:pre-line;overflow-wrap:anywhere}'+
    '.commun{--commun-vert:#bdc9d8;--commun-or:#f2c14e;--commun-bleu:var(--acc2)}'+
    '.commun-tete{padding:18px 16px;margin:0 0 10px;border:1px solid #8295a966;border-radius:16px;background:radial-gradient(ellipse at 98% 0%,#8295a930,transparent 72%),var(--card)}'+
    '.commun-tete h1{color:var(--txt);margin:0 0 6px}.commun-tete p{margin:0;color:var(--mut);line-height:1.45}'+
    '.commun-annuaire{margin-top:12px;display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid #8295a999;border-radius:10px;background:#8295a925;color:#dae4ee;font:inherit;font-weight:800}.commun-annuaire span{font-size:18px}'+
    '.commun button.commun-score{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:0 0 16px;padding:8px 12px;text-align:left;background:#f2c14e16;border:1px solid #f2c14e60;color:var(--commun-or)}'+
    '.commun-profil,.commun-filtres{border-top:2px solid var(--commun-bleu)}.commun-profil>h2,.commun-apercu-titre{color:var(--commun-bleu)}'+
    '.commun .commun-apercu-titre{font-size:14px;margin:12px 0 8px}.commun-profil [role=status]:empty{display:none}.commun-membre.card{margin:0;padding:12px;border-color:#90aed64d;background:linear-gradient(145deg,#90aed619,transparent 56%),var(--card2)}'+
    '.commun-membre .commun-ph{margin-bottom:12px}.commun-membre .commun-sc small{color:var(--commun-or);font-weight:700}.commun-membre dl:empty{display:none}.commun-membre dl div{border-top:1px solid #90aed630;padding:7px 0}.commun-membre dt{color:var(--commun-bleu)}'+
    '.commun-actions-profil{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr)}.commun-actions-profil button.s{padding:6px 8px;font-size:clamp(13px,3.8vw,16px)}'+
    '.commun-profil [data-creer].s{border-color:#90aed680;background:#90aed61a;color:var(--commun-bleu)}.commun-profil [data-retirer]{color:var(--mut)}'+
    '.commun-recherche{scroll-margin-top:calc(76px + env(safe-area-inset-top))}.commun .commun-filtres{border-top-color:var(--commun-vert);background:linear-gradient(150deg,#8295a916,transparent 66%),var(--card)}.commun-filtres h2{color:#dae4ee}'+
    '.commun-filtres .p{background:#394858;border:1px solid #8295a999;color:#fff}.commun-vide{--nk-etat-accent:var(--commun-vert);display:flex;align-items:center;gap:10px}.commun-vide p{margin:0}'+
    '.commun-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.commun-slot{position:relative;aspect-ratio:1;border:1px dashed var(--line);border-radius:10px;overflow:hidden;background:var(--card2)}.commun-slot img{width:100%;height:100%;object-fit:cover;display:block}.commun-slot label{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;font-size:28px;cursor:pointer}.commun-slot input[type=file]{display:none}.commun-slot button{position:absolute;top:4px;right:4px;z-index:2;min-height:30px;width:30px;padding:0;border-radius:50%}'+
    '.commun-dialogue{width:min(100%,540px);max-width:100%;max-height:90dvh;box-sizing:border-box;margin:auto auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0}.commun-dialogue::backdrop{background:#000a}.commun-dialogue header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.commun-dialogue fieldset{margin:12px 0;padding:4px 10px;border:1px solid var(--line);border-radius:10px}.commun-dialogue legend{padding:0 4px}.commun .commun-check{display:flex;align-items:flex-start;gap:10px;min-height:40px}.commun-check input{flex:none;width:20px;height:20px;margin-top:2px;accent-color:var(--acc)}.commun-consent{background:var(--card2);border-radius:10px;padding:10px}.commun-nom{display:block;color:var(--mut);font-size:13px}';
  document.head.append(style);
  window.NK_COMMUNAUTE={ouvrir};
})();

